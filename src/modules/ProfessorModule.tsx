import React, { useState } from "react";
import { Bot, Send, Camera, ShieldAlert } from "lucide-react";
import { matchProfessorAnswer, type ProfessorAnswer } from "../data/professorData";
import { TechnicalLessonDiagram } from "../components/TechnicalDiagrams";
import { SafetyBanner } from "../components/SafetyBanner";

const QUICK_QUESTIONS = [
  "Por que existe fio neutro e terra?",
  "Qual a diferença entre DR e DPS?",
  "Por que meu disjuntor desarma?",
  "Como funciona um circuito paralelo?",
  "Como montar um quadro QDC organizado?",
  "Como calcular a corrente e o fio certo?",
];

interface ChatTurn {
  id: string;
  question: string;
  answer: ProfessorAnswer;
}

export const ProfessorModule: React.FC = () => {
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: "welcome",
      question: "Qual a diferença entre Disjuntor, DR (IDR) e DPS?",
      answer: matchProfessorAnswer("Qual a diferença entre DR e DPS?"),
    },
  ]);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const ask = (q: string) => {
    const text = q.trim();
    if (!text) return;
    setTurns((prev) => [{ id: crypto.randomUUID(), question: text, answer: matchProfessorAnswer(text) }, ...prev]);
    setInput("");
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
          <Bot className="w-4 h-4" /> Tutor Didático em 7 Blocos
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Professor IA de Elétrica</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Pergunte qualquer dúvida técnica e receba explicação simples, explicação técnica, desenho ilustrativo, exemplo real, erros comuns e segurança.
        </p>
      </div>

      {/* Input Bar */}
      <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ask(input)}
            placeholder="Digite sua dúvida (ex.: Por que existe fio neutro? Como funciona o DR?)"
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0B0D10] border border-zinc-700 text-sm text-white focus:border-yellow-400 outline-none"
          />
          <button
            onClick={() => ask(input)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-sm cursor-pointer"
          >
            <Send className="w-4 h-4" /> Perguntar
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => ask(q)}
              className="px-2.5 py-1 rounded-lg bg-[#0B0D10] hover:bg-[#1C222D] border border-zinc-800 text-xs text-zinc-300 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Photo Visual Inspection Box */}
      <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-sky-400 flex items-center gap-2">
            <Camera className="w-4 h-4" /> Análise Visual Guiada de Foto (Quadro, Tomada ou Componente)
          </h2>
          <label className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white cursor-pointer">
            Enviar Foto
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
          </label>
        </div>

        {photoPreview && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <img src={photoPreview} alt="Foto enviada para inspeção" className="md:col-span-5 rounded-xl border border-zinc-700 max-h-60 object-contain bg-black" />
            <div className="md:col-span-7 space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/50 text-red-200 flex gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span>
                  <strong>Limite de Segurança Obrigatório:</strong> Uma fotografia NUNCA é suficiente para aprovar ou declarar que uma instalação elétrica está segura (não mostra bitola interna, aperto de bornes, continuidade do terra nem corrente real).
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 space-y-1 text-zinc-300">
                <p className="font-bold text-yellow-400">Checklist Visual do que observar na sua foto:</p>
                <p>1. Há sinais de escurecimento, plástico derretido ou cobre exposto?</p>
                <p>2. Os cabos respeitam cores NBR 5410 (Azul-claro = Neutro, Verde = Terra)?</p>
                <p>3. Existem Disjuntor Geral, DR (30 mA) e DPS instalados no quadro?</p>
                <p>4. Os circuitos estão identificados com etiquetas e há espaço reserva no trilho DIN?</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Structured 7-Block Answers */}
      <div className="space-y-5">
        {turns.map((turn) => (
          <div key={turn.id} className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-4">
            <div className="border-b border-zinc-800 pb-3">
              <span className="text-[11px] font-bold uppercase text-zinc-500">Sua pergunta:</span>
              <p className="text-base font-extrabold text-yellow-400 mt-0.5">{turn.question}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-xs font-bold text-yellow-400 uppercase mb-1">1. Explicação Simples</p>
                <p className="text-zinc-200 leading-relaxed">{turn.answer.simpleExplanation}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-xs font-bold text-sky-400 uppercase mb-1">2. Explicação Técnica</p>
                <p className="text-zinc-300 leading-relaxed">{turn.answer.technicalExplanation}</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-bold text-yellow-400 uppercase">3. Desenho Ilustrativo</p>
              <TechnicalLessonDiagram type={turn.answer.diagramType} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-xs font-bold text-emerald-400 uppercase mb-1">4. Exemplo Real</p>
                <p className="text-zinc-300">{turn.answer.realExample}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-xs font-bold text-purple-400 uppercase mb-1">5. Aplicação Prática</p>
                <p className="text-zinc-300">{turn.answer.practicalApplication}</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 text-xs">
              <p className="font-bold text-red-400 uppercase mb-1">6. Erros Comuns</p>
              <ul className="list-disc pl-4 text-zinc-300 space-y-0.5">
                {turn.answer.commonErrors.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>

            <SafetyBanner variant="warning" title="7. Cuidados de Segurança">
              {turn.answer.safetyNotes.join(" • ")}
            </SafetyBanner>
          </div>
        ))}
      </div>
    </div>
  );
};
