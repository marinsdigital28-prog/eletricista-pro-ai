import React, { useState } from "react";
import { Cpu, CheckCircle2, XCircle, Sparkles, Trophy, RotateCcw } from "lucide-react";
import { SafetyBanner } from "../components/SafetyBanner";

type ScenarioId = "iluminacao" | "tomadas" | "chuveiro" | "qdc";

interface SimConfig {
  wireSection: string;
  breaker: string;
  hasDr: boolean;
  hasGround: boolean;
  switchOnPhase: boolean;
}

const SCENARIOS: Record<ScenarioId, { title: string; subtitle: string; hint: string; expected: { minWire: number; minBreaker: number; maxBreaker: number; requireDr: boolean; requireGround: boolean; requireSwitchPhase: boolean } }> = {
  iluminacao: {
    title: "Circuito de Iluminação (600W — 127V)",
    subtitle: "Monte um circuito seguro de iluminação residencial conforme NBR 5410.",
    hint: "Dica Modo Aprendiz: Iluminação exige cabo mínimo 1,5 mm², disjuntor 10A Curva B e interruptor sempre na FASE!",
    expected: { minWire: 1.5, minBreaker: 10, maxBreaker: 16, requireDr: false, requireGround: true, requireSwitchPhase: true },
  },
  tomadas: {
    title: "Circuito de Tomadas Cozinha (2000W — 127V)",
    subtitle: "Monte um circuito de tomadas em área molhada (cozinha).",
    hint: "Dica Modo Aprendiz: Tomadas exigem cabo mínimo 2,5 mm², disjuntor 20A, aterramento (PE) e DR 30mA obrigatório em cozinha!",
    expected: { minWire: 2.5, minBreaker: 16, maxBreaker: 20, requireDr: true, requireGround: true, requireSwitchPhase: true },
  },
  chuveiro: {
    title: "Circuito Dedicado Chuveiro (5500W — 220V Bifásico)",
    subtitle: "Dimensione e monte o circuito exclusivo de chuveiro elétrico.",
    hint: "Dica Modo Aprendiz: 5500W / 220V = 25A. Exige cabo mínimo 4,0 mm², disjuntor bipolar 32A, fio terra e DR 30mA obrigatório em banheiro!",
    expected: { minWire: 4, minBreaker: 32, maxBreaker: 32, requireDr: true, requireGround: true, requireSwitchPhase: true },
  },
  qdc: {
    title: "Proteção Completa de Entrada no QDC",
    subtitle: "Configure o conjunto mínimo de proteção de um quadro residencial seguro.",
    hint: "Dica Modo Aprendiz: Um QDC completo requer cabo principal ≥ 6mm² (ou 10mm²), disjuntor geral adequado, DR 30mA e aterramento PE!",
    expected: { minWire: 6, minBreaker: 32, maxBreaker: 50, requireDr: true, requireGround: true, requireSwitchPhase: true },
  },
};

