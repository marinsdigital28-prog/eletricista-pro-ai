import React, { useState } from "react";
import { Wrench, Gauge, ShieldAlert, CheckCircle2 } from "lucide-react";
import { TOOLS_CATALOG } from "../data/toolsData";
import { SafetyBanner } from "../components/SafetyBanner";

type DialMode = "OFF" | "VAC" | "VDC" | "OHM" | "CONT" | "AAC";

interface SimTarget {
  id: string;
  label: string;
  correctMode: DialMode;
  reading: string;
  energized: boolean;
  explanation: string;
}

const MULTIMETER_TARGETS: SimTarget[] = [
  {
    id: "tomada127",
    label: "Tomada Residencial 127V (Energizada)",
    correctMode: "VAC",
    reading: "126.8 V~",
    energized: true,
    explanation: "Tomadas residenciais fornecem Tensão Alternada (V~). Leitura dentro da tolerância normal.",
  },
  {
    id: "tomada220",
    label: "Ponto de Chuveiro 220V Bifásico (Energizado)",
    correctMode: "VAC",
    reading: "221.4 V~",
    energized: true,
    explanation: "Entre duas fases de um sistema 127/220V, lemos ~220 V em Tensão Alternada (V~).",
  },
  {
    id: "bateria12",
    label: "Bateria Automotiva / Nobreak 12V",
    correctMode: "VDC",
    reading: "12.64 V=",
    energized: true,
    explanation: "Baterias e fontes eletrônicas usam Tensão Contínua (V=).",
  },
  {
    id: "cabo_ok",
    label: "Cabo Desenergizado (Teste de Continuidade)",
    correctMode: "CONT",
    reading: "00.3 Ω  🔊 BIPE",
    energized: false,
    explanation: "Com circuito TOTALMENTE DESENERGIZADO, a escala de Continuidade emite bipe indicando que o fio não está rompido.",
  },
  {
    id: "resistencia_chuveiro",
    label: "Resistência de Chuveiro Desconectada (5500W/220V)",
    correctMode: "OHM",
    reading: "8.8 Ω",
    energized: false,
    explanation: "Pela Lei de Ohm (R = V² / P = 220² / 5500 ≈ 8,8 Ω), a resistência está íntegra! Se marcasse 'OL', estaria queimada.",
  },
];

