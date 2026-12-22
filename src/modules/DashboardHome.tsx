import React from "react";
import {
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
  Award,
  ArrowRight,
  Download,
  PlayCircle,
  Gamepad2,
  SearchCode,
  Cable,
  ClipboardCheck,
} from "lucide-react";
import { SCHOOL_MODULES } from "../data/schoolData";
import { SafetyBanner } from "../components/SafetyBanner";
import type { LearningProgressMap, ModuleRoute } from "../types";

interface DashboardHomeProps {
  progress: LearningProgressMap;
  quotesCount: number;
  ordersCount: number;
  onNavigate: (route: ModuleRoute) => void;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
}

const FEATURED_NEW: {
  route: ModuleRoute;
  badge: string;
  title: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    route: "field-visit",
    badge: "NOVO • VOZ + FOTOS + LAUDO",
    title: "Modo Visita ao Cliente",
    desc: "Grave o relato por voz, saiba o que falar, meça cada ponto com desenho das pontas do multímetro e gere laudo/orçamento.",
    icon: ClipboardCheck,
  },
  {
    route: "borne-sim",
    badge: "HIPER-REALISTA • 4 OBRAS",
    title: "Simulador Borne a Borne",
    desc: "Bancada animada com mãos e ferramentas reais: tomada, interruptor, guia passa-fio no eletroduto e QDC completo!",
    icon: Cable,
  },
  {
    route: "videos",
    badge: "100% AUTORAL • 8 AULAS",
    title: "Curso em Vídeo com Voz PT-BR",
    desc: "Player cinematográfico animado com narração em português, legendas, capítulos e funcionamento offline.",
    icon: PlayCircle,
  },
  {
    route: "house-game",
    badge: "JOGO 1 • 3 NÍVEIS",
    title: "Instalação da Casa Toda",
    desc: "Monte o QDC, passe cabos na planta, ligue interruptores e energize a casa inteira com física real!",
    icon: Gamepad2,
  },
  {
    route: "fault-game",
    badge: "JOGO 2 • 6 CHAMADOS",
    title: "Caça-Defeitos em Campo",
    desc: "Use Multímetro (V~/Ω/🔊), Detector e Alicate Amperímetro respeitando a NR-10 para achar defeitos reais.",
    icon: SearchCode,
  },
];