export const SimulatorModule: React.FC = () => {
  const [scenario, setScenario] = useState<ScenarioId>("chuveiro");
  const [mode, setMode] = useState<"aprendiz" | "desafio">("aprendiz");
  const [config, setConfig] = useState<SimConfig>({
    wireSection: "2.5",
    breaker: "32",
    hasDr: false,
    hasGround: true,
    switchOnPhase: true,
  });
  const [evaluated, setEvaluated] = useState(false);

  const sc = SCENARIOS[scenario];
  const wireNum = Number(config.wireSection);
  const breakerNum = Number(config.breaker);

  const errors: string[] = [];
  if (wireNum < sc.expected.minWire) {
    errors.push(`Cabo subdimensionado (${wireNum} mm²): para este cenário a seção mínima segura é ${sc.expected.minWire} mm² (risco de aquecimento).`);
  }
  if (breakerNum < sc.expected.minBreaker) {
    errors.push(`Disjuntor de ${breakerNum} A é pequeno demais para a carga e vai desarmar constantemente.`);
  }
  if (breakerNum > sc.expected.maxBreaker) {
    errors.push(`Disjuntor de ${breakerNum} A está acima do limite seguro para o circuito (não protege o condutor corretamente).`);
  }
  if (wireNum === 1.5 && breakerNum > 16) {
    errors.push("ERRO GRAVE: Cabo 1,5 mm² jamais pode usar disjuntor acima de 16A!");
  }
  if (wireNum === 2.5 && breakerNum > 20) {
    errors.push("ERRO GRAVE: Cabo 2,5 mm² (método B1) não deve ser protegido por disjuntor acima de 20A — risco de incêndio!");
  }
  if (sc.expected.requireDr && !config.hasDr) {
    errors.push("Ausência de proteção DR (30 mA): obrigatório pela NBR 5410 em áreas molhadas (banheiro/cozinha) e tomadas!");
  }
  if (sc.expected.requireGround && !config.hasGround) {
    errors.push("Ausência de condutor de proteção (Terra PE): indispensável para segurança contra choques.");
  }
  if (scenario === "iluminacao" && !config.switchOnPhase) {
    errors.push("Erro conceitual: o interruptor foi colocado no NEUTRO! Ele deve sempre seccionar a FASE.");
  }

  const isSuccess = errors.length === 0;
  const showFeedback = mode === "aprendiz" || evaluated;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
            <Cpu className="w-4 h-4" /> Laboratório Virtual Interativo
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Simulador de Instalações</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Monte circuitos virtuais, teste combinações de cabos e proteções e receba correção técnica instantânea.
          </p>
        </div>

        {/* Mode Switch */}
        <div className="flex rounded-xl bg-[#14181F] border border-zinc-800 p-1 self-start">
          <button
            onClick={() => {
              setMode("aprendiz");
              setEvaluated(false);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${mode === "aprendiz" ? "bg-yellow-400 text-black" : "text-zinc-400 hover:text-white"}`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Modo Aprendiz
          </button>
          <button
            onClick={() => {
              setMode("desafio");
              setEvaluated(false);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${mode === "desafio" ? "bg-yellow-400 text-black" : "text-zinc-400 hover:text-white"}`}
          >
            <Trophy className="w-3.5 h-3.5" /> Modo Desafio
          </button>
        </div>
      </div>

      {/* Scenario Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => (
          <button
            key={id}
            onClick={() => {
              setScenario(id);
              setEvaluated(false);
            }}
            className={`p-3 rounded-xl border text-left transition cursor-pointer ${
              scenario === id
                ? "bg-yellow-400/15 border-yellow-400 text-white"
                : "bg-[#14181F] border-zinc-800 text-zinc-300 hover:border-zinc-600"
            }`}
          >
            <p className="text-xs font-bold">{SCENARIOS[id].title}</p>
          </button>
        ))}
      </div>

      {mode === "aprendiz" && (
        <div className="p-3.5 rounded-xl bg-sky-950/40 border border-sky-500/35 text-xs sm:text-sm text-sky-200">
          {sc.hint}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Controls */}
        <div className="lg:col-span-5 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-4">
          <h2 className="text-sm font-bold text-yellow-400 uppercase">Escolha os Componentes da Montagem</h2>

          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Seção do Cabo de Cobre (PVC 70°C)</label>
            <div className="grid grid-cols-4 gap-2">
              {["1.5", "2.5", "4", "6", "10"].map((s) => (
                <button
                  key={s}
                  onClick={() => setConfig((c) => ({ ...c, wireSection: s }))}
                  className={`py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                    config.wireSection === s ? "bg-yellow-400 text-black border-yellow-400" : "bg-[#0B0D10] text-zinc-300 border-zinc-800"
                  }`}
                >
                  {s} mm²
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Disjuntor DIN</label>
            <div className="grid grid-cols-4 gap-2">
              {["10", "16", "20", "25", "32", "40", "50"].map((b) => (
                <button
                  key={b}
                  onClick={() => setConfig((c) => ({ ...c, breaker: b }))}
                  className={`py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                    config.breaker === b ? "bg-yellow-400 text-black border-yellow-400" : "bg-[#0B0D10] text-zinc-300 border-zinc-800"
                  }`}
                >
                  {b} A
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-zinc-800">
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 cursor-pointer">
              <span className="text-xs font-semibold text-zinc-200">Incluir Proteção DR / IDR (30 mA)</span>
              <input
                type="checkbox"
                checked={config.hasDr}
                onChange={(e) => setConfig((c) => ({ ...c, hasDr: e.target.checked }))}
                className="w-4 h-4 accent-yellow-400"
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 cursor-pointer">
              <span className="text-xs font-semibold text-zinc-200">Conectar Condutor Terra (PE — Verde)</span>
              <input
                type="checkbox"
                checked={config.hasGround}
                onChange={(e) => setConfig((c) => ({ ...c, hasGround: e.target.checked }))}
                className="w-4 h-4 accent-yellow-400"
              />
            </label>
            {scenario === "iluminacao" && (
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 cursor-pointer">
                <span className="text-xs font-semibold text-zinc-200">Interruptor seccionando a FASE (correto)</span>
                <input
                  type="checkbox"
                  checked={config.switchOnPhase}
                  onChange={(e) => setConfig((c) => ({ ...c, switchOnPhase: e.target.checked }))}
                  className="w-4 h-4 accent-yellow-400"
                />
              </label>
            )}
          </div>

          {mode === "desafio" && (
            <div className="flex gap-2">
              <button
                onClick={() => setEvaluated(true)}
                className="flex-1 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-sm cursor-pointer"
              >
                Avaliar Minha Montagem
              </button>
              <button
                onClick={() => setEvaluated(false)}
                className="p-2.5 rounded-xl bg-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
                title="Reiniciar"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Live Visual Simulation Canvas */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <h3 className="text-sm font-bold text-white">Bancada Visual da Simulação</h3>
            <svg viewBox="0 0 600 220" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
              {/* Source */}
              <rect x="18" y="65" width="84" height="86" rx="8" fill="#14181F" stroke="#71717A" />
              <text x="60" y="102" fill="#FFFFFF" fontSize="11" fontWeight="700" textAnchor="middle">REDE</text>
              <text x="60" y="120" fill="#A1A1AA" fontSize="9.5" textAnchor="middle">Entrada</text>

              {/* Wire to Breaker */}
              <line x1="102" y1="90" x2="150" y2="90" stroke="#EF4444" strokeWidth="3.5" />
              <line x1="102" y1="125" x2="150" y2="125" stroke="#38BDF8" strokeWidth="3.5" />

              {/* Breaker */}
              <rect x="150" y="65" width="96" height="86" rx="8" fill="#14181F" stroke={showFeedback && !isSuccess ? "#EF4444" : "#FACC15"} strokeWidth="2" />
              <text x="198" y="96" fill="#FACC15" fontSize="11" fontWeight="800" textAnchor="middle">DISJUNTOR</text>
              <text x="198" y="118" fill="#FFFFFF" fontSize="14" fontWeight="800" textAnchor="middle">{config.breaker} A</text>

              {/* DR slot */}
              <line x1="246" y1="90" x2="292" y2="90" stroke="#EF4444" strokeWidth="3.5" />
              <line x1="246" y1="125" x2="292" y2="125" stroke="#38BDF8" strokeWidth="3.5" />
              <rect
                x="292"
                y="65"
                width="96"
                height="86"
                rx="8"
                fill={config.hasDr ? "#14181F" : "#0E1015"}
                stroke={config.hasDr ? "#38BDF8" : "#3F3F46"}
                strokeDasharray={config.hasDr ? undefined : "5 4"}
                strokeWidth="2"
              />
              <text x="340" y="102" fill={config.hasDr ? "#38BDF8" : "#71717A"} fontSize="11" fontWeight="800" textAnchor="middle">
                {config.hasDr ? "IDR 30mA" : "SEM DR"}
              </text>
              <text x="340" y="120" fill="#A1A1AA" fontSize="9.5" textAnchor="middle">
                {config.hasDr ? "Protegido" : "Desativado"}
              </text>

              {/* Cable section label */}
              <line x1="388" y1="90" x2="465" y2="90" stroke="#EF4444" strokeWidth="3.5" />
              <line x1="388" y1="125" x2="465" y2="125" stroke="#38BDF8" strokeWidth="3.5" />
              {config.hasGround && (
                <line x1="102" y1="175" x2="465" y2="175" stroke="#22C55E" strokeWidth="3" strokeDasharray="8 4" />
              )}
              <text x="426" y="78" fill="#FACC15" fontSize="11" fontWeight="700" textAnchor="middle">{config.wireSection} mm²</text>
              <text x="280" y="196" fill={config.hasGround ? "#86EFAC" : "#EF4444"} fontSize="10" textAnchor="middle">
                {config.hasGround ? "Condutor Terra (PE — Verde) conectado" : "ATENÇÃO: Condutor Terra (PE) desconectado!"}
              </text>

              {/* Load */}
              <rect x="465" y="65" width="115" height="115" rx="8" fill="#14181F" stroke={showFeedback ? (isSuccess ? "#22C55E" : "#EF4444") : "#52525B"} strokeWidth="2" />
              <text x="522" y="108" fill="#FFFFFF" fontSize="11" fontWeight="800" textAnchor="middle">CARGA</text>
              <text x="522" y="128" fill="#FACC15" fontSize="9.5" textAnchor="middle">{scenario.toUpperCase()}</text>
              {showFeedback && (
                <text x="522" y="156" fill={isSuccess ? "#22C55E" : "#EF4444"} fontSize="11" fontWeight="800" textAnchor="middle">
                  {isSuccess ? "✓ APROVADO" : "✕ ERRO"}
                </text>
              )}
            </svg>

            {showFeedback && (
              <div className={`p-4 rounded-xl border space-y-2 ${isSuccess ? "bg-emerald-950/40 border-emerald-500/50" : "bg-red-950/40 border-red-500/50"}`}>
                {isSuccess ? (
                  <div className="flex items-start gap-2.5 text-emerald-200 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Simulação Correta! Excelente trabalho!</p>
                      <p className="text-xs mt-1 text-emerald-100/90">
                        Você coordenou corretamente cabo ({config.wireSection} mm²), disjuntor ({config.breaker} A) e proteções exigidas pela NBR 5410 para este cenário.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-red-300 flex items-center gap-2">
                      <XCircle className="w-4 h-4" /> Problemas encontrados na sua montagem ({errors.length}):
                    </p>
                    <ul className="list-disc pl-5 text-xs sm:text-sm text-red-100 space-y-1">
                      {errors.map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <SafetyBanner variant="educational" title="Ambiente Educativo de Simulação">
            Este simulador tem finalidade estritamente didática para treinar conceitos da ABNT NBR 5410. Uma simulação aprovada aqui não substitui projeto executivo nem validação presencial em obra.
          </SafetyBanner>
        </div>
      </div>
    </div>
  );
};