export const ToolsModule: React.FC = () => {
  const [groupFilter, setGroupFilter] = useState<"Todos" | "Medição" | "Manuais" | "EPI / Segurança">("Todos");
  const [dial, setDial] = useState<DialMode>("VAC");
  const [targetId, setTargetId] = useState<string>(MULTIMETER_TARGETS[0].id);

  const target = MULTIMETER_TARGETS.find((t) => t.id === targetId) ?? MULTIMETER_TARGETS[0];
  const isDangerWrongScale = target.energized && (dial === "OHM" || dial === "CONT");
  const isCorrect = dial === target.correctMode;

  const displayText =
    dial === "OFF"
      ? "OFF"
      : isDangerWrongScale
      ? "ERR / PERIGO!"
      : isCorrect
      ? target.reading
      : dial === "VDC" && target.correctMode === "VAC"
      ? "0.00 V="
      : "OL / ESCALA ERRADA";

  const filteredTools = TOOLS_CATALOG.filter((t) => groupFilter === "Todos" || t.group === groupFilter);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
          <Wrench className="w-4 h-4" /> Instrumentação & EPIs NR-10
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Ferramentas de Teste & Simulador de Multímetro
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Treine a seleção correta de escalas no multímetro digital e conheça aplicações, categorias CAT e limites de cada instrumento.
        </p>
      </div>

      {/* Interactive Multimeter Simulator */}
      <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-yellow-400 flex items-center gap-2">
            <Gauge className="w-5 h-5" /> Simulador Educativo de Multímetro Digital
          </h2>
          <span className="text-[11px] px-2.5 py-1 rounded-full bg-sky-950/60 border border-sky-500/40 text-sky-300">
            Simulador educativo — não substitui instrumento real nem treinamento prático
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Multimeter Visual Body */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-64 rounded-3xl bg-[#1C222D] border-4 border-yellow-400/80 p-4 shadow-2xl space-y-4">
              <div className="flex justify-between items-center text-[10px] font-bold text-yellow-400">
                <span>ELETRICISTA PRO</span>
                <span>CAT III 600V</span>
              </div>
              {/* LCD Screen */}
              <div className={`h-20 rounded-xl border-2 px-3 flex flex-col justify-center items-end font-mono ${isDangerWrongScale ? "bg-red-950 border-red-500 text-red-300" : "bg-[#1A2920] border-zinc-700 text-emerald-300"}`}>
                <span className="text-[10px] opacity-75">MODO: {dial}</span>
                <span className="text-xl font-extrabold tracking-tight">{displayText}</span>
              </div>

              {/* Rotary Selector Buttons */}
              <div className="grid grid-cols-3 gap-1.5">
                {(["OFF", "VAC", "VDC", "OHM", "CONT", "AAC"] as DialMode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setDial(m)}
                    className={`py-2 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                      dial === m ? "bg-yellow-400 text-black shadow" : "bg-[#0B0D10] text-zinc-300 hover:bg-zinc-800"
                    }`}
                  >
                    {m === "VAC" ? "V~" : m === "VDC" ? "V=" : m === "OHM" ? "Ω" : m === "CONT" ? "🔊" : m === "AAC" ? "A~" : "OFF"}
                  </button>
                ))}
              </div>

              {/* Probe Jacks */}
              <div className="flex justify-around pt-1">
                <div className="text-center">
                  <div className="w-6 h-6 rounded-full bg-red-600 border-2 border-red-300 mx-auto" />
                  <span className="text-[9px] text-zinc-400">V Ω mA</span>
                </div>
                <div className="text-center">
                  <div className="w-6 h-6 rounded-full bg-zinc-900 border-2 border-zinc-400 mx-auto" />
                  <span className="text-[9px] text-zinc-400">COM</span>
                </div>
              </div>
            </div>
          </div>

          {/* Scenario & Feedback */}
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-zinc-400 uppercase">1. Escolha o que você quer testar:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {MULTIMETER_TARGETS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTargetId(t.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition cursor-pointer ${
                      targetId === t.id
                        ? "bg-yellow-400/15 border-yellow-400 text-white"
                        : "bg-[#0B0D10] border-zinc-800 text-zinc-300 hover:border-zinc-600"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-zinc-400 uppercase">2. Interpretação da Leitura:</p>
              {isDangerWrongScale ? (
                <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/60 text-xs sm:text-sm text-red-100 flex gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
                  <div>
                    <strong>PERIGO!</strong> Nunca selecione Resistência (Ω) ou Continuidade (🔊) em um circuito energizado! Isso pode queimar o fusível do multímetro ou provocar arco elétrico. Selecione <strong>V~</strong> (ou V= para bateria).
                  </div>
                </div>
              ) : isCorrect ? (
                <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/50 text-xs sm:text-sm text-emerald-100 flex gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <strong>Escala correta!</strong> {target.explanation}
                  </div>
                </div>
              ) : dial === "VDC" && target.correctMode === "VAC" ? (
                <div className="p-3.5 rounded-xl bg-amber-950/50 border border-yellow-500/50 text-xs sm:text-sm text-amber-100">
                  <strong>Atenção (Erro muito comum!):</strong> Você selecionou Tensão Contínua (V=) em uma tomada de Corrente Alternada (V~). O visor marca ~0 V e pode enganar você fazendo pensar que o fio está desligado! Mude para <strong>V~</strong>.
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-xs sm:text-sm text-zinc-300">
                  Gire o seletor do multímetro ao lado (V~, V=, Ω ou 🔊) para escolher a função adequada para <strong>{target.label}</strong>.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tools & EPI Catalog */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {(["Todos", "Medição", "Manuais", "EPI / Segurança"] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGroupFilter(g)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                groupFilter === g ? "bg-yellow-400 text-black" : "bg-[#14181F] text-zinc-300 border border-zinc-800"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTools.map((tool) => (
            <div key={tool.id} className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-yellow-400/15 text-yellow-400">{tool.group}</span>
                <span className="text-[10px] font-mono text-zinc-400">{tool.category}</span>
              </div>
              <h3 className="text-sm font-bold text-white">{tool.name}</h3>
              <p className="text-xs text-zinc-300">{tool.functionText}</p>
              <div className="text-[11px] space-y-1 p-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-zinc-300"><strong className="text-sky-400">Aplicações:</strong> {tool.applications.join("; ")}.</p>
                <p className="text-zinc-400"><strong className="text-amber-300">Limitações:</strong> {tool.limitations}</p>
                <p className="text-red-300/90"><strong>Evitar:</strong> {tool.commonErrors.join("; ")}.</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <SafetyBanner variant="warning" title="Categorias de Medição (CAT II / CAT III / CAT IV)">
        Nunca use um multímetro barato sem certificação CAT III em quadros de distribuição (QDC). Em caso de surto ou erro de escala, instrumentos sem proteção adequada podem explodir na mão do operador.
      </SafetyBanner>
    </div>
  );
};
