import React, { useEffect, useState } from "react";
import {
  Home,
  GraduationCap,
  Cpu,
  Calculator,
  Stethoscope,
  Layers,
  FileText,
  Package,
  Wrench,
  Map,
  BookMarked,
  Bot,
  Briefcase,
  Zap,
  Menu,
  X,
  Cloud,
  PlayCircle,
  Gamepad2,
  SearchCode,
  Cable,
  ClipboardCheck,
} from "lucide-react";
import { DashboardHome } from "./modules/DashboardHome";
import { SchoolModule } from "./modules/SchoolModule";
import { PanelBuilderModule } from "./modules/PanelBuilderModule";
import { CalculatorsModule } from "./modules/CalculatorsModule";
import { DiagnosticModule } from "./modules/DiagnosticModule";
import { SimulatorModule } from "./modules/SimulatorModule";
import { QuotesModule } from "./modules/QuotesModule";
import { MaterialsModule } from "./modules/MaterialsModule";
import { ToolsModule } from "./modules/ToolsModule";
import { FloorPlanModule } from "./modules/FloorPlanModule";
import { NormsModule } from "./modules/NormsModule";
import { ProfessorModule } from "./modules/ProfessorModule";
import { ServicesModule } from "./modules/ServicesModule";
import { CourseVideoModule } from "./modules/CourseVideoModule";
import { BorneSimulatorModule } from "./modules/BorneSimulatorModule";
import { HouseGameModule } from "./modules/HouseGameModule";
import { FaultGameModule } from "./modules/FaultGameModule";
import { FieldVisitModule } from "./modules/FieldVisitModule";
import { AiCopilotWidget } from "./components/AiCopilotWidget";
import { AuthModal } from "./components/AuthModal";
import {
  loadClients,
  loadLearningProgress,
  loadQuotes,
  loadServiceOrders,
  saveClients,
  saveLessonProgress,
  saveQuotes,
  saveServiceOrders,
} from "./lib/storage";
import { supabase } from "./lib/supabase";
import type { MaterialCatalogItem } from "./data/materialsData";
import type {
  ClientRecord,
  LearningProgressMap,
  ModuleRoute,
  PanelMaterialItem,
  QuoteMaterialItem,
  QuoteRecord,
  ServiceOrderRecord,
} from "./types";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const NAV_ITEMS: { id: ModuleRoute; label: string; shortLabel: string; icon: React.FC<{ className?: string }> }[] = [
  { id: "home", label: "Início", shortLabel: "Início", icon: Home },
  { id: "field-visit", label: "Modo Visita (Cliente)", shortLabel: "Visita", icon: ClipboardCheck },
  { id: "borne-sim", label: "Borne a Borne", shortLabel: "Bornes", icon: Cable },
  { id: "videos", label: "Curso em Vídeo", shortLabel: "Curso", icon: PlayCircle },
  { id: "house-game", label: "Jogo: Casa Toda", shortLabel: "Casa", icon: Gamepad2 },
  { id: "fault-game", label: "Jogo: Caça-Defeitos", shortLabel: "Defeitos", icon: SearchCode },
  { id: "school", label: "Escola de Elétrica", shortLabel: "Escola", icon: GraduationCap },
  { id: "panel", label: "Montar Quadro (QDC)", shortLabel: "Quadro", icon: Cpu },
  { id: "calculators", label: "Fios e Disjuntores", shortLabel: "Cálculos", icon: Calculator },
  { id: "diagnostic", label: "Diagnóstico Elétrico", shortLabel: "Diagnóst.", icon: Stethoscope },
  { id: "simulator", label: "Simulador", shortLabel: "Simular", icon: Layers },
  { id: "quotes", label: "Orçamentos", shortLabel: "Orç.", icon: FileText },
  { id: "materials", label: "Materiais", shortLabel: "Materiais", icon: Package },
  { id: "tools", label: "Ferramentas & Teste", shortLabel: "Testes", icon: Wrench },
  { id: "floorplan", label: "Plantas Elétricas", shortLabel: "Plantas", icon: Map },
  { id: "norms", label: "Normas & NR-10", shortLabel: "Normas", icon: BookMarked },
  { id: "professor", label: "Professor IA", shortLabel: "Prof. IA", icon: Bot },
  { id: "services", label: "Meus Serviços", shortLabel: "Serviços", icon: Briefcase },
];

