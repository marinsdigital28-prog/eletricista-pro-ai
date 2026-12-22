import React, { useState } from "react";
import { BookMarked, CheckSquare, Square, ShieldCheck } from "lucide-react";
import { NORMS_LIBRARY, NR10_DESENERGIZACAO_CHECKLIST } from "../data/normsData";
import { SafetyBanner } from "../components/SafetyBanner";

export const NormsModule: React.FC = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  const doneCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
          <BookMarked className="w-4 h-4" /> Biblioteca Normativa Oficial
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Consultor de Normas & Segurança</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Referências organizadas da ABNT NBR 5410, NR-10, NBR 14136 e NBR 5419 com checklist interativo de desenergização segura.
        </p>
      </div>

      {/* NR-10 Interactive Safety Checklist */}
      <div className="rounded-2xl bg-[#14181F] border border-yellow-400/40 p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-yellow-400 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" /> Checklist Obrigatório de Desenergização (NR-10 item 10.5)
          </h2>
          <span className="text-xs font-mono font-bold text-emerald-400">
            {doneCount}/{NR10_DESENERGIZACAO_CHECKLIST.length} verificados
          </span>
        </div>
        <div className="space-y-2">
          {NR10_DESENERGIZACAO_CHECKLIST.map((item) => {
            const isDone = Boolean(checked[item.id]);
            return (
              <button
                key={item.id}
                onClick={() => toggle(item.id)}
                className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${
                  isDone ? "bg-emerald-950/40 border-emerald-500/40" : "bg-[#0B0D10] border-zinc-800 hover:border-zinc-700"
                }`}
              >
                {isDone ? (
                  <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className={`text-xs sm:text-sm font-bold ${isDone ? "text-emerald-300 line-through" : "text-white"}`}>{item.step}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Reference Tables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2">
          <h3 className="text-xs font-bold text-yellow-400 uppercase">Tabela Rápida — Cores NBR 5410 (Item 6.1.5.3)</h3>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between p-2 rounded-lg bg-[#0B0D10]"><span className="text-sky-400 font-bold">Azul-claro</span><span className="text-zinc-300">Exclusivo para Neutro (N)</span></div>
            <div className="flex justify-between p-2 rounded-lg bg-[#0B0D10]"><span className="text-emerald-400 font-bold">Verde / Verde-Amarelo</span><span className="text-zinc-300">Exclusivo para Terra (PE)</span></div>
            <div className="flex justify-between p-2 rounded-lg bg-[#0B0D10]"><span className="text-red-400 font-bold">Vermelho / Preto / Branco</span><span className="text-zinc-300">Condutores Fase (L1, L2, L3)</span></div>
          </div>
        </div>
        <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2">
          <h3 className="text-xs font-bold text-yellow-400 uppercase">Tabela Rápida — Seções Mínimas Cobre (Tabela 47)</h3>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between p-2 rounded-lg bg-[#0B0D10]"><span className="text-white font-semibold">Circuitos de Iluminação</span><span className="font-mono text-yellow-400 font-bold">1,5 mm²</span></div>
            <div className="flex justify-between p-2 rounded-lg bg-[#0B0D10]"><span className="text-white font-semibold">Circuitos de Força / Tomadas</span><span className="font-mono text-yellow-400 font-bold">2,5 mm²</span></div>
            <div className="flex justify-between p-2 rounded-lg bg-[#0B0D10]"><span className="text-white font-semibold">Sinalização e Controle</span><span className="font-mono text-yellow-400 font-bold">0,5 mm²</span></div>
          </div>
        </div>
      </div>

      {/* Standards Library */}
      <div className="space-y-4">
        {NORMS_LIBRARY.map((norm) => (
          <div key={norm.id} className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-mono font-bold text-yellow-400">{norm.code}</span>
                <h3 className="text-lg font-bold text-white">{norm.title}</h3>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-lg bg-[#0B0D10] border border-zinc-800 text-zinc-400">
                Edição: {norm.edition}
              </span>
            </div>
            <p className="text-sm text-zinc-300">{norm.summary}</p>
            <ul className="list-disc pl-5 text-xs sm:text-sm text-zinc-300 space-y-1">
              {norm.keyRules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
            <div className="pt-2 border-t border-zinc-800 text-[11px] text-zinc-500 space-y-0.5">
              <p><strong>Seção:</strong> {norm.section} • <strong>Fonte:</strong> {norm.source}</p>
              <p><strong>Limitações:</strong> {norm.limitations}</p>
            </div>
          </div>
        ))}
      </div>

      <SafetyBanner variant="educational" title="Transparência Normativa">
        Não reproduzimos textos integrais protegidos por direitos autorais da ABNT e não inventamos artigos. Sempre consulte a edição oficial vigente e as normas da concessionária local.
      </SafetyBanner>
    </div>
  );
};
