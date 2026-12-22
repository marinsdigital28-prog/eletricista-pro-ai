import React, { useMemo, useState } from "react";
import {
  Cpu,
  Plus,
  Trash2,
  ZoomIn,
  ZoomOut,
  FileSpreadsheet,
  Save,
  Info,
  CheckCircle2,
  Layers,
  GitBranch,
  Cable,
} from "lucide-react";
import { proposeDistributionPanel } from "../lib/electrical";
import { loadSavedPanels, savePanelEntry } from "../lib/storage";
import { SafetyBanner } from "../components/SafetyBanner";
import type { CircuitCategory, CircuitSpec, PanelMaterialItem, SupplySystem } from "../types";

interface ComponentInspectorInfo {
  title: string;
  whatIs: string;
  purpose: string;
  howItWorks: string;
  whereUsed: string;
  checks: string;
  avoidErrors: string;
}

const INSPECTOR_DB: Record<string, ComponentInspectorInfo> = {
  geral: {
    title: "Disjuntor Geral (DIN Termomagnético)",
    whatIs: "Dispositivo de proteção e seccionamento principal na entrada do quadro de distribuição.",
    purpose: "Permite desligar toda a instalação de uma vez e protege o ramal principal contra sobrecarga e curto-circuito.",
    howItWorks: "Possui disparador térmico (lento, para sobrecarga) e magnético (instantâneo, para curto-circuito).",
    whereUsed: "Sempre na primeira posição de entrada do QDC, logo após o cabo vindo do medidor.",
    checks: "Corrente nominal (In) coordenada com o cabo de entrada, número de polos (1P/2P/3P) e capacidade de interrupção (kA).",
    avoidErrors: "Nunca instalar disjuntor geral com corrente maior que a capacidade do cabo de entrada.",
  },
  dps: {
    title: "DPS — Dispositivo de Proteção contra Surtos (Classe II)",
    whatIs: "Protetor contra picos transitórios de tensão causados por raios ou manobras na concessionária.",
    purpose: "Desvia surtos perigosos de tensão para o barramento de aterramento (PE), protegendo TVs, geladeiras e placas eletrônicas.",
    howItWorks: "Contém varistores que permanecem isolados em tensão normal e conduzem instantaneamente para o terra quando ocorre um surto.",
    whereUsed: "No QDC, ligado em paralelo entre cada fase (e neutro no esquema TT/TN-S) e o barramento de terra (PE).",
    checks: "Tensão máxima de operação contínua (Uc: 175V ou 275V), corrente de descarga (20kA~45kA) e bandeira verde/vermelha de status.",
    avoidErrors: "Nunca usar cabos compridos na ligação do DPS (soma ideal ≤ 50 cm) nem instalar sem aterramento.",
  },
  idr: {
    title: "IDR / DR — Interruptor Diferencial Residual (30 mA)",
    whatIs: "Dispositivo de proteção de alta sensibilidade contra choques elétricos e fugas de corrente.",
    purpose: "Salvar vidas! Desliga o circuito em milissegundos se houver fuga de corrente igual ou superior a 30 mA.",
    howItWorks: "Compara a corrente que sai pela fase com a que volta pelo neutro. Qualquer diferença (fuga pelo corpo humano ou carcaça) dispara a bobina.",
    whereUsed: "Obrigatório pela NBR 5410 em áreas molhadas (banheiro, cozinha, lavanderia), tomadas e áreas externas.",
    checks: "Corrente nominal ≥ disjuntor geral (ex.: 40A ou 63A), sensibilidade 30 mA e teste mensal no botão 'T'.",
    avoidErrors: "Nunca remover o DR porque desarmou e nunca misturar neutros de antes e depois do DR.",
  },
  neutro: {
    title: "Barramento de Neutro (Azul-claro — NBR 5410)",
    whatIs: "Barra metálica isolada dedicada à conexão organizada de todos os condutores neutros pós-DR.",
    purpose: "Garante aperto seguro, sem emendas emboladas e fácil identificação de cada circuito.",
    howItWorks: "Recebe o neutro que sai do IDR e distribui individualmente para cada circuito protegido.",
    whereUsed: "Fixado no suporte isolado superior ou lateral do QDC.",
    checks: "Cor azul-claro nos cabos, aperto firme dos parafusos e separação total em relação ao barramento de terra (PE).",
    avoidErrors: "Jamais unir o barramento de neutro pós-DR com o barramento de terra (o DR desarmará imediatamente).",
  },
  terra: {
    title: "Barramento de Proteção / Terra (PE — Verde)",
    whatIs: "Barra condutora conectada ao aterramento do imóvel (BEP) que distribui o fio terra a todos os circuitos.",
    purpose: "Escoar fugas de corrente e surtos do DPS para o solo com segurança.",
    howItWorks: "Mantém todas as carcaças metálicas e pinos centrais das tomadas no mesmo potencial de terra.",
    whereUsed: "Em todo QDC conforme NBR 5410.",
    checks: "Cabos exclusivamente verdes ou verde-amarelos, continuidade com a haste de aterramento e zero seccionamento por disjuntor.",
    avoidErrors: "Nunca passar o condutor terra por dentro de disjuntores ou interruptores.",
  },
};

