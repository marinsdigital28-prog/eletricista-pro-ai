import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Zap,
  X,
  Send,
  Mic,
  MicOff,
  Camera,
  Volume2,
  VolumeX,
  HelpCircle,
  Loader2,
  Trash2,
  Sparkles,
} from "lucide-react";
import type { ModuleRoute } from "../types";

interface AiCopilotWidgetProps {
  currentView: ModuleRoute;
}

interface CopilotMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  imagePreview?: string;
  mode?: "cloud" | "local";
  provider?: string;
  createdAt: string;
}

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function getSpeechCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

async function compressImageForAi(file: File, maxDim = 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Falha ao ler imagem"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagem inválida"));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const VIEW_LABELS: Record<ModuleRoute, string> = {
  home: "Início",
  "field-visit": "Modo Visita ao Cliente",
  "borne-sim": "Simulador Borne a Borne",
  videos: "Curso em Vídeo Autoral",
  "house-game": "Jogo: Casa Toda",
  "fault-game": "Jogo: Caça-Defeitos",
  school: "Escola de Elétrica",
  panel: "Montar Quadro (QDC)",
  calculators: "Calculadoras NBR 5410",
  diagnostic: "Diagnóstico Elétrico",
  simulator: "Simulador de Bancada",
  quotes: "Orçamentos",
  materials: "Materiais",
  tools: "Ferramentas & Multímetro",
  floorplan: "Plantas Elétricas",
  norms: "Normas & NR-10",
  professor: "Professor IA",
  services: "Meus Serviços",
};

const QUICK_CHIPS: Partial<Record<ModuleRoute, string[]>> = {
  "field-visit": [
    "O que medir primeiro em tomada sem energia?",
    "N-T deu 9V no quarto, o que significa?",
    "O que falar para o cliente quando o IDR não desarma?",
  ],
  "borne-sim": [
    "Qual a posição certa de Fase, Neutro e Terra na tomada NBR 14136?",
    "Como separar o Neutro antes e depois do IDR?",
    "Por que o interruptor nunca deve cortar o Neutro?",
  ],
  panel: [
    "Qual a ordem de ligação: Geral, DPS, IDR e Disjuntores?",
    "Quando usar IDR bipolar ou tetrapolar?",
    "Qual cabo usar na alimentação principal do QDC?",
  ],
  calculators: [
    "Chuveiro 5500W em 127V vs 220V: qual cabo e disjuntor?",
    "Como funciona o fator de agrupamento na NBR 5410?",
    "Qual a queda de tensão máxima permitida?",
  ],
  diagnostic: [
    "Chuveiro desarma o IDR só quando abre a água, por quê?",
    "Lâmpada LED pisca mesmo apagada, como resolver?",
    "Disjuntor geral caindo à noite, o que medir?",
  ],
};

const DEFAULT_CHIPS = [
  "Como medir F-N, F-T e N-T com segurança?",
  "Chuveiro desarmando disjuntor: passo a passo",
  "Cores oficiais de cabos pela NBR 5410",
];

