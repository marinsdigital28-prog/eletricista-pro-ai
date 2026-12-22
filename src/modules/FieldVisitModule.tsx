import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Mic,
  MicOff,
  Camera,
  Trash2,
  Copy,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  FileText,
  Printer,
  Save,
  Briefcase,
  ChevronRight,
  ChevronLeft,
  Plus,
  Minus,
  Zap,
  ClipboardCheck,
  History,
  MessageSquare,
} from "lucide-react";
import {
  COMPLAINT_LABELS,
  SUPPLY_LABELS,
  analyzeFieldVisit,
  evaluateMeasurementPoint,
  generateClientScript,
  getDefaultCircuitLimitA,
  getDefaultNominalVoltage,
  type ComplaintType,
  type MeasurementPointInput,
  type MeasurementPointKind,
  type PointSeverity,
  type VisitSupplyType,
} from "../lib/fieldAnalysis";
import { loadFieldVisits, saveFieldVisit } from "../lib/storage";
import { SafetyBanner } from "../components/SafetyBanner";
import type {
  FieldVisitPhoto,
  FieldVisitRecord,
  QuoteMaterialItem,
  ServiceOrderRecord,
} from "../types";

interface FieldVisitModuleProps {
  onSendToQuote: (title: string, items: QuoteMaterialItem[]) => void;
  onCreateServiceOrder: (order: ServiceOrderRecord) => void;
}

const ROOMS = [
  "Quarto",
  "Sala",
  "Cozinha",
  "Banheiro",
  "Área de Serviço",
  "Corredor",
  "Área Externa",
] as const;

const PHOTO_TAGS: FieldVisitPhoto["tag"][] = [
  "QDC",
  "Tomada",
  "Chuveiro",
  "Interruptor",
  "Fiação/Caixa",
];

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

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