const HOME_CARDS: {
  route: ModuleRoute;
  num: string;
  title: string;
  desc: string;
  accent: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { route: "school", num: "01", title: "Escola de Elétrica", desc: "6 módulos do zero ao avançado com desenhos SVG, glossário e quiz.", accent: "border-yellow-400/40 hover:border-yellow-400", icon: GraduationCap },
  { route: "panel", num: "02", title: "Montar Quadro (QDC)", desc: "Desenho visual DIN, diagrama unifilar, multifilar e lista de materiais.", accent: "border-amber-400/40 hover:border-amber-400", icon: Cpu },
  { route: "calculators", num: "03", title: "Dimensionar Fios e Disjuntores", desc: "Calculadora NBR 5410, Lei de Ohm, demanda e eletrodutos.", accent: "border-sky-400/40 hover:border-sky-400", icon: Calculator },
  { route: "diagnostic", num: "04", title: "Diagnosticar Problema", desc: "Investigação guiada em 4 etapas com alertas de segurança NR-10.", accent: "border-red-400/40 hover:border-red-400", icon: Stethoscope },
  { route: "simulator", num: "05", title: "Simulador de Instalações", desc: "Modo Aprendiz e Modo Desafio com detecção de erros em tempo real.", accent: "border-emerald-400/40 hover:border-emerald-400", icon: Layers },
  { route: "quotes", num: "06", title: "Criar Orçamento", desc: "Modelos prontos, custos, margem, PDF profissional e WhatsApp.", accent: "border-purple-400/40 hover:border-purple-400", icon: FileText },
  { route: "materials", num: "07", title: "Biblioteca de Materiais", desc: "Especificações, normas, preços do usuário e envio para orçamento.", accent: "border-orange-400/40 hover:border-orange-400", icon: Package },
  { route: "tools", num: "08", title: "Ferramentas de Teste", desc: "Instrumentos, EPIs NR-10 e simulador interativo de multímetro.", accent: "border-cyan-400/40 hover:border-cyan-400", icon: Wrench },
  { route: "floorplan", num: "09", title: "Plantas Elétricas", desc: "Monte cômodos, posicione tomadas/luzes e gere lista de materiais.", accent: "border-lime-400/40 hover:border-lime-400", icon: Map },
  { route: "norms", num: "10", title: "Consultor de Normas", desc: "ABNT NBR 5410, NR-10, cores de cabos e checklist de desenergização.", accent: "border-indigo-400/40 hover:border-indigo-400", icon: BookMarked },
  { route: "professor", num: "11", title: "Professor IA", desc: "Tire dúvidas com respostas em 7 blocos + checklist visual de fotos.", accent: "border-yellow-400/40 hover:border-yellow-400", icon: Bot },
  { route: "services", num: "12", title: "Meus Serviços", desc: "Clientes, ordens de serviço com checklist e painel financeiro.", accent: "border-teal-400/40 hover:border-teal-400", icon: Briefcase },
];

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  progress,
  quotesCount,
  ordersCount,
  onNavigate,
  canInstallPwa,
  onInstallPwa,
}) => {
  const totalLessons = SCHOOL_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessons = Object.values(progress).filter((p) => p.completed).length;
  const totalXp = Object.values(progress).reduce((acc, p) => acc + p.xpEarned, 0);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#14181F] via-[#12161E] to-[#0E1117] border border-zinc-800 p-6 sm:p-7 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-yellow-400/10 blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-400/15 border border-yellow-400/30 text-yellow-400 text-xs font-bold">
              <Zap className="w-3.5 h-3.5" /> ELETRICISTA PRO AI • PWA TÉCNICO
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Seu professor particular e assistente técnico de <span className="text-yellow-400">elétrica</span>.
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Aprenda do absoluto zero, simule quadros elétricos (QDC), dimensione cabos e disjuntores segundo a ABNT NBR 5410, diagnostique defeitos com segurança NR-10 e gere orçamentos profissionais.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                onClick={() => onNavigate("field-visit")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold text-xs sm:text-sm transition cursor-pointer"
              >
                Iniciar Visita ao Cliente <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate("school")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs sm:text-sm border border-zinc-700 transition cursor-pointer"
              >
                Começar na Escola
              </button>
              {canInstallPwa && (
                <button
                  onClick={onInstallPwa}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-xs sm:text-sm border border-emerald-500/40 transition cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Instalar App no Celular
                </button>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 lg:grid-cols-1 gap-2.5 lg:w-56 shrink-0">
            <div className="p-3 rounded-2xl bg-[#0B0D10]/90 border border-zinc-800 flex items-center gap-3">
              <Award className="w-6 h-6 text-yellow-400 shrink-0" />
              <div>
                <p className="text-[10px] text-zinc-400 uppercase">Aprendizado</p>
                <p className="text-sm font-extrabold text-white font-mono">{completedLessons}/{totalLessons} • {totalXp} XP</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-[#0B0D10]/90 border border-zinc-800">
              <p className="text-[10px] text-zinc-400 uppercase">Orçamentos Salvos</p>
              <p className="text-sm font-extrabold text-sky-400 font-mono">{quotesCount}</p>
            </div>
            <div className="p-3 rounded-2xl bg-[#0B0D10]/90 border border-zinc-800">
              <p className="text-[10px] text-zinc-400 uppercase">Ordens de Serviço</p>
              <p className="text-sm font-extrabold text-emerald-400 font-mono">{ordersCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Destaque: Jogos Interativos & Videoteca */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-yellow-400 uppercase tracking-wider">⚡ Jogos Práticos & Videoteca Técnica</h2>
          <span className="text-xs text-zinc-400">Novidades em destaque</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {FEATURED_NEW.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.route}
                onClick={() => onNavigate(item.route)}
                className="group p-5 rounded-2xl bg-gradient-to-br from-[#181D27] to-[#11151C] border border-yellow-400/40 hover:border-yellow-400 text-left transition flex flex-col justify-between gap-3 cursor-pointer shadow-lg shadow-black/30"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-yellow-400 text-black flex items-center justify-center group-hover:scale-105 transition">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-yellow-400/15 text-yellow-300 text-[10px] font-extrabold tracking-wider">
                    {item.badge}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white group-hover:text-yellow-300 transition">{item.title}</h3>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 12 Modules Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">Todos os 12 Módulos da Plataforma</h2>
          <span className="text-xs text-zinc-500">Toque para abrir</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {HOME_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.route}
                onClick={() => onNavigate(card.route)}
                className={`group p-4 rounded-2xl bg-[#14181F] border text-left transition flex flex-col justify-between gap-3 cursor-pointer ${card.accent}`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#0B0D10] border border-zinc-800 flex items-center justify-center text-yellow-400 group-hover:scale-105 transition">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono text-zinc-600 font-bold">{card.num}</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-yellow-300 transition">{card.title}</h3>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{card.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <SafetyBanner variant="warning" title="Prioridade Máxima: Segurança Elétrica (NR-10)">
        Antes de qualquer intervenção física em tomadas, interruptores ou quadros, desenergize o circuito, bloqueie o disjuntor e confirme ausência de tensão. Serviços em instalações energizadas são restritos a profissionais qualificados e autorizados.
      </SafetyBanner>
    </div>
  );
};