function generateLocalExpertReply(question: string, hasImage: boolean, contextView: ModuleRoute): string {
  const q = question.toLowerCase();

  if (hasImage) {
    return [
      "📸 **Checklist de Inspeção Visual da Foto (Modo Especialista Local — NBR 5410 / NR-10):**",
      "",
      "⚠️ **Segurança NR-10:** Antes de tocar em qualquer borne visto na foto, desenergize o disjuntor geral/parcial, bloqueie e confirme ausência de tensão com multímetro em **V~ AC**.",
      "",
      "🔍 **O que conferir imediatamente no local:**",
      "1. **Aquecimento / Carbonização:** procure isolação ressecada, plástico amarelado ou cobre escurecido nos bornes.",
      "2. **Cores NBR 5410:** Azul-claro exclusivo para Neutro, Verde/Verde-Amarelo exclusivo para Terra (PE) e Vermelho/Preto/Marrom para Fase.",
      "3. **Proteções no QDC:** confirme presença de Disjuntor Geral, DPS Classe II e IDR 30mA (com Neutro pós-IDR separado do barramento de entrada).",
      "4. **Emendas e Terminais:** cabos flexíveis em disjuntores pedem terminal ilhós; emendas de chuveiro/tomadas devem usar conector Wago/porcelana compatível.",
      "",
      "💡 *Dica:* Se quiser análise visual automática por IA na nuvem desta foto, clique no ícone **?** no topo deste chat para ver como ativar sua chave gratuita do Gemini no Supabase.",
    ].join("\n");
  }

  if (q.includes("idr") || q.includes(" dr ") || (q.includes("desarma") && q.includes("água"))) {
    return [
      "⚡ **Diagnóstico de IDR / DR (NBR 5410 item 5.1.3.2.2):**",
      "",
      "⚠️ **NR-10:** Teste primeiro apertando o botão mecânico **T** do IDR. Se NÃO desarmar, o IDR está inoperante e precisa ser substituído imediatamente.",
      "",
      "🔎 **Causas mais comuns de desarme do IDR:**",
      "1. **Neutro misturado:** Neutro de circuito protegido pelo IDR encostando no barramento de Neutro antes do IDR ou no Terra (PE).",
      "2. **Fuga na resistência do chuveiro:** se desarma só ao abrir a água, a resistência blindada/comum pode estar vazando corrente para a água/terra.",
      "3. **Umidade em caixa externa ou tomada:** medir tensão N-T (acima de 5V indica fuga/neutro deficiente).",
      "",
      "🗣️ **Como falar ao cliente:** *'O IDR é o dispositivo que salva vidas contra choque. Ele está desarmando porque detectou uma fuga de energia real — vou isolar circuito por circuito para encontrar o ponto exato sem retirar sua proteção.'*",
    ].join("\n");
  }

  if (q.includes("chuveiro") || q.includes("5500") || q.includes("7500")) {
    return [
      "🚿 **Dimensionamento e Diagnóstico de Chuveiro (NBR 5410):**",
      "",
      "📐 **Referência rápida:**",
      "• **5500W em 127V:** I = 43,3A → cabo **10 mm²** + disjuntor **50A** (circuito dedicado).",
      "• **5500W em 220V:** I = 25,0A → cabo **4 mm²** (ou 6 mm² p/ distância longa) + disjuntor **32A Bipolar**.",
      "• **7500W em 220V:** I = 34,1A → cabo **6 mm²** + disjuntor **40A Bipolar**.",
      "",
      "🔧 **O que medir no local:**",
      "1. Com multímetro em **V~ AC**, meça F1–N/F2 no conector 41A (faixa saudável: 110–135V ou 198–235V).",
      "2. Meça **F–Terra** (deve marcar próximo da tensão nominal; se der 0V, o chuveiro está sem aterramento efetivo!).",
      "3. Com alicate amperímetro em **A~**, abrace apenas UM condutor de fase com o chuveiro no modo quente e compare com o disjuntor.",
      "",
      "⚠️ **NR-10:** Nunca use fita isolante solta em emenda de chuveiro — use conector de porcelana ou Wago 41A.",
    ].join("\n");
  }

  if (q.includes("tomada") || q.includes("14136") || q.includes("sem energia") || q.includes("n-t") || q.includes("neutro")) {
    return [
      "🔌 **Medição e Padrão de Tomada NBR 14136:**",
      "",
      "📍 **Posição correta (olhando de frente, terra no meio superior):**",
      "• **Esquerda:** Neutro (Azul-claro)",
      "• **Centro:** Terra PE (Verde / Verde-Amarelo)",
      "• **Direita:** Fase (Vermelho / Preto / Marrom)",
      "",
      "🧪 **Sequência com Multímetro em V~ AC (Ponta Preta no COM, Vermelha no VΩmA):**",
      "1. **Fase–Neutro:** 0V = disjuntor desligado, cabo rompido ou borne solto na tomada anterior.",
      "2. **Fase–Terra:** deve aproximar de 127V (em rede 127V). Se der 0V com F-N normal, falta aterramento.",
      "3. **Neutro–Terra:** ideal abaixo de **2V** (acima de **5V** indica fuga de corrente, neutro sobrecarregado ou mau contato no barramento de neutro do QDC).",
      "",
      "⚠️ **NR-10:** Só abra a caixa 4x2 após desligar o disjuntor do circuito e confirmar 0V.",
    ].join("\n");
  }

  if (q.includes("pisca") || q.includes("led") || q.includes("interruptor") || q.includes("lâmpada") || q.includes("lampada")) {
    return [
      "💡 **Lâmpada LED Piscando Apagada / Interruptor:**",
      "",
      "🔍 **Causa nº 1 (90% dos casos):** O interruptor está cortando o **Neutro** em vez da **Fase**! A Fase fica direta no bocal, gerando corrente capacitiva que carrega o driver do LED e faz piscar.",
      "",
      "🔧 **Como confirmar e corrigir (NR-10):**",
      "1. Com o interruptor desligado, meça em **V~ AC** entre o fundo do bocal e o terra/neutro. Se houver tensão, a Fase está direta no bocal.",
      "2. **Desenergize o circuito no QDC** e corrija: **Fase** entra no borne central (**C**) do interruptor → **Retorno** sai para o contato do **fundo** do bocal → **Neutro** vai direto para a **rosca lateral**.",
      "3. Isso também elimina o risco de choque ao trocar a lâmpada.",
    ].join("\n");
  }

  if (q.includes("qdc") || q.includes("quadro") || q.includes("dps") || q.includes("ordem")) {
    return [
      "⚡ **Ordem Correta de Montagem do QDC (NBR 5410):**",
      "",
      "1. **Disjuntor Geral** (protege o ramal de entrada e permite desligamento total).",
      "2. **DPS Classe II** (derivado após o Geral, antes do IDR, ligado ao barramento de Terra PE com cabo curto e sem voltas).",
      "3. **IDR 30mA** (recebe Fase(s) e Neutro pós-Geral; a saída de Neutro do IDR vai para um **barramento de Neutro exclusivo pós-IDR**).",
      "4. **Disjuntores Parciais** (alimentados via barramento pente a partir da saída do IDR: 10A iluminação 1,5mm², 16/20A TUGs 2,5mm², 32/40A TUEs 4–6mm²).",
      "",
      "⚠️ **NR-10:** Faça o teste de puxão em cada borne, aperte com chave isolada 1000V e teste o botão **T** do IDR ao energizar.",
    ].join("\n");
  }

  return [
    `⚡ **Copiloto Técnico (${VIEW_LABELS[contextView]}):**`,
    "",
    "⚠️ **Regra de Ouro NR-10:** Antes de qualquer intervenção física, desenergize o circuito, bloqueie o disjuntor e confirme ausência de tensão com instrumento adequado.",
    "",
    "📋 **Roteiro prático para sua dúvida:**",
    "1. **Identifique a rede:** confirme se o ponto é 127V (F+N) ou 220V (2F ou F+N) e qual a bitola do cabo / corrente do disjuntor.",
    "2. **Meça em V~ AC:** confira **F–N** (110–135V ou 198–235V), **F–T** (aterramento ativo) e **N–T** (máx. 5V).",
    "3. **Aja na causa raiz:** se houver aquecimento, cheiro de queimado ou IDR inoperante, mantenha o circuito desligado até o reparo definitivo conforme **ABNT NBR 5410**.",
    "",
    "Você pode também me perguntar sobre **chuveiro**, **tomada NBR 14136**, **IDR/DPS**, **lâmpada piscando**, **QDC** ou enviar uma **foto** pelo botão da câmera 📷!",
  ].join("\n");
}