const PRESETS: Record<string, { label: string; propertyType: string; supply: SupplySystem; voltage: "127V" | "127/220V" | "220/380V"; circuits: CircuitSpec[] }> = {
  simples: {
    label: "Residência Simples (127V Mono)",
    propertyType: "Residencial Simples (4 cômodos)",
    supply: "monofasico",
    voltage: "127V",
    circuits: [
      { id: "c1", name: "Iluminação Geral", category: "iluminacao", powerW: 600, voltageV: 127, lengthM: 14, needsDr: true },
      { id: "c2", name: "Tomadas Sala e Quartos", category: "tug", powerW: 1500, voltageV: 127, lengthM: 16, needsDr: true },
      { id: "c3", name: "Tomadas Cozinha", category: "tug", powerW: 2000, voltageV: 127, lengthM: 15, needsDr: true },
      { id: "c4", name: "Chuveiro Banheiro", category: "tue", powerW: 4400, voltageV: 127, lengthM: 12, needsDr: true },
    ],
  },
  medio: {
    label: "Residência Média (127/220V Bifásico)",
    propertyType: "Residencial Médio (6 cômodos)",
    supply: "bifasico",
    voltage: "127/220V",
    circuits: [
      { id: "c1", name: "Iluminação Social/Íntima", category: "iluminacao", powerW: 800, voltageV: 127, lengthM: 16, needsDr: true },
      { id: "c2", name: "TUG Sala e Quartos", category: "tug", powerW: 1800, voltageV: 127, lengthM: 18, needsDr: true },
      { id: "c3", name: "TUG Cozinha / Micro-ondas", category: "tug", powerW: 2200, voltageV: 127, lengthM: 15, needsDr: true },
      { id: "c4", name: "Área de Serviço / Lavadora", category: "tug", powerW: 1500, voltageV: 127, lengthM: 18, needsDr: true },
      { id: "c5", name: "Chuveiro Banheiro Social", category: "tue", powerW: 5500, voltageV: 220, lengthM: 14, needsDr: true },
      { id: "c6", name: "Ar-Condicionado Suíte", category: "motor", powerW: 1400, voltageV: 220, lengthM: 16, needsDr: true },
    ],
  },
  predial: {
    label: "Residência Grande / Predial (220/380V Trifásico)",
    propertyType: "Predial / Residência Ampla",
    supply: "trifasico",
    voltage: "220/380V",
    circuits: [
      { id: "c1", name: "Iluminação Interna", category: "iluminacao", powerW: 1000, voltageV: 220, lengthM: 20, needsDr: true },
      { id: "c2", name: "TUG Social e Escritório", category: "tug", powerW: 2200, voltageV: 220, lengthM: 22, needsDr: true },
      { id: "c3", name: "TUG Cozinha Gourmet", category: "tug", powerW: 3000, voltageV: 220, lengthM: 18, needsDr: true },
      { id: "c4", name: "Chuveiro Suíte Master", category: "tue", powerW: 7500, voltageV: 220, lengthM: 16, needsDr: true },
      { id: "c5", name: "Forno Elétrico Embutir", category: "tue", powerW: 3200, voltageV: 220, lengthM: 18, needsDr: true },
      { id: "c6", name: "Ar-Condicionado Sala 24k BTU", category: "motor", powerW: 2400, voltageV: 220, lengthM: 20, needsDr: true },
      { id: "c7", name: "Bomba d'Água / Piscina", category: "motor", powerW: 1500, voltageV: 220, lengthM: 25, needsDr: true },
    ],
  },
};

interface PanelBuilderModuleProps {
  onSendToQuote: (title: string, items: PanelMaterialItem[]) => void;
}