export default function App() {
  const [route, setRoute] = useState<ModuleRoute>("home");
  const [activeCourseVideoId, setActiveCourseVideoId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [progress, setProgress] = useState<LearningProgressMap>(loadLearningProgress());
  const [quotes, setQuotes] = useState<QuoteRecord[]>(loadQuotes());
  const [clients, setClients] = useState<ClientRecord[]>(loadClients());
  const [orders, setOrders] = useState<ServiceOrderRecord[]>(loadServiceOrders());
  const [draftImport, setDraftImport] = useState<{ title: string; items: QuoteMaterialItem[] } | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
  }, []);

  const navigate = (next: ModuleRoute) => {
    setRoute(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const handleCompleteLesson = async (moduleId: string, lessonId: string, score: number, xp: number) => {
    const updated = await saveLessonProgress(moduleId, lessonId, score, xp);
    setProgress(updated);
  };

  const handleSaveQuotes = (next: QuoteRecord[]) => {
    setQuotes(next);
    void saveQuotes(next);
  };

  const handleSaveClients = (next: ClientRecord[]) => {
    setClients(next);
    saveClients(next);
  };

  const handleSaveOrders = (next: ServiceOrderRecord[]) => {
    setOrders(next);
    saveServiceOrders(next);
  };

  const handleSendPanelMaterialsToQuote = (title: string, items: PanelMaterialItem[]) => {
    setDraftImport({
      title,
      items: items.map((it, idx) => ({
        id: `imp-${Date.now()}-${idx}`,
        name: it.name,
        spec: it.spec,
        qty: it.qty,
        unit: it.unit,
        unitPrice: 0,
      })),
    });
    navigate("quotes");
  };

  const handleAddSingleMaterialToQuote = (item: MaterialCatalogItem, unitPrice: number) => {
    setDraftImport((prev) => ({
      title: prev?.title || "Orçamento de Materiais e Instalação",
      items: [
        ...(prev?.items || []),
        {
          id: `mat-${Date.now()}`,
          name: item.name,
          spec: item.specs,
          qty: 1,
          unit: item.unit,
          unitPrice,
        },
      ],
    }));
  };

  const handleConvertToServiceOrder = (order: ServiceOrderRecord) => {
    handleSaveOrders([order, ...orders]);
    navigate("services");
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-zinc-100 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0F1218] border-r border-zinc-800/90 z-30 no-print">
        <div className="p-4 border-b border-zinc-800/80 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-yellow-400 text-black flex items-center justify-center shadow-lg shadow-yellow-400/20">
            <Zap className="w-5 h-5 fill-black" />
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-white leading-none">ELETRICISTA PRO</p>
            <p className="text-[10px] font-bold text-yellow-400 tracking-widest mt-0.5">AI • NBR 5410</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-yellow-400 text-black font-bold shadow-sm"
                    : "text-zinc-400 hover:text-white hover:bg-[#14181F]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-zinc-800/80">
          <button
            onClick={() => setAuthModalOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#14181F] hover:bg-[#1C222D] border border-zinc-800 text-xs transition cursor-pointer"
          >
            <span className="flex items-center gap-2 text-zinc-200 truncate">
              <Cloud className={`w-4 h-4 shrink-0 ${userEmail ? "text-emerald-400" : "text-yellow-400"}`} />
              <span className="truncate">{userEmail ? userEmail : "Nuvem Supabase"}</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0F1218]/95 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center justify-between no-print">
        <button onClick={() => navigate("home")} className="flex items-center gap-2 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-yellow-400 text-black flex items-center justify-center">
            <Zap className="w-4 h-4 fill-black" />
          </div>
          <span className="text-sm font-extrabold text-white tracking-tight">
            ELETRICISTA <span className="text-yellow-400">PRO AI</span>
          </span>
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAuthModalOpen(true)}
            className="p-2 rounded-lg bg-[#14181F] border border-zinc-800 text-yellow-400 cursor-pointer"
            title="Sincronização Supabase"
          >
            <Cloud className={`w-4 h-4 ${userEmail ? "text-emerald-400" : "text-yellow-400"}`} />
          </button>
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="p-2 rounded-lg bg-[#14181F] border border-zinc-800 text-zinc-200 cursor-pointer"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm pt-16 px-4 pb-20 overflow-y-auto no-print">
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-3 grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-semibold text-left cursor-pointer ${
                    route === item.id ? "bg-yellow-400 text-black font-bold" : "bg-[#0B0D10] text-zinc-300 border border-zinc-800"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {route === "home" && (
            <DashboardHome
              progress={progress}
              quotesCount={quotes.length}
              ordersCount={orders.length}
              onNavigate={navigate}
              canInstallPwa={Boolean(installPrompt)}
              onInstallPwa={handleInstallPwa}
            />
          )}
          {route === "school" && (
            <SchoolModule
              progress={progress}
              onCompleteLesson={handleCompleteLesson}
              onOpenCourseVideo={(videoId) => {
                setActiveCourseVideoId(videoId);
                navigate("videos");
              }}
            />
          )}
          {route === "panel" && <PanelBuilderModule onSendToQuote={handleSendPanelMaterialsToQuote} />}
          {route === "calculators" && <CalculatorsModule />}
          {route === "diagnostic" && <DiagnosticModule />}
          {route === "simulator" && <SimulatorModule />}
          {route === "quotes" && (
            <QuotesModule
              quotes={quotes}
              draftItemsFromOtherModule={draftImport}
              onClearDraftImport={() => setDraftImport(null)}
              onSaveQuotes={handleSaveQuotes}
              onConvertToServiceOrder={handleConvertToServiceOrder}
            />
          )}
          {route === "materials" && <MaterialsModule onAddMaterialToQuote={handleAddSingleMaterialToQuote} />}
          {route === "tools" && <ToolsModule />}
          {route === "floorplan" && <FloorPlanModule onSendToQuote={handleSendPanelMaterialsToQuote} />}
          {route === "norms" && <NormsModule />}
          {route === "professor" && <ProfessorModule />}
          {route === "videos" && <CourseVideoModule initialVideoId={activeCourseVideoId} />}
          {route === "borne-sim" && <BorneSimulatorModule />}
          {route === "house-game" && <HouseGameModule />}
          {route === "fault-game" && <FaultGameModule />}
          {route === "field-visit" && (
            <FieldVisitModule
              onSendToQuote={(title, items) => {
                setDraftImport({ title, items });
                navigate("quotes");
              }}
              onCreateServiceOrder={handleConvertToServiceOrder}
            />
          )}
          {route === "services" && (
            <ServicesModule
              clients={clients}
              quotes={quotes}
              orders={orders}
              onSaveClients={handleSaveClients}
              onSaveOrders={handleSaveOrders}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0F1218]/95 backdrop-blur-md border-t border-zinc-800 px-2 py-1.5 grid grid-cols-5 gap-1 no-print">
        {(["home", "field-visit", "borne-sim", "videos", "house-game"] as ModuleRoute[]).map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const active = route === id;
          return (
            <button
              key={id}
              onClick={() => navigate(id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold transition cursor-pointer ${
                active ? "text-yellow-400 bg-yellow-400/10" : "text-zinc-400"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <AiCopilotWidget currentView={route} />

      <AuthModal
        open={authModalOpen}
        userEmail={userEmail}
        onClose={() => setAuthModalOpen(false)}
        onAuthChange={setUserEmail}
      />
    </div>
  );
}
