import React, { useState } from "react";
import { Stethoscope, ShieldAlert, CheckCircle2, Wrench, RotateCcw, Save, Clock } from "lucide-react";
import { DIAGNOSTIC_SYMPTOMS, type DiagnosticSymptom } from "../data/diagnosticData";
import { loadSavedDiagnostics, saveDiagnosticEntry } from "../lib/storage";
import { SafetyBanner } from "../components/SafetyBanner";

export const DiagnosticModule: React.FC = () => {
  const [selected, setSelected] = useState<DiagnosticSymptom | null>(null);
  const [customText, setCustomText] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [measuredVoltage, setMeasuredVoltage] = useState("");
  const [measuredCurrent, setMeasuredCurrent] = useState("");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [history, setHistory] = useState(loadSavedDiagnostics());
  const [savedFlag, setSavedFlag] = useState(false);

  const handleCustomAnalyze = () => {
    const q = customText.toLowerCase();
    if (!q.trim()) return;
    let found = DIAGNOSTIC_SYMPTOMS[1]; // default disjuntor
    if (q.includes("queimad") || q.includes("quente") || q.includes("esquent") || q.includes("fuma")) {
      found = DIAGNOSTIC_SYMPTOMS[0];
    } else if (q.includes("dr") || q.includes("idr") || q.includes("choque")) {
      found = DIAGNOSTIC_SYMPTOMS[2];
    } else if (q.includes("pisc") || q.includes("bomba") || q.includes("frac")) {
      found = DIAGNOSTIC_SYMPTOMS[3];
    } else if (q.includes("chuveir") || q.includes("esquenta") || q.includes("fria")) {
      found = DIAGNOSTIC_SYMPTOMS[4];
    } else if (q.includes("tomada")) {
      found = DIAGNOSTIC_SYMPTOMS[5];
    }
    setSelected(found);
    setAnswers({});
    setStep(2);
  };

  const handleSave = () => {
    if (!selected) return;
    const next = saveDiagnosticEntry({
      id: crypto.randomUUID(),
      symptom: selected.label,
      severity: selected.severity,
      topCause: selected.probableCauses[0]?.title ?? "Em investigação",
      createdAt: new Date().toLocaleDateString("pt-BR"),
    });
    setHistory(next);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
            <Stethoscope className="w-4 h-4" /> Diagnóstico Guiado • Segurança NR-10
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Assistente de Diagnóstico Elétrico
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Investigação progressiva em 4 etapas: relato do sintoma, triagem segura, hipóteses prováveis e resolução técnica.
          </p>
        </div>
        {selected && (
          <button
            onClick={() => {
              setSelected(null);
              setAnswers({});
              setStep(1);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer self-start"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Nova Investigação
          </button>
        )}
      </div>

      <SafetyBanner variant="critical" title="Regra Absoluta de Segurança (NR-10)">
        Este assistente nunca orienta iniciantes a abrir quadros energizados ou tocar em condutores expostos. Medições em circuitos sob tensão são restritas a profissional qualificado e autorizado. Em caso de cheiro de queimado, fumaça ou faísca, desligue o disjuntor imediatamente!
      </SafetyBanner>

      {step === 1 && (
        <div className="space-y-5">
          {/* Free text description */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <h2 className="text-sm font-bold text-yellow-400 uppercase">Etapa 1 — Descreva o problema com suas palavras</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCustomAnalyze()}
                placeholder="Ex.: O disjuntor desarma quando ligo o micro-ondas e a air fryer juntos..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0B0D10] border border-zinc-700 text-sm text-white focus:border-yellow-400 outline-none"
              />
              <button
                onClick={handleCustomAnalyze}
                className="px-5 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-sm transition cursor-pointer"
              >
                Iniciar Investigação
              </button>
            </div>
          </div>

          {/* Quick symptom cards */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-zinc-400 uppercase">Ou selecione um sintoma frequente:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {DIAGNOSTIC_SYMPTOMS.map((sym) => (
                <button
                  key={sym.id}
                  onClick={() => {
                    setSelected(sym);
                    setAnswers({});
                    setStep(2);
                  }}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer space-y-1.5 ${
                    sym.severity === "critico"
                      ? "bg-red-950/30 border-red-500/40 hover:border-red-400"
                      : "bg-[#14181F] border-zinc-800 hover:border-yellow-400/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">{sym.label}</span>
                    {sym.severity === "critico" && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-300">RISCO</span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400">{sym.shortDesc}</p>
                </button>
              ))}
            </div>
          </div>

          {history.length > 0 && (
            <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2">
              <h3 className="text-xs font-bold text-zinc-400 uppercase flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Histórico de Diagnósticos Salvos
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {history.slice(0, 4).map((h) => (
                  <div key={h.id} className="p-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-xs">
                    <p className="font-semibold text-white">{h.symptom}</p>
                    <p className="text-zinc-400 truncate">Hipótese: {h.topCause}</p>
                    <span className="text-[10px] text-zinc-500">{h.createdAt}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {selected && step === 2 && (
        <div className="space-y-5 max-w-3xl">
          <div className={`p-4 rounded-2xl border ${selected.severity === "critico" ? "bg-red-950/50 border-red-500/60" : "bg-amber-950/40 border-yellow-500/40"}`}>
            <p className="text-xs font-bold uppercase text-yellow-300 flex items-center gap-1.5 mb-1">
              <ShieldAlert className="w-4 h-4" /> Ação Imediata de Segurança
            </p>
            <p className="text-sm text-white font-medium">{selected.immediateAction}</p>
          </div>

          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-4">
            <h2 className="text-base font-bold text-yellow-400">
              Etapa 2 — Perguntas de Investigação ({selected.label})
            </h2>
            {selected.followUpQuestions.map((q) => (
              <div key={q.id} className="space-y-2">
                <p className="text-sm font-semibold text-white">{q.question}</p>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                        answers[q.id] === opt
                          ? "bg-yellow-400 text-black border-yellow-400 font-bold"
                          : "bg-[#0B0D10] text-zinc-300 border-zinc-800 hover:border-zinc-600"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Optional measurements (pro only) */}
            <div className="pt-3 border-t border-zinc-800 space-y-2">
              <p className="text-xs font-bold text-sky-400 uppercase">
                Etapa 3 (Opcional — apenas se já medido por profissional autorizado)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={measuredVoltage}
                  onChange={(e) => setMeasuredVoltage(e.target.value)}
                  placeholder="Tensão medida (ex: 118 V ou 219 V)"
                  className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white"
                />
                <input
                  value={measuredCurrent}
                  onChange={(e) => setMeasuredCurrent(e.target.value)}
                  placeholder="Corrente medida (ex: 24 A)"
                  className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setStep(3)}
                className="px-5 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-sm transition cursor-pointer"
              >
                Gerar Hipóteses e Plano Seguro →
              </button>
            </div>
          </div>
        </div>
      )}

      {selected && step === 3 && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-white">
              Etapa 4 — Hipóteses Técnicas para: <span className="text-yellow-400">{selected.label}</span>
            </h2>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white border border-zinc-700 cursor-pointer"
            >
              {savedFlag ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4 text-yellow-400" />}
              {savedFlag ? "Diagnóstico Salvo!" : "Salvar no Histórico"}
            </button>
          </div>

          {(measuredVoltage || measuredCurrent) && (
            <div className="p-3 rounded-xl bg-sky-950/40 border border-sky-500/35 text-xs text-sky-200">
              Medições informadas: {measuredVoltage ? `Tensão = ${measuredVoltage}` : ""} {measuredCurrent ? `• Corrente = ${measuredCurrent}` : ""}. Compare sempre com a tensão nominal (tolerância ~±5% a ±10%) e a capacidade do cabo/disjuntor.
            </div>
          )}

          <div className="space-y-4">
            {selected.probableCauses.map((cause, idx) => (
              <div key={idx} className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white">{idx + 1}. {cause.title}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${cause.likelihood === "Alta" ? "bg-yellow-400/20 text-yellow-300" : "bg-zinc-800 text-zinc-300"}`}>
                    Probabilidade: {cause.likelihood}
                  </span>
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">{cause.explanation}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
                    <p className="font-bold text-emerald-300 mb-1">Verificação Segura (Sem Energia)</p>
                    <p className="text-zinc-300">{cause.safeVerification}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30">
                    <p className="font-bold text-amber-300 mb-1">Medição Restrita a Profissional Autorizado (NR-10)</p>
                    <p className="text-zinc-300">{cause.proOnlyMeasurement}</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-yellow-400 uppercase flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" /> Passos de Resolução Técnica
                  </p>
                  <ol className="list-decimal pl-5 text-xs sm:text-sm text-zinc-300 space-y-1">
                    {cause.resolutionSteps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[11px] text-zinc-500 mr-1">Materiais possíveis:</span>
                  {cause.requiredMaterials.map((m) => (
                    <span key={m} className="px-2 py-0.5 rounded-md bg-[#0B0D10] border border-zinc-800 text-[11px] text-zinc-300">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <SafetyBanner variant="warning" title="Aviso de Responsabilidade Técnica">
            {selected.restrictedNotice} Um diagnóstico preliminar não substitui inspeção presencial com instrumentos calibrados.
          </SafetyBanner>
        </div>
      )}
    </div>
  );
};