async function compressImageFile(file: File, maxDim = 800): Promise<string> {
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
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function severityBadge(sev: PointSeverity) {
  switch (sev) {
    case "ok":
      return {
        label: "OK • NORMA",
        cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
      };
    case "atencao":
      return {
        label: "ATENÇÃO",
        cls: "bg-amber-500/15 text-amber-300 border-amber-500/40",
      };
    case "critico":
      return {
        label: "CRÍTICO • NR-10",
        cls: "bg-red-500/15 text-red-300 border-red-500/40",
      };
    default:
      return {
        label: "PENDENTE",
        cls: "bg-zinc-800 text-zinc-400 border-zinc-700",
      };
  }
}

const ProbeDiagramSvg: React.FC<{ kind: MeasurementPointKind; nominalV: 127 | 220 }> = ({
  kind,
  nominalV,
}) => {
  if (kind === "outlet") {
    return (
      <svg viewBox="0 0 320 130" className="w-full h-32 rounded-xl bg-[#0B0D10] border border-zinc-800">
        <rect x="10" y="10" width="300" height="110" rx="10" fill="#10141B" />
        {/* NBR 14136 face */}
        <rect x="92" y="24" width="136" height="82" rx="12" fill="#1B222E" stroke="#3F4B5E" strokeWidth="2" />
        <polygon points="122,42 198,42 212,65 198,88 122,88 108,65" fill="#0D1117" stroke="#526077" strokeWidth="1.5" />
        {/* Neutro (Left) */}
        <circle cx="132" cy="65" r="8" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="2" />
        <text x="132" y="101" textAnchor="middle" fill="#60A5FA" fontSize="9" fontWeight="bold">N (Esq)</text>
        {/* Terra (Center) */}
        <circle cx="160" cy="54" r="8" fill="#15803D" stroke="#4ADE80" strokeWidth="2" />
        <text x="160" y="38" textAnchor="middle" fill="#4ADE80" fontSize="9" fontWeight="bold">⏚ Terra</text>
        {/* Fase (Right) */}
        <circle cx="188" cy="65" r="8" fill="#B91C1C" stroke="#F87171" strokeWidth="2" />
        <text x="188" y="101" textAnchor="middle" fill="#F87171" fontSize="9" fontWeight="bold">F (Dir)</text>

        {/* Black COM probe to N */}
        <line x1="28" y1="78" x2="120" y2="67" stroke="#9CA3AF" strokeWidth="4" strokeLinecap="round" />
        <polygon points="124,66 113,62 114,72" fill="#E5E7EB" />
        <rect x="14" y="68" width="54" height="18" rx="4" fill="#18181B" stroke="#71717A" />
        <text x="41" y="80" textAnchor="middle" fill="#E4E4E7" fontSize="8" fontWeight="bold">PRETA COM</text>

        {/* Red + probe to F */}
        <line x1="292" y1="78" x2="200" y2="67" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
        <polygon points="196,66 207,62 206,72" fill="#FCA5A5" />
        <rect x="248" y="68" width="58" height="18" rx="4" fill="#450A0A" stroke="#EF4444" />
        <text x="277" y="80" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontWeight="bold">VERM. V+</text>

        {/* Scale badge */}
        <rect x="16" y="16" width="66" height="18" rx="5" fill="#422006" stroke="#FACC15" />
        <text x="49" y="28" textAnchor="middle" fill="#FDE047" fontSize="8.5" fontWeight="bold">V~ AC {nominalV}V</text>
        <rect x="234" y="16" width="70" height="18" rx="5" fill="#1E293B" stroke="#38BDF8" />
        <text x="269" y="28" textAnchor="middle" fill="#7DD3FC" fontSize="8" fontWeight="bold">NBR 14136</text>
      </svg>
    );
  }

  if (kind === "qdc") {
    return (
      <svg viewBox="0 0 320 130" className="w-full h-32 rounded-xl bg-[#0B0D10] border border-zinc-800">
        <rect x="10" y="10" width="300" height="110" rx="10" fill="#10141B" />
        {/* QDC DIN rail */}
        <rect x="78" y="24" width="164" height="82" rx="8" fill="#18202C" stroke="#475569" strokeWidth="1.5" />
        {/* Geral */}
        <rect x="88" y="36" width="38" height="54" rx="4" fill="#0F172A" stroke="#94A3B8" />
        <text x="107" y="52" textAnchor="middle" fill="#E2E8F0" fontSize="8" fontWeight="bold">GERAL</text>
        <rect x="97" y="58" width="20" height="12" rx="2" fill="#EAB308" />
        {/* IDR with T button */}
        <rect x="134" y="36" width="48" height="54" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="158" y="50" textAnchor="middle" fill="#7DD3FC" fontSize="8" fontWeight="bold">IDR 30mA</text>
        <circle cx="158" cy="66" r="8" fill="#FACC15" stroke="#000" strokeWidth="1.5" />
        <text x="158" y="69" textAnchor="middle" fill="#000" fontSize="9" fontWeight="bold">T</text>
        <text x="158" y="84" textAnchor="middle" fill="#FDE047" fontSize="7">APERTE T</text>
        {/* Busbars */}
        <rect x="190" y="38" width="44" height="16" rx="3" fill="#1D4ED8" />
        <text x="212" y="49" textAnchor="middle" fill="#fff" fontSize="7.5" fontWeight="bold">BARRA N</text>
        <rect x="190" y="68" width="44" height="16" rx="3" fill="#15803D" />
        <text x="212" y="79" textAnchor="middle" fill="#fff" fontSize="7.5" fontWeight="bold">BARRA PE</text>

        {/* Probes */}
        <line x1="26" y1="88" x2="96" y2="86" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
        <text x="42" y="102" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontWeight="bold">VERM. SAÍDA F</text>
        <line x1="294" y1="54" x2="236" y2="46" stroke="#9CA3AF" strokeWidth="3.5" strokeLinecap="round" />
        <text x="276" y="68" textAnchor="middle" fill="#E4E4E7" fontSize="8" fontWeight="bold">PRETA BARRA N</text>

        <rect x="16" y="16" width="58" height="18" rx="5" fill="#422006" stroke="#FACC15" />
        <text x="45" y="28" textAnchor="middle" fill="#FDE047" fontSize="8" fontWeight="bold">V~ AC + T</text>
        <rect x="248" y="16" width="56" height="18" rx="5" fill="#450A0A" stroke="#EF4444" />
        <text x="276" y="28" textAnchor="middle" fill="#FCA5A5" fontSize="7.5" fontWeight="bold">EPI NR-10</text>
      </svg>
    );
  }

  if (kind === "shower") {
    return (
      <svg viewBox="0 0 320 130" className="w-full h-32 rounded-xl bg-[#0B0D10] border border-zinc-800">
        <rect x="10" y="10" width="300" height="110" rx="10" fill="#10141B" />
        {/* Conector 41A */}
        <rect x="96" y="34" width="128" height="58" rx="8" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
        <text x="160" y="28" textAnchor="middle" fill="#CBD5E1" fontSize="8.5" fontWeight="bold">CONECTOR 41A DO CHUVEIRO</text>
        <circle cx="122" cy="63" r="10" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="2" />
        <text x="122" y="66" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">F1</text>
        <circle cx="160" cy="63" r="10" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="2" />
        <text x="160" y="66" textAnchor="middle" fill="#fff" fontSize="7.5" fontWeight="bold">N/F2</text>
        <circle cx="198" cy="63" r="10" fill="#15803D" stroke="#86EFAC" strokeWidth="2" />
        <text x="198" y="66" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">⏚</text>

        {/* Probes */}
        <line x1="30" y1="86" x2="112" y2="68" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
        <text x="48" y="102" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontWeight="bold">VERM. (F1)</text>
        <line x1="290" y1="86" x2="170" y2="70" stroke="#9CA3AF" strokeWidth="3.5" strokeLinecap="round" />
        <text x="268" y="102" textAnchor="middle" fill="#E4E4E7" fontSize="8" fontWeight="bold">PRETA (N/F2)</text>

        <rect x="16" y="16" width="70" height="18" rx="5" fill="#422006" stroke="#FACC15" />
        <text x="51" y="28" textAnchor="middle" fill="#FDE047" fontSize="8" fontWeight="bold">V~ / A~ Alicate</text>
        <rect x="234" y="16" width="70" height="18" rx="5" fill="#450A0A" stroke="#EF4444" />
        <text x="269" y="28" textAnchor="middle" fill="#FCA5A5" fontSize="7.5" fontWeight="bold">ÁREA ÚMIDA</text>
      </svg>
    );
  }

  if (kind === "ac") {
    return (
      <svg viewBox="0 0 320 130" className="w-full h-32 rounded-xl bg-[#0B0D10] border border-zinc-800">
        <rect x="10" y="10" width="300" height="110" rx="10" fill="#10141B" />
        <rect x="92" y="28" width="136" height="74" rx="10" fill="#18202C" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="160" y="44" textAnchor="middle" fill="#7DD3FC" fontSize="8.5" fontWeight="bold">TUE 20A • AR-CONDICIONADO</text>
        <circle cx="126" cy="70" r="9" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="2" />
        <text x="126" y="92" textAnchor="middle" fill="#FCA5A5" fontSize="8">F1</text>
        <circle cx="160" cy="64" r="9" fill="#15803D" stroke="#86EFAC" strokeWidth="2" />
        <text x="160" y="92" textAnchor="middle" fill="#86EFAC" fontSize="8">⏚ PE</text>
        <circle cx="194" cy="70" r="9" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="2" />
        <text x="194" y="92" textAnchor="middle" fill="#93C5FD" fontSize="8">N / F2</text>

        <line x1="24" y1="74" x2="115" y2="70" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
        <text x="48" y="88" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontWeight="bold">VERM. +</text>
        <line x1="296" y1="74" x2="205" y2="70" stroke="#9CA3AF" strokeWidth="3.5" strokeLinecap="round" />
        <text x="272" y="88" textAnchor="middle" fill="#E4E4E7" fontSize="8" fontWeight="bold">PRETA COM</text>

        <rect x="16" y="14" width="66" height="16" rx="4" fill="#422006" stroke="#FACC15" />
        <text x="49" y="25" textAnchor="middle" fill="#FDE047" fontSize="8" fontWeight="bold">V~ AC {nominalV}V</text>
      </svg>
    );
  }

  // lighting
  return (
    <svg viewBox="0 0 320 130" className="w-full h-32 rounded-xl bg-[#0B0D10] border border-zinc-800">
      <rect x="10" y="10" width="300" height="110" rx="10" fill="#10141B" />
      {/* Socket */}
      <circle cx="160" cy="66" r="32" fill="#1E293B" stroke="#FACC15" strokeWidth="2" />
      <circle cx="160" cy="66" r="10" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="2" />
      <text x="160" y="69" textAnchor="middle" fill="#fff" fontSize="7" fontWeight="bold">RET</text>
      <text x="160" y="110" textAnchor="middle" fill="#94A3B8" fontSize="8">Fundo = Retorno (Fase) • Rosca Lateral = Neutro</text>

      <line x1="36" y1="66" x2="148" y2="66" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
      <text x="64" y="82" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontWeight="bold">VERM. (FUNDO)</text>
      <line x1="284" y1="66" x2="193" y2="66" stroke="#9CA3AF" strokeWidth="3.5" strokeLinecap="round" />
      <text x="256" y="82" textAnchor="middle" fill="#E4E4E7" fontSize="8" fontWeight="bold">PRETA (ROSCA)</text>

      <rect x="16" y="16" width="84" height="18" rx="5" fill="#422006" stroke="#FACC15" />
      <text x="58" y="28" textAnchor="middle" fill="#FDE047" fontSize="7.5" fontWeight="bold">V~ AC / Ω Deslig.</text>
      <rect x="220" y="16" width="84" height="18" rx="5" fill="#450A0A" stroke="#EF4444" />
      <text x="262" y="28" textAnchor="middle" fill="#FCA5A5" fontSize="7.5" fontWeight="bold">Ω SÓ DESENERG.</text>
    </svg>
  );
};

export const FieldVisitModule: React.FC<FieldVisitModuleProps> = ({
  onSendToQuote,
  onCreateServiceOrder,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [savedVisits, setSavedVisits] = useState<FieldVisitRecord[]>(() => loadFieldVisits());
  const [showHistory, setShowHistory] = useState(false);

  // Step 1 state
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [supplyType, setSupplyType] = useState<VisitSupplyType>("127_220v_bi");
  const [complaint, setComplaint] = useState<ComplaintType>("tomada_sem_energia");
  const [complaintNotes, setComplaintNotes] = useState("");
  const [photos, setPhotos] = useState<FieldVisitPhoto[]>([]);
  const [newPhotoTag, setNewPhotoTag] = useState<FieldVisitPhoto["tag"]>("QDC");

  // Voice recognition state
  const [isRecording, setIsRecording] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speechSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);

  // Script speech synthesis state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  // Step 3 dynamic points config
  const [room, setRoom] = useState<string>("Quarto");
  const [outletCount, setOutletCount] = useState<number>(3);
  const [includeShower, setIncludeShower] = useState<boolean>(false);
  const [includeAc, setIncludeAc] = useState<boolean>(false);
  const [includeQdc, setIncludeQdc] = useState<boolean>(true);
  const [includeLighting, setIncludeLighting] = useState<boolean>(false);

  const [pointsMap, setPointsMap] = useState<Record<string, MeasurementPointInput>>({});

  // Build ordered list of active points while preserving already entered readings
  const activePoints: MeasurementPointInput[] = useMemo(() => {
    const list: MeasurementPointInput[] = [];
    const upsert = (id: string, label: string, kind: MeasurementPointKind, pointRoom: string) => {
      const existing = pointsMap[id];
      if (existing) {
        list.push({ ...existing, label, room: pointRoom });
      } else {
        list.push({
          id,
          label,
          room: pointRoom,
          kind,
          nominalVoltageV: getDefaultNominalVoltage(supplyType, kind),
          circuitLimitA: getDefaultCircuitLimitA(kind),
          voltageFN: null,
          voltageFT: null,
          voltageNT: null,
          currentA: null,
          idrTestPassed: null,
          burnSmellOrMelted: false,
          notes: "",
        });
      }
    };

    if (includeQdc) {
      upsert("qdc-main", "QDC (Entrada & IDR)", "qdc", "Quadro Geral");
    }
    for (let i = 1; i <= outletCount; i++) {
      upsert(`outlet-${i}`, `Tomada ${i}`, "outlet", room);
    }
    if (includeShower) {
      upsert("shower-1", "Chuveiro Elétrico", "shower", room === "Banheiro" ? "Banheiro" : `${room} / Banheiro`);
    }
    if (includeAc) {
      upsert("ac-1", "Ar-Condicionado (TUE)", "ac", room);
    }
    if (includeLighting) {
      upsert("light-1", "Iluminação / Interruptor", "lighting", room);
    }
    return list;
  }, [pointsMap, includeQdc, outletCount, includeShower, includeAc, includeLighting, room, supplyType]);

  const evaluations = useMemo(() => {
    const map: Record<string, ReturnType<typeof evaluateMeasurementPoint>> = {};
    for (const pt of activePoints) {
      map[pt.id] = evaluateMeasurementPoint(pt);
    }
    return map;
  }, [activePoints]);

  const visitSummary = useMemo(
    () => analyzeFieldVisit(activePoints, complaint),
    [activePoints, complaint]
  );

  const clientScript = useMemo(
    () => generateClientScript(clientName, complaint, supplyType),
    [clientName, complaint, supplyType]
  );

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const updatePoint = (id: string, patch: Partial<MeasurementPointInput>) => {
    const basePoint = activePoints.find((p) => p.id === id);
    if (!basePoint) return;
    setPointsMap((prev) => ({
      ...prev,
      [id]: { ...basePoint, ...patch },
    }));
  };

  const toggleVoiceRecording = () => {
    setVoiceError(null);
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      setInterimTranscript("");
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError("Seu navegador não suporta ditado por voz. Você pode digitar o relato normalmente abaixo.");
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = "pt-BR";
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (ev) => {
        let finalChunk = "";
        let interimChunk = "";
        for (let i = 0; i < ev.results.length; i++) {
          const item = ev.results[i];
          if (item.isFinal) {
            finalChunk += item[0].transcript + " ";
          } else {
            interimChunk += item[0].transcript;
          }
        }
        setInterimTranscript(interimChunk);
        if (finalChunk.trim()) {
          setComplaintNotes((prev) => (prev ? `${prev.trim()} ${finalChunk.trim()}` : finalChunk.trim()));
        }
      };
      rec.onerror = (ev) => {
        setVoiceError(`Microfone interrompido (${ev.error}). Verifique a permissão de áudio no navegador.`);
        setIsRecording(false);
      };
      rec.onend = () => {
        setIsRecording(false);
        setInterimTranscript("");
      };
      recognitionRef.current = rec;
      rec.start();
      setIsRecording(true);
    } catch {
      setVoiceError("Não foi possível iniciar o microfone neste dispositivo.");
      setIsRecording(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const added: FieldVisitPhoto[] = [];
    for (const file of Array.from(files)) {
      try {
        const dataUrl = await compressImageFile(file);
        added.push({
          id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dataUrl,
          tag: newPhotoTag,
          note: "",
          createdAt: new Date().toISOString(),
        });
      } catch {
        // skip unreadable image
      }
    }
    if (added.length > 0) {
      setPhotos((prev) => [...added, ...prev]);
    }
    e.target.value = "";
  };

  const handleSpeakScript = () => {
    if (!("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `${clientScript.opening} ${clientScript.nr10Notice} ${clientScript.budgetAlignment}`
    );
    utter.lang = "pt-BR";
    utter.rate = 1.0;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsg(label);
      setTimeout(() => setCopiedMsg(null), 2500);
    } catch {
      setCopiedMsg("Não foi possível copiar automaticamente.");
      setTimeout(() => setCopiedMsg(null), 2500);
    }
  };

  const buildWhatsAppReport = () => {
    const lines = [
      "*⚡ LAUDO TÉCNICO DE VISITA — ELETRICISTA PRO AI*",
      `Cliente: ${clientName || "Não informado"}`,
      clientAddress ? `Endereço: ${clientAddress}` : null,
      `Rede: ${SUPPLY_LABELS[supplyType]}`,
      `Reclamação: ${COMPLAINT_LABELS[complaint]}`,
      `Status Geral: ${severityBadge(visitSummary.overallSeverity).label}`,
      "",
      "*📊 MEDIÇÕES REALIZADAS:*",
      ...activePoints.map((pt) => {
        const ev = evaluations[pt.id];
        const readings = [
          pt.voltageFN != null ? `F-N:${pt.voltageFN}V` : null,
          pt.voltageFT != null ? `F-T:${pt.voltageFT}V` : null,
          pt.voltageNT != null ? `N-T:${pt.voltageNT}V` : null,
          pt.currentA != null ? `I:${pt.currentA}A` : null,
          pt.idrTestPassed === true ? "IDR:OK" : pt.idrTestPassed === false ? "IDR:FALHOU" : null,
          pt.burnSmellOrMelted ? "QUEIMADO/DERRETIDO" : null,
        ]
          .filter(Boolean)
          .join(" | ");
        return `• ${pt.label} (${pt.room}): ${readings || "Sem leitura"} → [${severityBadge(ev.severity).label}]`;
      }),
      "",
      "*🔍 CAUSAS DETECTADAS:*",
      ...(visitSummary.rootCauses.length > 0
        ? visitSummary.rootCauses.map((c) => `- ${c}`)
        : ["- Nenhuma anomalia registrada ainda."]),
      "",
      "*🛠️ AÇÕES CORRETIVAS RECOMENDADAS:*",
      ...(visitSummary.recommendedActions.length > 0
        ? visitSummary.recommendedActions.map((a) => `- ${a}`)
        : ["- Concluir medições para gerar plano corretivo."]),
    ];
    return lines.filter((l) => l !== null).join("\n");
  };

  const handleSaveCurrentVisit = async () => {
    const record: FieldVisitRecord = {
      id: `visit-${Date.now()}`,
      clientName: clientName || "Cliente sem nome",
      clientPhone,
      clientAddress,
      supplyType,
      complaint: COMPLAINT_LABELS[complaint],
      complaintNotes,
      room,
      points: activePoints,
      photos,
      overallSeverity: visitSummary.overallSeverity,
      rootCauses: visitSummary.rootCauses,
      recommendedActions: visitSummary.recommendedActions,
      safetyAlerts: visitSummary.safetyAlerts,
      createdAt: new Date().toISOString(),
    };
    const updated = await saveFieldVisit(record);
    setSavedVisits(updated);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const handleGenerateQuote = () => {
    const items: QuoteMaterialItem[] =
      visitSummary.suggestedMaterials.length > 0
        ? visitSummary.suggestedMaterials.map((m, idx) => ({
            id: `fv-mat-${Date.now()}-${idx}`,
            ...m,
          }))
        : [
            {
              id: `fv-mat-${Date.now()}-0`,
              name: "Revisão e Adequação Elétrica NBR 5410",
              spec: `Visita técnica — ${COMPLAINT_LABELS[complaint]}`,
              qty: 1,
              unit: "serv",
              unitPrice: 180,
            },
          ];
    const title = `Atendimento: ${COMPLAINT_LABELS[complaint]} — ${clientName || room}`;
    onSendToQuote(title, items);
  };

  const handleGenerateServiceOrder = () => {
    const checklist = [
      { id: "c1", text: "Desenergizar circuito no QDC e bloquear disjuntor (NR-10)", done: false },
      { id: "c2", text: "Confirmar ausência de tensão com multímetro/detector", done: false },
      ...visitSummary.recommendedActions.slice(0, 4).map((act, idx) => ({
        id: `ca-${idx}`,
        text: act,
        done: false,
      })),
      { id: "cf", text: "Testar F-N, F-T, N-T e botão Teste 'T' do IDR após reparo", done: false },
    ];
    const order: ServiceOrderRecord = {
      id: `os-${Date.now()}`,
      clientName: clientName || "Cliente da Visita Técnica",
      address: clientAddress || "Endereço informado em campo",
      title: `${COMPLAINT_LABELS[complaint]} (${room})`,
      status: "pendente",
      checklist,
      receivedValue: 0,
      expenses: 0,
      scheduledDate: new Date().toISOString().slice(0, 10),
      notes: `Relato: ${complaintNotes || COMPLAINT_LABELS[complaint]}
Causas: ${visitSummary.rootCauses.join(" | ")}`,
      createdAt: new Date().toISOString(),
    };
    onCreateServiceOrder(order);
  };

  const overallBadge = severityBadge(visitSummary.overallSeverity);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 no-print">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-400/15 border border-yellow-400/30 text-yellow-300 text-[11px] font-bold uppercase tracking-wider mb-2">
            <ClipboardCheck className="w-3.5 h-3.5" /> Modo Visita ao Cliente • Tablet &amp; Celular
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Inspeção Elétrica <span className="text-yellow-400">Passo a Passo</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Grave o relato por voz, saiba exatamente o que falar, meça cada ponto com desenho das pontas do multímetro e gere o laudo na hora.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${overallBadge.cls}`}>
            Status: {overallBadge.label}
          </span>
          <button
            onClick={() => setShowHistory((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#14181F] border border-zinc-800 text-xs font-semibold text-zinc-200 hover:border-yellow-400/50 cursor-pointer"
          >
            <History className="w-4 h-4 text-yellow-400" />
            Salvas ({savedVisits.length})
          </button>
        </div>
      </div>

      {/* Saved visits history */}
      {showHistory && (
        <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2 no-print">
          <h3 className="text-xs font-bold uppercase tracking-wider text-yellow-400">
            Visitas Técnicas Salvas (Local + Supabase)
          </h3>
          {savedVisits.length === 0 ? (
            <p className="text-xs text-zinc-500">Nenhuma visita salva ainda. Conclua a Etapa 4 e clique em Salvar Visita.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {savedVisits.slice(0, 6).map((v) => {
                const b = severityBadge(v.overallSeverity);
                return (
                  <div key={v.id} className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{v.clientName} — {v.complaint}</p>
                      <p className="text-[11px] text-zinc-500">
                        {v.room} • {v.points.length} pontos • {new Date(v.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold shrink-0 ${b.cls}`}>
                      {b.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4-Step Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 no-print">
        {[
          { id: 1 as const, title: "1. Relato & Fotos", sub: "Áudio + Câmera" },
          { id: 2 as const, title: "2. O que Falar", sub: "Roteiro NR-10" },
          { id: 3 as const, title: "3. Medições", sub: `${activePoints.length} pontos` },
          { id: 4 as const, title: "4. Laudo Final", sub: "PDF + Orçamento" },
        ].map((s) => {
          const active = step === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setStep(s.id)}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                active
                  ? "bg-yellow-400 text-black border-yellow-300 shadow-lg shadow-yellow-400/15"
                  : "bg-[#14181F] text-zinc-300 border-zinc-800 hover:border-zinc-700"
              }`}
            >
              <p className="text-xs font-black">{s.title}</p>
              <p className={`text-[11px] mt-0.5 ${active ? "text-black/75 font-semibold" : "text-zinc-500"}`}>
                {s.sub}
              </p>
            </button>
          );
        })}
      </div>

      {copiedMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2 no-print">
          <CheckCircle2 className="w-4 h-4" /> {copiedMsg}
        </div>
      )}

      {/* ==================== ETAPA 1 ==================== */}
      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Dados do Cliente & Relato por Voz */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-yellow-400" />
              Dados do Cliente &amp; Relato por Voz
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">Nome do Cliente</label>
                <input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex.: Dona Maria / Sr. Carlos"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-sm text-white focus:border-yellow-400 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">WhatsApp / Telefone</label>
                <input
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="(21) 99999-9999"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-sm text-white focus:border-yellow-400 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">Endereço / Local</label>
              <input
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                placeholder="Rua, número, bairro..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-sm text-white focus:border-yellow-400 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">Tensão da Rede</label>
                <select
                  value={supplyType}
                  onChange={(e) => setSupplyType(e.target.value as VisitSupplyType)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-sm text-white focus:border-yellow-400 outline-none"
                >
                  {(Object.keys(SUPPLY_LABELS) as VisitSupplyType[]).map((k) => (
                    <option key={k} value={k}>{SUPPLY_LABELS[k]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">Reclamação Principal</label>
                <select
                  value={complaint}
                  onChange={(e) => setComplaint(e.target.value as ComplaintType)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-sm text-white focus:border-yellow-400 outline-none"
                >
                  {(Object.keys(COMPLAINT_LABELS) as ComplaintType[]).map((k) => (
                    <option key={k} value={k}>{COMPLAINT_LABELS[k]}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Voice-to-Text Box */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-bold text-zinc-400 uppercase">
                  Relato Detalhado (Fale ou Digite)
                </label>
                <button
                  type="button"
                  onClick={toggleVoiceRecording}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isRecording
                      ? "bg-red-500 text-white animate-pulse"
                      : "bg-yellow-400 text-black hover:bg-yellow-300"
                  }`}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  {isRecording ? "Parar Gravação" : "Gravar Áudio (pt-BR)"}
                </button>
              </div>

              {isRecording && (
                <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-200 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping shrink-0" />
                  <span>Ouvindo em português... {interimTranscript || "fale o que o cliente relatou."}</span>
                </div>
              )}

              {!speechSupported && (
                <p className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/30 rounded-xl p-2">
                  Dica: para transcrição automática de voz, use Chrome/Edge no Android, tablet ou computador. Neste navegador, digite o relato abaixo normalmente.
                </p>
              )}

              {voiceError && (
                <p className="text-[11px] text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl p-2">
                  {voiceError}
                </p>
              )}

              <textarea
                rows={4}
                value={complaintNotes}
                onChange={(e) => setComplaintNotes(e.target.value)}
                placeholder="Ex.: Cliente disse que quando liga o chuveiro no modo inverno o disjuntor cai depois de 2 minutos e a tomada do quarto parou de funcionar ontem..."
                className="w-full p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 text-sm text-white focus:border-yellow-400 outline-none resize-none"
              />
            </div>
          </div>

          {/* Galeria de Fotos de Campo */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Camera className="w-5 h-5 text-yellow-400" />
              Galeria de Fotos da Inspeção ({photos.length})
            </h2>
            <p className="text-xs text-zinc-400">
              Tire fotos do QDC, tomadas, chuveiro ou fiação. Elas entram automaticamente no Laudo Técnico final.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={newPhotoTag}
                onChange={(e) => setNewPhotoTag(e.target.value as FieldVisitPhoto["tag"])}
                className="px-3 py-2 rounded-xl bg-[#0B0D10] border border-zinc-800 text-xs font-bold text-yellow-300 outline-none"
              >
                {PHOTO_TAGS.map((t) => (
                  <option key={t} value={t}>Etiqueta: {t}</option>
                ))}
              </select>

              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-400 text-black text-xs font-black hover:bg-yellow-300 cursor-pointer">
                <Camera className="w-4 h-4" />
                Tirar Foto / Galeria
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            {photos.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-700 bg-[#0B0D10] p-8 text-center">
                <Camera className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                <p className="text-xs text-zinc-400">Nenhuma foto anexada ainda.</p>
                <p className="text-[11px] text-zinc-500 mt-1">
                  Fotografe o quadro antes de mexer para documentar o estado inicial.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                {photos.map((ph) => (
                  <div key={ph.id} className="rounded-xl bg-[#0B0D10] border border-zinc-800 overflow-hidden">
                    <div className="relative">
                      <img src={ph.dataUrl} alt={ph.tag} className="w-full h-36 object-cover" />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 text-yellow-300 text-[10px] font-bold">
                        {ph.tag}
                      </span>
                      <button
                        onClick={() => setPhotos((prev) => prev.filter((x) => x.id !== ph.id))}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-600/90 text-white hover:bg-red-500 cursor-pointer"
                        title="Remover foto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="p-2">
                      <input
                        value={ph.note}
                        onChange={(e) =>
                          setPhotos((prev) =>
                            prev.map((x) => (x.id === ph.id ? { ...x, note: e.target.value } : x))
                          )
                        }
                        placeholder="Anotação técnica da foto..."
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#14181F] border border-zinc-800 text-xs text-zinc-200 outline-none focus:border-yellow-400"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== ETAPA 2 ==================== */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-white">
                  O que Falar para o Cliente (Roteiro Profissional)
                </h2>
                <p className="text-xs text-zinc-400">
                  Adaptado para <strong className="text-yellow-300">{clientName || "o cliente"}</strong> • {COMPLAINT_LABELS[complaint]}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleSpeakScript}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    isSpeaking
                      ? "bg-red-500 text-white"
                      : "bg-[#0B0D10] border border-zinc-700 text-zinc-100 hover:border-yellow-400"
                  }`}
                >
                  {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-yellow-400" />}
                  {isSpeaking ? "Parar Voz" : "Ouvir Roteiro (pt-BR)"}
                </button>
                <button
                  onClick={() => copyText(clientScript.fullText, "Roteiro copiado para o WhatsApp!")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-yellow-400 text-black text-xs font-black hover:bg-yellow-300 cursor-pointer"
                >
                  <Copy className="w-4 h-4" /> Copiar para WhatsApp
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#0B0D10] border border-yellow-400/30 space-y-2">
                <span className="text-[11px] font-black uppercase text-yellow-400">1. Abertura Profissional</span>
                <p className="text-sm text-zinc-200 leading-relaxed">{clientScript.opening}</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#0B0D10] border border-red-400/30 space-y-2">
                <span className="text-[11px] font-black uppercase text-red-400">2. Aviso de Segurança NR-10</span>
                <p className="text-sm text-zinc-200 leading-relaxed">{clientScript.nr10Notice}</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#0B0D10] border border-emerald-400/30 space-y-2">
                <span className="text-[11px] font-black uppercase text-emerald-400">3. Alinhamento de Orçamento</span>
                <p className="text-sm text-zinc-200 leading-relaxed">{clientScript.budgetAlignment}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ETAPA 3 ==================== */}
      {step === 3 && (
        <div className="space-y-5">
          {/* Painel de Configuração Dinâmica do Cômodo */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-base font-extrabold text-white">
                  Configure o Cômodo e os Pontos a Medir
                </h2>
                <p className="text-xs text-zinc-400">
                  Diga quantas tomadas existem no ambiente e marque os equipamentos — o sistema abre cada cartão com o desenho exato das pontas do multímetro.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 font-bold">OK: {visitSummary.okCount}</span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 font-bold">Atenção: {visitSummary.attentionCount}</span>
                <span className="px-2.5 py-1 rounded-lg bg-red-500/15 text-red-300 font-bold">Crítico: {visitSummary.criticalCount}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1.5">Cômodo Atual</label>
                <div className="flex flex-wrap gap-1.5">
                  {ROOMS.map((r) => (
                    <button
                      key={r}
                      onClick={() => setRoom(r)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        room === r
                          ? "bg-yellow-400 text-black"
                          : "bg-[#0B0D10] text-zinc-400 border border-zinc-800 hover:text-white"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1.5">
                  Quantas Tomadas no {room}? (0 a 10)
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setOutletCount((c) => Math.max(0, c - 1))}
                    className="w-10 h-10 rounded-xl bg-[#0B0D10] border border-zinc-700 text-white flex items-center justify-center hover:border-yellow-400 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-2xl font-black text-yellow-400 w-10 text-center">{outletCount}</span>
                  <button
                    onClick={() => setOutletCount((c) => Math.min(10, c + 1))}
                    className="w-10 h-10 rounded-xl bg-[#0B0D10] border border-zinc-700 text-white flex items-center justify-center hover:border-yellow-400 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1.5">
                  Outros Pontos para Inspecionar
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: "QDC & IDR", val: includeQdc, set: setIncludeQdc },
                    { label: "Chuveiro", val: includeShower, set: setIncludeShower },
                    { label: "Ar-Cond. (TUE)", val: includeAc, set: setIncludeAc },
                    { label: "Iluminação", val: includeLighting, set: setIncludeLighting },
                  ].map((t) => (
                    <button
                      key={t.label}
                      onClick={() => t.set(!t.val)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        t.val
                          ? "bg-yellow-400/15 border-yellow-400 text-yellow-300"
                          : "bg-[#0B0D10] border-zinc-800 text-zinc-400"
                      }`}
                    >
                      {t.val ? "✓ " : "+ "}{t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <SafetyBanner variant="warning" title="Escala Correta no Multímetro (NR-10)">
            Use sempre <strong>V~ (Tensão Alternada AC)</strong> para medir F-N, F-T e N-T com o circuito energizado, segurando apenas pela parte isolada das pontas. Nunca meça <strong>Ω (Resistência / Continuidade)</strong> em circuito energizado!
          </SafetyBanner>

          {/* Cards de Medição */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {activePoints.map((pt) => {
              const ev = evaluations[pt.id];
              const badge = severityBadge(ev.severity);
              const parseNum = (v: string) => (v.trim() === "" ? null : Number(v.replace(",", ".")));

              return (
                <div
                  key={pt.id}
                  className={`rounded-2xl bg-[#14181F] border p-4 space-y-3 ${
                    ev.severity === "critico"
                      ? "border-red-500/60"
                      : ev.severity === "atencao"
                      ? "border-amber-500/50"
                      : ev.severity === "ok"
                      ? "border-emerald-500/40"
                      : "border-zinc-800"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-black text-white flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-400" />
                        {pt.label}
                        <span className="text-[11px] font-normal text-zinc-400">({pt.room})</span>
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          updatePoint(pt.id, {
                            nominalVoltageV: pt.nominalVoltageV === 127 ? 220 : 127,
                          })
                        }
                        className="px-2 py-0.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-[10px] font-bold text-zinc-300 hover:border-yellow-400 cursor-pointer"
                        title="Alternar tensão nominal"
                      >
                        Rede {pt.nominalVoltageV}V
                      </button>
                      <span className={`px-2.5 py-0.5 rounded-lg border text-[10px] font-black ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                  </div>

                  {/* Desenho Técnico das Pontas */}
                  <ProbeDiagramSvg kind={pt.kind} nominalV={pt.nominalVoltageV} />

                  {/* Inputs de Medição */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">
                        {pt.nominalVoltageV === 220 ? "F-N / F-F (V)" : "Fase-Neutro (V)"}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={pt.voltageFN ?? ""}
                        onChange={(e) => updatePoint(pt.id, { voltageFN: parseNum(e.target.value) })}
                        placeholder={pt.nominalVoltageV === 220 ? "220" : "127"}
                        className="w-full px-2.5 py-2 rounded-xl bg-[#0B0D10] border border-zinc-800 text-sm font-bold text-white focus:border-yellow-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Fase-Terra (V)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={pt.voltageFT ?? ""}
                        onChange={(e) => updatePoint(pt.id, { voltageFT: parseNum(e.target.value) })}
                        placeholder={pt.nominalVoltageV === 220 ? "127" : "127"}
                        className="w-full px-2.5 py-2 rounded-xl bg-[#0B0D10] border border-zinc-800 text-sm font-bold text-white focus:border-yellow-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">Neutro-Terra (V)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={pt.voltageNT ?? ""}
                        onChange={(e) => updatePoint(pt.id, { voltageNT: parseNum(e.target.value) })}
                        placeholder="0.5"
                        className="w-full px-2.5 py-2 rounded-xl bg-[#0B0D10] border border-zinc-800 text-sm font-bold text-white focus:border-yellow-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase mb-1">
                        Corrente (A) <span className="text-zinc-500">/{pt.circuitLimitA}A</span>
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={pt.currentA ?? ""}
                        onChange={(e) => updatePoint(pt.id, { currentA: parseNum(e.target.value) })}
                        placeholder="0"
                        className="w-full px-2.5 py-2 rounded-xl bg-[#0B0D10] border border-zinc-800 text-sm font-bold text-white focus:border-yellow-400 outline-none"
                      />
                    </div>
                  </div>

                  {/* Controles extras: Botão T do IDR + Cheiro de queimado */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {pt.kind === "qdc" && (
                      <div className="flex items-center gap-1.5 bg-[#0B0D10] border border-zinc-800 rounded-xl px-2.5 py-1.5">
                        <span className="text-[11px] font-bold text-zinc-300">Botão Teste 'T' IDR:</span>
                        <button
                          onClick={() => updatePoint(pt.id, { idrTestPassed: true })}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                            pt.idrTestPassed === true
                              ? "bg-emerald-500 text-black"
                              : "bg-zinc-800 text-zinc-400"
                          }`}
                        >
                          Desarmou OK
                        </button>
                        <button
                          onClick={() => updatePoint(pt.id, { idrTestPassed: false })}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                            pt.idrTestPassed === false
                              ? "bg-red-500 text-white"
                              : "bg-zinc-800 text-zinc-400"
                          }`}
                        >
                          Não Desarmou
                        </button>
                      </div>
                    )}

                    <button
                      onClick={() =>
                        updatePoint(pt.id, { burnSmellOrMelted: !pt.burnSmellOrMelted })
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition cursor-pointer ${
                        pt.burnSmellOrMelted
                          ? "bg-red-500/20 border-red-500 text-red-200"
                          : "bg-[#0B0D10] border-zinc-800 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      {pt.burnSmellOrMelted ? "EMERGÊNCIA: Cheiro de queimado / derretido" : "Sinal de queimado/derretido?"}
                    </button>
                  </div>

                  {/* Diagnóstico em Tempo Real do Ponto */}
                  {ev.anomalies.length > 0 ? (
                    <div className="space-y-2 pt-1">
                      {ev.anomalies.map((an) => (
                        <div
                          key={an.code}
                          className={`p-3 rounded-xl border text-xs space-y-1 ${
                            an.severity === "critico"
                              ? "bg-red-500/10 border-red-500/40 text-red-200"
                              : "bg-amber-500/10 border-amber-500/40 text-amber-200"
                          }`}
                        >
                          <p className="font-black flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            {an.title}
                            <span className="ml-auto text-[10px] opacity-80 font-mono">{an.normRef}</span>
                          </p>
                          <p className="text-[11px] opacity-90">{an.detail}</p>
                          <p className="text-[11px] font-semibold text-white/95">
                            👉 Ação: {an.action}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : ev.severity === "ok" ? (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" /> {ev.summary}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== ETAPA 4 ==================== */}
      {step === 4 && (
        <div className="space-y-5">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <button
              onClick={handleSaveCurrentVisit}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-400 text-black text-xs font-black hover:bg-yellow-300 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {savedToast ? "Visita Salva!" : "Salvar Visita (Local + Supabase)"}
            </button>
            <button
              onClick={() => copyText(buildWhatsAppReport(), "Laudo Técnico copiado para enviar no WhatsApp!")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold hover:bg-emerald-500/30 cursor-pointer"
            >
              <Copy className="w-4 h-4" /> Copiar Laudo WhatsApp
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14181F] border border-zinc-700 text-zinc-100 text-xs font-bold hover:border-yellow-400 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-yellow-400" /> Imprimir / PDF
            </button>
            <button
              onClick={handleGenerateQuote}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-200 text-xs font-bold hover:bg-purple-500/30 cursor-pointer"
            >
              <FileText className="w-4 h-4" /> Gerar Orçamento
            </button>
            <button
              onClick={handleGenerateServiceOrder}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-200 text-xs font-bold hover:bg-cyan-500/30 cursor-pointer"
            >
              <Briefcase className="w-4 h-4" /> Criar Ordem de Serviço
            </button>
          </div>

          {/* Printable Technical Report */}
          <div className="rounded-3xl bg-[#14181F] border border-zinc-800 p-6 space-y-6 print:bg-white print:text-black print:border-zinc-300">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-zinc-800 pb-4">
              <div>
                <p className="text-xs font-black text-yellow-400 uppercase tracking-widest print:text-black">
                  ELETRICISTA PRO AI • RELATÓRIO TÉCNICO DE VISITA
                </p>
                <h2 className="text-xl font-black text-white mt-1 print:text-black">
                  {clientName || "Cliente não informado"} — {COMPLAINT_LABELS[complaint]}
                </h2>
                <p className="text-xs text-zinc-400 mt-1 print:text-zinc-700">
                  {clientAddress || "Endereço não informado"} • {clientPhone || "Telefone não informado"} • Rede: {SUPPLY_LABELS[supplyType]}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className={`inline-block px-3 py-1 rounded-xl border text-xs font-black ${overallBadge.cls}`}>
                  {overallBadge.label}
                </span>
                <p className="text-[11px] text-zinc-500 mt-1">
                  Emitido em {new Date().toLocaleString("pt-BR")}
                </p>
              </div>
            </div>

            {complaintNotes && (
              <div className="p-4 rounded-2xl bg-[#0B0D10] border border-zinc-800 print:bg-zinc-50 print:border-zinc-300">
                <p className="text-[11px] font-bold uppercase text-zinc-400 mb-1">Relato do Cliente</p>
                <p className="text-sm text-zinc-200 print:text-black">{complaintNotes}</p>
              </div>
            )}

            {/* Tabela de Medições */}
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-yellow-400 print:text-black">
                Quadro de Medições ({visitSummary.measuredPoints}/{visitSummary.totalPoints} pontos avaliados)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400">
                      <th className="py-2 pr-3">Ponto / Cômodo</th>
                      <th className="py-2 px-2">F-N</th>
                      <th className="py-2 px-2">F-T</th>
                      <th className="py-2 px-2">N-T</th>
                      <th className="py-2 px-2">Corrente</th>
                      <th className="py-2 pl-2">Diagnóstico</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activePoints.map((pt) => {
                      const ev = evaluations[pt.id];
                      const b = severityBadge(ev.severity);
                      return (
                        <tr key={pt.id} className="border-b border-zinc-800/60">
                          <td className="py-2.5 pr-3 font-bold text-white print:text-black">
                            {pt.label} <span className="text-zinc-500 font-normal">({pt.room})</span>
                          </td>
                          <td className="py-2.5 px-2 font-mono">{pt.voltageFN != null ? `${pt.voltageFN}V` : "—"}</td>
                          <td className="py-2.5 px-2 font-mono">{pt.voltageFT != null ? `${pt.voltageFT}V` : "—"}</td>
                          <td className="py-2.5 px-2 font-mono">{pt.voltageNT != null ? `${pt.voltageNT}V` : "—"}</td>
                          <td className="py-2.5 px-2 font-mono">{pt.currentA != null ? `${pt.currentA}A` : "—"}</td>
                          <td className="py-2.5 pl-2">
                            <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${b.cls}`}>
                              {b.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Causas e Ações */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#0B0D10] border border-zinc-800 space-y-2 print:bg-zinc-50">
                <h3 className="text-xs font-black uppercase text-amber-400 print:text-black">Causas Prováveis Detectadas</h3>
                {visitSummary.rootCauses.length === 0 ? (
                  <p className="text-xs text-zinc-500">Preencha ao menos uma medição na Etapa 3 para gerar o diagnóstico automático.</p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-zinc-200 list-disc pl-4 print:text-black">
                    {visitSummary.rootCauses.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0D10] border border-zinc-800 space-y-2 print:bg-zinc-50">
                <h3 className="text-xs font-black uppercase text-emerald-400 print:text-black">Ações Corretivas (NBR 5410 / NR-10)</h3>
                {visitSummary.recommendedActions.length === 0 ? (
                  <p className="text-xs text-zinc-500">Aguardando medições.</p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-zinc-200 list-disc pl-4 print:text-black">
                    {visitSummary.recommendedActions.map((a, idx) => (
                      <li key={idx}>{a}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Fotos Anexadas */}
            {photos.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-yellow-400 print:text-black">
                  Registro Fotográfico ({photos.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {photos.map((ph) => (
                    <div key={ph.id} className="rounded-xl overflow-hidden border border-zinc-800 bg-[#0B0D10]">
                      <img src={ph.dataUrl} alt={ph.tag} className="w-full h-32 object-cover" />
                      <div className="p-2">
                        <p className="text-[10px] font-bold text-yellow-300">{ph.tag}</p>
                        {ph.note && <p className="text-[11px] text-zinc-300 mt-0.5">{ph.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Step Navigation */}
      <div className="flex items-center justify-between pt-2 no-print">
        <button
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#14181F] border border-zinc-800 text-xs font-bold text-zinc-300 disabled:opacity-40 hover:border-zinc-600 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Etapa Anterior
        </button>
        {step < 4 && (
          <button
            onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-yellow-400 text-black text-xs font-black hover:bg-yellow-300 cursor-pointer"
          >
            Próxima Etapa <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