export const AiCopilotWidget: React.FC<AiCopilotWidgetProps> = ({ currentView }) => {
  const [open, setOpen] = useState(false);
  const [showKeyHelp, setShowKeyHelp] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<"unknown" | "cloud" | "local">("unknown");
  const [providerLabel, setProviderLabel] = useState<string>("local");
  const [readAloud, setReadAloud] = useState(false);
  const [input, setInput] = useState("");
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Olá! Sou o seu **Copiloto Elétrico IA** ⚡\nPode falar por voz 🎤, enviar uma foto do quadro/tomada 📷 ou digitar qualquer dúvida de campo (NBR 5410 e NR-10). Estou acompanhando sua tela atual para te ajudar na hora!",
      mode: "local",
      createdAt: new Date().toISOString(),
    },
  ]);

  const chips = useMemo(
    () => QUICK_CHIPS[currentView] || DEFAULT_CHIPS,
    [currentView]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (raw: string) => {
    if (!readAloud || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const clean = raw.replace(/[*#_]/g, "");
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = "pt-BR";
    utter.rate = 1.05;
    window.speechSynthesis.speak(utter);
  };

  const toggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const Ctor = getSpeechCtor();
    if (!Ctor) return;
    try {
      const rec = new Ctor();
      rec.lang = "pt-BR";
      rec.continuous = false;
      rec.interimResults = false;
      rec.onresult = (ev) => {
        const transcript = ev.results[0]?.[0]?.transcript || "";
        if (transcript.trim()) {
          setInput((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
        }
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  };

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageForAi(file, 1024);
      setPendingImage(dataUrl);
    } catch {
      // ignore invalid file
    }
    e.target.value = "";
  };

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text && !pendingImage) return;
    if (loading) return;

    const imageToSend = pendingImage;
    const userMsg: CopilotMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: text || "Analise esta foto técnica elétrica.",
      imagePreview: imageToSend || undefined,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setPendingImage(null);
    setLoading(true);

    const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || "https://iwplctasdolshniilawn.supabase.co";
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

    let replyText: string | null = null;
    let replyMode: "cloud" | "local" = "local";
    let provider = "local";

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (supabaseAnonKey) {
        headers.Authorization = `Bearer ${supabaseAnonKey}`;
        headers.apikey = supabaseAnonKey;
      }

      const res = await fetch(`${supabaseUrl.replace(/\/$/, "")}/functions/v1/eletricista-ai`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: userMsg.text,
          contextView: VIEW_LABELS[currentView],
          imageBase64: imageToSend || undefined,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          mode?: string;
          provider?: string;
          reply?: string | null;
        };
        if (data.mode === "cloud" && data.reply) {
          replyText = data.reply;
          replyMode = "cloud";
          provider = data.provider || "cloud";
          setCloudStatus("cloud");
          setProviderLabel(provider);
        } else {
          setCloudStatus("local");
          setProviderLabel("local");
        }
      } else {
        setCloudStatus("local");
      }
    } catch {
      setCloudStatus("local");
    }

    if (!replyText) {
      replyText = generateLocalExpertReply(userMsg.text, Boolean(imageToSend), currentView);
      replyMode = "local";
    }

    const assistantMsg: CopilotMessage = {
      id: `a-${Date.now()}`,
      role: "assistant",
      text: replyText,
      mode: replyMode,
      provider,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, assistantMsg]);
    setLoading(false);
    speakText(replyText);
  };

  return (
    <>
      {/* Floating Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-yellow-400 text-black font-black text-xs shadow-xl shadow-yellow-400/25 hover:bg-yellow-300 active:scale-95 transition cursor-pointer no-print"
          aria-label="Abrir Copiloto IA"
        >
          <Zap className="w-4 h-4 fill-black" />
          <span>IA</span>
        </button>
      )}

      {/* Backdrop */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs no-print"
        />
      )}

      {/* Slide-over Drawer */}
      {open && (
        <aside className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] bg-[#0F1218] border-l border-zinc-800 flex flex-col shadow-2xl no-print">
          {/* Drawer Header */}
          <div className="p-4 border-b border-zinc-800 flex items-center justify-between gap-2 bg-[#14181F]">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-yellow-400 text-black flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-black text-white leading-none truncate">Copiloto IA em Campo</p>
                  <p className="text-[10px] text-zinc-400 mt-1 truncate">
                    Tela: <span className="text-yellow-300 font-semibold">{VIEW_LABELS[currentView]}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => {
                  const next = !readAloud;
                  setReadAloud(next);
                  if (!next && "speechSynthesis" in window) window.speechSynthesis.cancel();
                }}
                className={`p-2 rounded-xl border text-xs cursor-pointer ${
                  readAloud
                    ? "bg-yellow-400/20 border-yellow-400 text-yellow-300"
                    : "bg-[#0B0D10] border-zinc-800 text-zinc-400"
                }`}
                title={readAloud ? "Desativar leitura em voz alta" : "Ler respostas em voz alta (pt-BR)"}
              >
                {readAloud ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setShowKeyHelp((v) => !v)}
                className="p-2 rounded-xl bg-[#0B0D10] border border-zinc-800 text-zinc-400 hover:text-yellow-300 cursor-pointer"
                title="Como ativar IA Multimodal na nuvem"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-xl bg-[#0B0D10] border border-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
                aria-label="Fechar Copiloto IA"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Honest Status Banner */}
          <div className="px-4 py-2 border-b border-zinc-800/80 bg-[#0B0D10] flex items-center justify-between text-[11px]">
            {cloudStatus === "cloud" ? (
              <span className="font-bold text-emerald-300">
                🟢 IA Multimodal Ativa ({providerLabel.toUpperCase()})
              </span>
            ) : (
              <span className="font-bold text-amber-300">
                🟡 Modo Especialista Local (NBR 5410 / NR-10)
              </span>
            )}
            <button
              onClick={() => setMessages((m) => m.slice(0, 1))}
              className="text-zinc-500 hover:text-zinc-300 text-[10px] font-semibold cursor-pointer"
            >
              Limpar chat
            </button>
          </div>

          {/* Cloud API Key Help Popover */}
          {showKeyHelp && (
            <div className="mx-4 mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-100 space-y-1">
              <p className="font-bold text-amber-300">Como ativar IA Multimodal com Visão de Fotos na Nuvem:</p>
              <p>
                A Edge Function <code className="text-yellow-300">eletricista-ai</code> já está publicada no seu Supabase (<code className="text-yellow-300">iwplctasdolshniilawn</code>).
                Para ativar análise visual completa de fotos, basta adicionar um dos secrets em <strong>Supabase → Edge Functions → Secrets</strong>:
              </p>
              <p className="font-mono text-[10px] text-yellow-200">
                GEMINI_API_KEY (gratuito no Google AI Studio) • XAI_API_KEY • OPENAI_API_KEY
              </p>
              <p className="text-zinc-300">
                Enquanto não houver chave, o Copiloto funciona 100% no Modo Especialista Local sem erros e até offline.
              </p>
            </div>
          )}

          {/* Quick Prompt Chips */}
          <div className="px-4 py-2.5 border-b border-zinc-800/60 flex gap-1.5 overflow-x-auto">
            {chips.map((chip) => (
              <button
                key={chip}
                onClick={() => void sendMessage(chip)}
                className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#14181F] border border-zinc-800 hover:border-yellow-400/50 text-[11px] text-zinc-300 hover:text-yellow-200 transition cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-yellow-400 text-black font-semibold"
                      : "bg-[#14181F] border border-zinc-800 text-zinc-100"
                  }`}
                >
                  {m.imagePreview && (
                    <img
                      src={m.imagePreview}
                      alt="Foto enviada"
                      className="w-full max-h-44 object-cover rounded-xl mb-2 border border-black/20"
                    />
                  )}
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-yellow-300 px-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Analisando conforme NBR 5410 / NR-10...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Pending Image Preview */}
          {pendingImage && (
            <div className="px-4 py-2 border-t border-zinc-800 bg-[#14181F] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <img src={pendingImage} alt="Prévia" className="w-12 h-12 rounded-lg object-cover border border-zinc-700" />
                <span className="text-[11px] text-zinc-300 font-semibold">Foto pronta para envio (JPEG comprimido)</span>
              </div>
              <button
                onClick={() => setPendingImage(null)}
                className="p-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Input Bar */}
          <div className="p-3 border-t border-zinc-800 bg-[#14181F] flex items-center gap-2">
            <label
              className="p-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-zinc-300 hover:border-yellow-400 hover:text-yellow-300 cursor-pointer shrink-0"
              title="Enviar foto do quadro/tomada"
            >
              <Camera className="w-4 h-4" />
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoPick}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={toggleVoice}
              className={`p-2.5 rounded-xl border shrink-0 cursor-pointer ${
                isListening
                  ? "bg-red-500 border-red-400 text-white animate-pulse"
                  : "bg-[#0B0D10] border-zinc-800 text-zinc-300 hover:border-yellow-400"
              }`}
              title="Falar pergunta em português"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              placeholder="Pergunte algo ou envie foto..."
              className="flex-1 px-3 py-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-xs text-white focus:border-yellow-400 outline-none"
            />

            <button
              type="button"
              onClick={() => void sendMessage()}
              disabled={loading || (!input.trim() && !pendingImage)}
              className="p-2.5 rounded-xl bg-yellow-400 text-black font-black disabled:opacity-40 hover:bg-yellow-300 cursor-pointer shrink-0"
              aria-label="Enviar mensagem"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </aside>
      )}
    </>
  );
};