export const PanelBuilderModule: React.FC<PanelBuilderModuleProps> = ({ onSendToQuote }) => {
  const [propertyType, setPropertyType] = useState(PRESETS.medio.propertyType);
  const [supplySystem, setSupplySystem] = useState<SupplySystem>(PRESETS.medio.supply);
  const [voltageLabel, setVoltageLabel] = useState<"127V" | "220V" | "127/220V" | "220/380V">(PRESETS.medio.voltage);
  const [circuits, setCircuits] = useState<CircuitSpec[]>(PRESETS.medio.circuits);
  const [ambientTempC, setAmbientTempC] = useState(30);
  const [viewMode, setViewMode] = useState<"visual" | "unifilar" | "multifilar">("visual");
  const [zoom, setZoom] = useState(1);
  const [selectedInfo, setSelectedInfo] = useState<ComponentInspectorInfo | null>(null);
  const [savedList, setSavedList] = useState(loadSavedPanels());
  const [savedToast, setSavedToast] = useState(false);

  // Novo circuito
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState<CircuitCategory>("tug");
  const [newPower, setNewPower] = useState(1500);
  const [newVoltage, setNewVoltage] = useState(127);
  const [newLength, setNewLength] = useState(15);

  const proposal = useMemo(
    () =>
      proposeDistributionPanel({
        propertyType,
        supplySystem,
        voltageLabel,
        circuits,
        ambientTempC,
      }),
    [propertyType, supplySystem, voltageLabel, circuits, ambientTempC]
  );

  const applyPreset = (key: keyof typeof PRESETS) => {
    const p = PRESETS[key];
    setPropertyType(p.propertyType);
    setSupplySystem(p.supply);
    setVoltageLabel(p.voltage);
    setCircuits(p.circuits);
    setSelectedInfo(null);
  };

  const addCircuit = () => {
    if (!newName.trim()) return;
    setCircuits((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        name: newName.trim(),
        category: newCat,
        powerW: Math.max(50, newPower),
        voltageV: newVoltage,
        lengthM: Math.max(1, newLength),
        needsDr: true,
      },
    ]);
    setNewName("");
  };

  const removeCircuit = (id: string) => {
    if (circuits.length <= 1) return;
    setCircuits((prev) => prev.filter((c) => c.id !== id));
  };

  const handleSaveProject = () => {
    const updated = savePanelEntry({
      id: crypto.randomUUID(),
      name: `QDC — ${propertyType}`,
      propertyType,
      supplySystem,
      voltageLabel,
      totalW: proposal.totalInstalledW,
      createdAt: new Date().toLocaleDateString("pt-BR"),
    });
    setSavedList(updated);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const inspectCircuit = (c: (typeof proposal.circuits)[number]) => {
    setSelectedInfo({
      title: `Circuito ${c.code} — ${c.name}`,
      whatIs: `Disjuntor DIN ${c.poles}P de ${c.breakerA} A Curva ${c.breakerCurve} protegendo condutor de ${c.wireSectionMm2} mm².`,
      purpose: `Alimentar ${c.name} (${c.powerW} W em ${c.voltageV} V — corrente de projeto ${c.currentA} A) com seccionamento independente.`,
      howItWorks: `Protege o cabo de ${c.wireSectionMm2} mm² contra sobrecarga térmica e curto-circuito instantâneo.`,
      whereUsed: `Saída do barramento pente pós-IDR no trilho DIN do quadro de distribuição.`,
      checks: `Confirmar polaridade, aperto com terminal ilhós, anilha '${c.code}' e continuidade do fio terra (verde) e neutro (azul-claro).`,
      avoidErrors: `Nunca trocar este disjuntor por outro maior sem redimensionar o cabo de ${c.wireSectionMm2} mm².`,
    });
  };

  const dinSlotW = 36;
  const svgWidth = Math.max(660, 140 + (proposal.mainBreakerPoles + proposal.dpsCount + proposal.idrPoles + proposal.circuits.reduce((a, c) => a + c.poles, 0) + 3) * dinSlotW);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
            <Cpu className="w-4 h-4" /> Módulo Principal • Projeto Visual
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Montagem & Simulador de Quadro (QDC)
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Configure os circuitos e clique em qualquer componente do desenho técnico para aprender sua função e gerar a lista de materiais.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleSaveProject}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm font-medium border border-zinc-700 transition cursor-pointer"
          >
            {savedToast ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4 text-yellow-400" />}
            {savedToast ? "Projeto Salvo!" : "Salvar Projeto"}
          </button>
          <button
            onClick={() => onSendToQuote(`Montagem de QDC — ${propertyType}`, proposal.materials)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-sm font-bold transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Gerar Orçamento deste Quadro
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-zinc-400 font-medium mr-1">Modelos prontos:</span>
        {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((k) => (
          <button
            key={k}
            onClick={() => applyPreset(k)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#14181F] hover:bg-[#1C222D] border border-zinc-800 hover:border-yellow-400/50 text-zinc-200 transition cursor-pointer"
          >
            {PRESETS[k].label}
          </button>
        ))}
      </div>

      {/* Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Config Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <h2 className="text-sm font-bold text-yellow-400 uppercase tracking-wider">1. Dados da Instalação</h2>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Tipo de Imóvel</label>
              <input
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white focus:border-yellow-400 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Alimentação</label>
                <select
                  value={supplySystem}
                  onChange={(e) => setSupplySystem(e.target.value as SupplySystem)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white focus:border-yellow-400 outline-none"
                >
                  <option value="monofasico">Monofásico</option>
                  <option value="bifasico">Bifásico</option>
                  <option value="trifasico">Trifásico</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Tensão da Rede</label>
                <select
                  value={voltageLabel}
                  onChange={(e) => setVoltageLabel(e.target.value as "127V" | "220V" | "127/220V" | "220/380V")}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white focus:border-yellow-400 outline-none"
                >
                  <option value="127V">127V (Mono)</option>
                  <option value="220V">220V (Mono)</option>
                  <option value="127/220V">127/220V (Bi)</option>
                  <option value="220/380V">220/380V (Tri)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Temperatura Ambiente: <strong className="text-white">{ambientTempC}°C</strong></label>
              <input
                type="range"
                min={20}
                max={45}
                step={5}
                value={ambientTempC}
                onChange={(e) => setAmbientTempC(Number(e.target.value))}
                className="w-full accent-yellow-400"
              />
            </div>
          </div>

          {/* Add Circuit */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <h2 className="text-sm font-bold text-yellow-400 uppercase tracking-wider">2. Circuitos ({circuits.length})</h2>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {circuits.map((c, idx) => (
                <div key={c.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      <span className="text-yellow-400 font-mono mr-1.5">C{idx + 1}</span>
                      {c.name}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {c.powerW}W • {c.voltageV}V • {c.lengthM}m • {c.category.toUpperCase()}
                    </p>
                  </div>
                  <button
                    onClick={() => removeCircuit(c.id)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-950/40 transition cursor-pointer"
                    title="Remover circuito"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-zinc-800 space-y-2">
              <p className="text-xs font-semibold text-zinc-300">Adicionar novo circuito</p>
              <input
                placeholder="Ex.: Forno Elétrico Cozinha"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white focus:border-yellow-400 outline-none"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as CircuitCategory)}
                  className="px-2 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white"
                >
                  <option value="iluminacao">Ilum.</option>
                  <option value="tug">TUG</option>
                  <option value="tue">TUE</option>
                  <option value="motor">Motor/Ar</option>
                </select>
                <input
                  type="number"
                  value={newPower}
                  onChange={(e) => setNewPower(Number(e.target.value))}
                  placeholder="Watts"
                  className="px-2 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white"
                />
                <select
                  value={newVoltage}
                  onChange={(e) => setNewVoltage(Number(e.target.value))}
                  className="px-2 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white"
                >
                  <option value={127}>127V</option>
                  <option value={220}>220V</option>
                  <option value={380}>380V</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={newLength}
                  onChange={(e) => setNewLength(Number(e.target.value))}
                  className="w-24 px-2 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white"
                />
                <span className="text-[11px] text-zinc-400">metros</span>
                <button
                  onClick={addCircuit}
                  className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-bold transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Incluir
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Interactive Visual Panel */}
        <div className="lg:col-span-8 space-y-4">
          {/* KPI Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#14181F] border border-zinc-800 p-3">
              <p className="text-[11px] text-zinc-400">Carga Instalada / Demanda</p>
              <p className="text-base font-extrabold text-white font-mono mt-0.5">
                {(proposal.totalInstalledW / 1000).toFixed(1)} kW <span className="text-xs text-yellow-400">({(proposal.estimatedDemandW / 1000).toFixed(1)} kW)</span>
              </p>
            </div>
            <div className="rounded-xl bg-[#14181F] border border-zinc-800 p-3">
              <p className="text-[11px] text-zinc-400">Disjuntor Geral / Cabo</p>
              <p className="text-base font-extrabold text-yellow-400 font-mono mt-0.5">
                {proposal.mainBreakerPoles}P {proposal.mainBreakerA}A • {proposal.mainCableMm2}mm²
              </p>
            </div>
            <div className="rounded-xl bg-[#14181F] border border-zinc-800 p-3">
              <p className="text-[11px] text-zinc-400">IDR + DPS</p>
              <p className="text-base font-extrabold text-sky-400 font-mono mt-0.5">
                IDR {proposal.idrRatingA}A • {proposal.dpsCount}× DPS
              </p>
            </div>
            <div className="rounded-xl bg-[#14181F] border border-zinc-800 p-3">
              <p className="text-[11px] text-zinc-400">Caixa QDC (com reserva)</p>
              <p className="text-base font-extrabold text-emerald-400 font-mono mt-0.5">
                {proposal.recommendedBoxModules} módulos <span className="text-xs text-zinc-400">({proposal.totalDinModules} usados)</span>
              </p>
            </div>
          </div>

          {/* Diagram Mode Tabs + Zoom */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-zinc-800 bg-[#101319]">
              <div className="flex gap-1.5">
                <button
                  onClick={() => setViewMode("visual")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${viewMode === "visual" ? "bg-yellow-400 text-black" : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"}`}
                >
                  <Layers className="w-3.5 h-3.5" /> A) Quadro Visual DIN
                </button>
                <button
                  onClick={() => setViewMode("unifilar")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${viewMode === "unifilar" ? "bg-yellow-400 text-black" : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"}`}
                >
                  <GitBranch className="w-3.5 h-3.5" /> B) Diagrama Unifilar
                </button>
                <button
                  onClick={() => setViewMode("multifilar")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${viewMode === "multifilar" ? "bg-yellow-400 text-black" : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"}`}
                >
                  <Cable className="w-3.5 h-3.5" /> C) Diagrama Multifilar
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))} className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 cursor-pointer" title="Diminuir zoom">
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-mono text-zinc-400 w-11 text-center">{Math.round(zoom * 100)}%</span>
                <button onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))} className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 cursor-pointer" title="Aumentar zoom">
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 overflow-x-auto bg-[#0B0D10]">
              <p className="text-[11px] text-zinc-400 mb-2 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-yellow-400" />
                Toque ou clique em qualquer componente no desenho (Disjuntor Geral, DPS, IDR, Barramentos ou Circuitos) para abrir a explicação técnica detalhada.
              </p>

              <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}>
                {viewMode === "visual" && (
                  <svg viewBox={`0 0 ${svgWidth} 375`} className="w-full min-w-[640px] h-auto rounded-xl border border-zinc-800 bg-[#0E1117]">
                    {/* Outer QDC Enclosure */}
                    <rect x="14" y="14" width={svgWidth - 28} height="347" rx="14" fill="#14181F" stroke="#3F3F46" strokeWidth="2.5" />
                    <text x="30" y="38" fill="#FACC15" fontSize="13" fontWeight="800">
                      QDC — {proposal.recommendedBoxModules} MÓDULOS DIN ({proposal.voltageLabel} • {proposal.supplySystem.toUpperCase()})
                    </text>

                    {/* Neutral Busbar (Top Left) */}
                    <g onClick={() => setSelectedInfo(INSPECTOR_DB.neutro)} className="cursor-pointer">
                      <rect x="30" y="52" width="240" height="30" rx="6" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.8" />
                      <text x="42" y="71" fill="#E0F2FE" fontSize="11" fontWeight="700">BARRAMENTO NEUTRO (AZUL-CLARO)</text>
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <circle key={i} cx={210 + i * 10} cy="67" r="2.8" fill="#7DD3FC" />
                      ))}
                    </g>

                    {/* PE Ground Busbar (Top Right) */}
                    <g onClick={() => setSelectedInfo(INSPECTOR_DB.terra)} className="cursor-pointer">
                      <rect x={svgWidth - 280} y="52" width="250" height="30" rx="6" fill="#14532D" stroke="#22C55E" strokeWidth="1.8" />
                      <text x={svgWidth - 268} y="71" fill="#DCFCE7" fontSize="11" fontWeight="700">BARRAMENTO TERRA PE (VERDE)</text>
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <circle key={i} cx={svgWidth - 95 + i * 10} cy="67" r="2.8" fill="#86EFAC" />
                      ))}
                    </g>

                    {/* DIN Rail metallic bar */}
                    <rect x="28" y="168" width={svgWidth - 56} height="22" rx="3" fill="#27272A" stroke="#52525B" />

                    {/* Modules on DIN Rail */}
                    {(() => {
                      let cursorX = 36;
                      const elements: React.ReactNode[] = [];

                      // 1. Disjuntor Geral
                      const geralW = proposal.mainBreakerPoles * dinSlotW;
                      elements.push(
                        <g key="geral" onClick={() => setSelectedInfo(INSPECTOR_DB.geral)} className="cursor-pointer">
                          <rect x={cursorX} y="112" width={geralW - 4} height="136" rx="6" fill="#1C222D" stroke="#FACC15" strokeWidth="2.2" />
                          <text x={cursorX + (geralW - 4) / 2} y="132" fill="#FACC15" fontSize="10" fontWeight="800" textAnchor="middle">GERAL</text>
                          <text x={cursorX + (geralW - 4) / 2} y="148" fill="#FFFFFF" fontSize="11" fontWeight="700" textAnchor="middle">{proposal.mainBreakerA}A</text>
                          <rect x={cursorX + 8} y="164" width={geralW - 20} height="18" rx="3" fill="#FACC15" />
                          <text x={cursorX + (geralW - 4) / 2} y="206" fill="#A1A1AA" fontSize="9" textAnchor="middle">{proposal.mainBreakerPoles}P Curva C</text>
                          <text x={cursorX + (geralW - 4) / 2} y="236" fill="#FCA5A5" fontSize="9" textAnchor="middle">{proposal.mainCableMm2}mm²</text>
                          {/* Entry wire */}
                          <line x1={cursorX + (geralW - 4) / 2} y1="88" x2={cursorX + (geralW - 4) / 2} y2="112" stroke="#EF4444" strokeWidth="3.5" />
                        </g>
                      );
                      cursorX += geralW + 8;

                      // 2. DPS
                      const dpsW = proposal.dpsCount * (dinSlotW - 4);
                      elements.push(
                        <g key="dps" onClick={() => setSelectedInfo(INSPECTOR_DB.dps)} className="cursor-pointer">
                          <rect x={cursorX} y="112" width={dpsW - 4} height="136" rx="6" fill="#1C222D" stroke="#EF4444" strokeWidth="2" />
                          <text x={cursorX + (dpsW - 4) / 2} y="132" fill="#FCA5A5" fontSize="10" fontWeight="800" textAnchor="middle">DPS ×{proposal.dpsCount}</text>
                          <rect x={cursorX + 10} y="148" width={dpsW - 24} height="10" rx="2" fill="#22C55E" />
                          <text x={cursorX + (dpsW - 4) / 2} y="185" fill="#EF4444" fontSize="16" fontWeight="800" textAnchor="middle">⚡</text>
                          <text x={cursorX + (dpsW - 4) / 2} y="210" fill="#A1A1AA" fontSize="8.5" textAnchor="middle">Classe II</text>
                          <text x={cursorX + (dpsW - 4) / 2} y="236" fill="#86EFAC" fontSize="8.5" textAnchor="middle">→ Terra PE</text>
                        </g>
                      );
                      cursorX += dpsW + 8;

                      // 3. IDR
                      const idrW = proposal.idrPoles * dinSlotW;
                      elements.push(
                        <g key="idr" onClick={() => setSelectedInfo(INSPECTOR_DB.idr)} className="cursor-pointer">
                          <rect x={cursorX} y="112" width={idrW - 4} height="136" rx="6" fill="#1C222D" stroke="#38BDF8" strokeWidth="2.2" />
                          <text x={cursorX + (idrW - 4) / 2} y="132" fill="#38BDF8" fontSize="10" fontWeight="800" textAnchor="middle">IDR / DR</text>
                          <text x={cursorX + (idrW - 4) / 2} y="148" fill="#FFFFFF" fontSize="10.5" fontWeight="700" textAnchor="middle">{proposal.idrRatingA}A / 30mA</text>
                          <circle cx={cursorX + idrW - 18} cy="172" r="7" fill="#FACC15" />
                          <text x={cursorX + idrW - 18} y="175" fill="#000" fontSize="9" fontWeight="800" textAnchor="middle">T</text>
                          <rect x={cursorX + 8} y="166" width="24" height="14" rx="2" fill="#38BDF8" />
                          <text x={cursorX + (idrW - 4) / 2} y="210" fill="#A1A1AA" fontSize="9" textAnchor="middle">{proposal.idrPoles}P Proteção</text>
                          <text x={cursorX + (idrW - 4) / 2} y="236" fill="#7DD3FC" fontSize="8.5" textAnchor="middle">Pessoas</text>
                        </g>
                      );
                      cursorX += idrW + 14;

                      // 4. Partial Circuit Breakers
                      proposal.circuits.forEach((c) => {
                        const w = Math.max(1, c.poles) * dinSlotW;
                        elements.push(
                          <g key={c.id} onClick={() => inspectCircuit(c)} className="cursor-pointer">
                            <rect x={cursorX} y="112" width={w - 4} height="136" rx="6" fill="#181D26" stroke="#52525B" strokeWidth="1.6" />
                            <rect x={cursorX + 2} y="114" width={w - 8} height="18" rx="3" fill={c.phaseColor} fillOpacity="0.22" />
                            <text x={cursorX + (w - 4) / 2} y="127" fill="#FFFFFF" fontSize="10" fontWeight="800" textAnchor="middle">{c.code}</text>
                            <text x={cursorX + (w - 4) / 2} y="148" fill="#FACC15" fontSize="10.5" fontWeight="700" textAnchor="middle">{c.breakerA}A</text>
                            <rect x={cursorX + 6} y="166" width={w - 16} height="14" rx="2" fill={c.phaseColor} />
                            <text x={cursorX + (w - 4) / 2} y="202" fill="#D4D4D8" fontSize="8.5" textAnchor="middle">Curva {c.breakerCurve}</text>
                            <text x={cursorX + (w - 4) / 2} y="218" fill="#A1A1AA" fontSize="8.5" textAnchor="middle">{c.wireSectionMm2}mm²</text>
                            <text x={cursorX + (w - 4) / 2} y="236" fill="#71717A" fontSize="8" textAnchor="middle">{c.voltageV}V</text>
                            {/* Outgoing wire indicator */}
                            <line x1={cursorX + (w - 4) / 2} y1="248" x2={cursorX + (w - 4) / 2} y2="278" stroke={c.phaseColor} strokeWidth="2.5" />
                            <text x={cursorX + (w - 4) / 2} y="294" fill="#E4E4E7" fontSize="8.5" textAnchor="middle">
                              {c.name.slice(0, 9)}
                            </text>
                          </g>
                        );
                        cursorX += w + 4;
                      });

                      // Reserve slot indicator
                      elements.push(
                        <g key="reserve">
                          <rect x={cursorX + 4} y="112" width="58" height="136" rx="6" fill="#0B0D10" stroke="#3F3F46" strokeDasharray="5 4" />
                          <text x={cursorX + 33} y="176" fill="#71717A" fontSize="9.5" fontWeight="700" textAnchor="middle">RESERVA</text>
                          <text x={cursorX + 33} y="192" fill="#52525B" fontSize="8.5" textAnchor="middle">NBR 5410</text>
                        </g>
                      );

                      return elements;
                    })()}

                    {/* Legend bar at bottom */}
                    <rect x="28" y="314" width={svgWidth - 56} height="34" rx="8" fill="#0B0D10" stroke="#27272A" />
                    <circle cx="48" cy="331" r="5" fill="#EF4444" />
                    <text x="58" y="335" fill="#D4D4D8" fontSize="10">Fase (F1/F2/F3)</text>
                    <circle cx="165" cy="331" r="5" fill="#38BDF8" />
                    <text x="175" y="335" fill="#D4D4D8" fontSize="10">Neutro (Azul-claro)</text>
                    <circle cx="300" cy="331" r="5" fill="#22C55E" />
                    <text x="310" y="335" fill="#D4D4D8" fontSize="10">Terra PE (Verde)</text>
                    <circle cx="425" cy="331" r="5" fill="#FACC15" />
                    <text x="435" y="335" fill="#D4D4D8" fontSize="10">Disjuntor / Proteção</text>
                  </svg>
                )}

                {viewMode === "unifilar" && (
                  <svg viewBox={`0 0 720 ${150 + proposal.circuits.length * 46}`} className="w-full min-w-[620px] h-auto rounded-xl border border-zinc-800 bg-[#0E1117]">
                    <text x="20" y="30" fill="#FACC15" fontSize="13" fontWeight="800">
                      DIAGRAMA UNIFILAR — {proposal.propertyType.toUpperCase()} ({proposal.voltageLabel})
                    </text>
                    {/* Main horizontal line */}
                    <line x1="30" y1="78" x2="360" y2="78" stroke="#FACC15" strokeWidth="3" />
                    <text x="30" y="64" fill="#A1A1AA" fontSize="10">Medidor ({proposal.mainCableMm2}mm²)</text>

                    {/* Geral symbol */}
                    <g onClick={() => setSelectedInfo(INSPECTOR_DB.geral)} className="cursor-pointer">
                      <rect x="115" y="60" width="66" height="36" rx="6" fill="#14181F" stroke="#FACC15" strokeWidth="2" />
                      <text x="148" y="76" fill="#FFFFFF" fontSize="10" fontWeight="700" textAnchor="middle">Geral</text>
                      <text x="148" y="90" fill="#FACC15" fontSize="9.5" textAnchor="middle">{proposal.mainBreakerPoles}P {proposal.mainBreakerA}A</text>
                    </g>

                    {/* DPS branch */}
                    <g onClick={() => setSelectedInfo(INSPECTOR_DB.dps)} className="cursor-pointer">
                      <line x1="210" y1="78" x2="210" y2="112" stroke="#EF4444" strokeWidth="2" />
                      <rect x="182" y="112" width="56" height="26" rx="4" fill="#14181F" stroke="#EF4444" />
                      <text x="210" y="129" fill="#FCA5A5" fontSize="9.5" fontWeight="700" textAnchor="middle">DPS ×{proposal.dpsCount}</text>
                    </g>

                    {/* IDR symbol */}
                    <g onClick={() => setSelectedInfo(INSPECTOR_DB.idr)} className="cursor-pointer">
                      <rect x="258" y="60" width="84" height="36" rx="6" fill="#14181F" stroke="#38BDF8" strokeWidth="2" />
                      <text x="300" y="76" fill="#38BDF8" fontSize="10" fontWeight="700" textAnchor="middle">IDR 30mA</text>
                      <text x="300" y="90" fill="#FFFFFF" fontSize="9.5" textAnchor="middle">{proposal.idrPoles}P {proposal.idrRatingA}A</text>
                    </g>

                    {/* Vertical busbar */}
                    <line x1="360" y1="78" x2="360" y2={110 + (proposal.circuits.length - 1) * 46} stroke="#FACC15" strokeWidth="4" />

                    {/* Circuits branches */}
                    {proposal.circuits.map((c, idx) => {
                      const y = 110 + idx * 46;
                      return (
                        <g key={c.id} onClick={() => inspectCircuit(c)} className="cursor-pointer">
                          <line x1="360" y1={y} x2="685" y2={y} stroke="#71717A" strokeWidth="2" />
                          <rect x="385" y={y - 14} width="78" height="28" rx="5" fill="#14181F" stroke={c.phaseColor} strokeWidth="1.6" />
                          <text x="424" y={y + 4} fill="#FFFFFF" fontSize="10" fontWeight="700" textAnchor="middle">
                            {c.poles}P {c.breakerA}A ({c.breakerCurve})
                          </text>
                          <text x="478" y={y - 4} fill="#FACC15" fontSize="10.5" fontWeight="700">
                            {c.code} — {c.name}
                          </text>
                          <text x="478" y={y + 11} fill="#A1A1AA" fontSize="9.5">
                            Cabo {c.wireSectionMm2} mm² • {c.powerW} W ({c.voltageV} V) • Ib = {c.currentA} A
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}

                {viewMode === "multifilar" && (
                  <svg viewBox={`0 0 720 ${170 + proposal.circuits.length * 52}`} className="w-full min-w-[620px] h-auto rounded-xl border border-zinc-800 bg-[#0E1117]">
                    <text x="20" y="30" fill="#FACC15" fontSize="13" fontWeight="800">
                      DIAGRAMA MULTIFILAR (CONDUTORES INDIVIDUAIS FASE / NEUTRO / TERRA)
                    </text>
                    {/* Main Vertical Rails: Fase(s), Neutro, Terra */}
                    <line x1="110" y1="54" x2="110" y2={130 + proposal.circuits.length * 52} stroke="#EF4444" strokeWidth="3.5" />
                    <text x="110" y="48" fill="#FCA5A5" fontSize="10" fontWeight="700" textAnchor="middle">FASE (L)</text>

                    <line x1="165" y1="54" x2="165" y2={130 + proposal.circuits.length * 52} stroke="#38BDF8" strokeWidth="3.5" />
                    <text x="165" y="48" fill="#7DD3FC" fontSize="10" fontWeight="700" textAnchor="middle">NEUTRO (N)</text>

                    <line x1="220" y1="54" x2="220" y2={130 + proposal.circuits.length * 52} stroke="#22C55E" strokeWidth="3.5" />
                    <text x="220" y="48" fill="#86EFAC" fontSize="10" fontWeight="700" textAnchor="middle">TERRA (PE)</text>

                    {/* IDR Block across L and N */}
                    <g onClick={() => setSelectedInfo(INSPECTOR_DB.idr)} className="cursor-pointer">
                      <rect x="86" y="66" width="102" height="32" rx="6" fill="#14181F" stroke="#38BDF8" strokeWidth="2" />
                      <text x="137" y="86" fill="#38BDF8" fontSize="10" fontWeight="800" textAnchor="middle">IDR {proposal.idrRatingA}A 30mA</text>
                    </g>

                    {proposal.circuits.map((c, idx) => {
                      const y = 130 + idx * 52;
                      return (
                        <g key={c.id} onClick={() => inspectCircuit(c)} className="cursor-pointer">
                          {/* Fase tap through breaker */}
                          <circle cx="110" cy={y - 10} r="4" fill="#EF4444" />
                          <line x1="110" y1={y - 10} x2="290" y2={y - 10} stroke="#EF4444" strokeWidth="2" />
                          <rect x="290" y={y - 20} width="76" height="20" rx="4" fill="#14181F" stroke="#FACC15" />
                          <text x="328" y={y - 7} fill="#FACC15" fontSize="9" fontWeight="700" textAnchor="middle">{c.code} {c.breakerA}A</text>
                          <line x1="366" y1={y - 10} x2="500" y2={y - 10} stroke="#EF4444" strokeWidth="2" />

                          {/* Neutro tap */}
                          <circle cx="165" cy={y + 2} r="4" fill="#38BDF8" />
                          <line x1="165" y1={y + 2} x2="500" y2={y + 2} stroke="#38BDF8" strokeWidth="2" />

                          {/* Terra tap */}
                          <circle cx="220" cy={y + 14} r="4" fill="#22C55E" />
                          <line x1="220" y1={y + 14} x2="500" y2={y + 14} stroke="#22C55E" strokeWidth="2" />

                          {/* Load box */}
                          <rect x="500" y={y - 18} width="200" height="40" rx="6" fill="#14181F" stroke="#3F3F46" />
                          <text x="510" y={y - 2} fill="#FFFFFF" fontSize="10" fontWeight="700">{c.name}</text>
                          <text x="510" y={y + 14} fill="#A1A1AA" fontSize="9">
                            {c.wireSectionMm2}mm² • {c.powerW}W • {c.voltageV}V
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}
              </div>
            </div>
          </div>

          {/* Component Inspector Card */}
          {selectedInfo && (
            <div className="rounded-2xl bg-[#14181F] border border-yellow-400/50 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-yellow-400">{selectedInfo.title}</h3>
                <button onClick={() => setSelectedInfo(null)} className="text-xs text-zinc-400 hover:text-white cursor-pointer">
                  Fechar ✕
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800">
                  <span className="font-bold text-white block mb-0.5">O que é?</span>
                  <p className="text-zinc-300">{selectedInfo.whatIs}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800">
                  <span className="font-bold text-white block mb-0.5">Para que serve?</span>
                  <p className="text-zinc-300">{selectedInfo.purpose}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800">
                  <span className="font-bold text-white block mb-0.5">Como funciona & Onde usar?</span>
                  <p className="text-zinc-300">{selectedInfo.howItWorks} {selectedInfo.whereUsed}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800">
                  <span className="font-bold text-amber-300 block mb-0.5">O que verificar / Erros a evitar</span>
                  <p className="text-zinc-300">{selectedInfo.checks} <strong>Evitar:</strong> {selectedInfo.avoidErrors}</p>
                </div>
              </div>
            </div>
          )}

          {/* Auto-Generated Bill of Materials */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">E) Lista de Materiais Estimada para este QDC</h3>
              <span className="text-xs text-zinc-400">{proposal.materials.length} itens técnicos</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-zinc-400 border-b border-zinc-800">
                  <tr>
                    <th className="py-2 pr-3">Material</th>
                    <th className="py-2 pr-3">Especificação Técnica</th>
                    <th className="py-2 text-right">Qtd.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {proposal.materials.map((m, idx) => (
                    <tr key={idx}>
                      <td className="py-2 pr-3 font-medium text-zinc-100">{m.name}</td>
                      <td className="py-2 pr-3 text-zinc-400">{m.spec}</td>
                      <td className="py-2 text-right font-mono font-bold text-yellow-400">
                        {m.qty} {m.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <SafetyBanner variant="warning" title="Validação Normativa e Segurança (NBR 5410 / NR-10)">
            <ul className="list-disc pl-4 space-y-0.5">
              {proposal.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </SafetyBanner>

          {savedList.length > 0 && (
            <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4">
              <h3 className="text-xs font-bold text-zinc-400 uppercase mb-2">Projetos de Quadros Salvos Recentemente</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {savedList.slice(0, 4).map((p) => (
                  <div key={p.id} className="p-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-xs flex justify-between">
                    <div>
                      <p className="font-semibold text-white">{p.name}</p>
                      <p className="text-zinc-400">{p.voltageLabel} • {(p.totalW / 1000).toFixed(1)} kW</p>
                    </div>
                    <span className="text-zinc-500 font-mono">{p.createdAt}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
