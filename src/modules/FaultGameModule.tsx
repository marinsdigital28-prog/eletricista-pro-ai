import React, { useState } from "react";
import {
  SearchCode,
  ShieldAlert,
  CheckCircle2,
  Star,
  Volume2,
  VolumeX,
  Wrench,
  RotateCcw,
  ClipboardList,
  Power,
  Award,
} from "lucide-react";
import { playSound } from "../lib/sound";
import { loadGameProgress, saveFaultCaseResult } from "../lib/storage";
import type { GameProgressMap } from "../types";

type ToolId = "detector" | "multimeter" | "clamp" | "repair";
type MultiScale = "VAC" | "OHM" | "CONT";

interface HotspotDef {
  id: string;
  label: string;
  x: number;
  y: number;
  zone: "qdc" | "room";
  isLiveWhenBreakerOn: boolean;
  // Readings when breaker ON vs OFF
  vacOn: string;
  vacOff: string;
  ohmOff: string;
  contOff: string;
  clampOn: string;
  detectorOn: string;
  isFaultPoint?: boolean;
}

interface FaultCaseDef {
  id: string;
  title: string;
  clientQuote: string;
  difficulty: "Iniciante" | "Intermediário" | "Avançado";
  circuitLabel: string;
  breakerInitiallyOn: boolean;
  idrInitiallyTripped?: boolean;
  hotspots: HotspotDef[];
  causeOptions: { id: string; label: string }[];
  correctCauseId: string;
  repairOptions: { id: string; label: string }[];
  correctRepairId: string;
  technicalDebrief: string;
}

const FAULT_CASES: FaultCaseDef[] = [
  {
    id: "tomadas-cozinha",
    title: "Chamado 01 — Tomadas da Cozinha sem Energia",
    clientQuote: "“As tomadas da cozinha pararam todas de funcionar, mas a luz da cozinha acende normal!”",
    difficulty: "Iniciante",
    circuitLabel: "C3 — TUG Cozinha 20A",
    breakerInitiallyOn: true,
    hotspots: [
      { id: "qdc-in", label: "Entrada Disj. C3 (Topo)", x: 115, y: 120, zone: "qdc", isLiveWhenBreakerOn: true, vacOn: "127.4 V~", vacOff: "127.4 V~", ohmOff: "N/A", contOff: "N/A", clampOn: "0.0 A", detectorOn: "⚡ FASE PRESENTE" },
      { id: "qdc-out", label: "Saída Disj. C3 (Borne)", x: 115, y: 205, zone: "qdc", isLiveWhenBreakerOn: false, vacOn: "0.0 V~ (BORNE FROUXO!)", vacOff: "0.0 V~", ohmOff: "OL (Aberto)", contOff: "Sem bipe", clampOn: "0.0 A", detectorOn: "Sem tensão", isFaultPoint: true },
      { id: "room-outlet", label: "Tomada Bancada Cozinha", x: 430, y: 145, zone: "room", isLiveWhenBreakerOn: false, vacOn: "0.0 V~", vacOff: "0.0 V~", ohmOff: "OL", contOff: "Sem bipe", clampOn: "0.0 A", detectorOn: "Sem tensão" },
      { id: "room-light", label: "Luminária Cozinha (C1)", x: 430, y: 245, zone: "room", isLiveWhenBreakerOn: true, vacOn: "127.2 V~", vacOff: "127.2 V~", ohmOff: "N/A", contOff: "N/A", clampOn: "0.4 A", detectorOn: "⚡ FASE PRESENTE" },
    ],
    causeOptions: [
      { id: "borne", label: "Borne frouxo/oxidado na saída do disjuntor C3 (entra 127V, sai 0V)" },
      { id: "falta-rua", label: "Falta de energia na rede da concessionária" },
      { id: "curto", label: "Curto-circuito franco na iluminação da cozinha" },
    ],
    correctCauseId: "borne",
    repairOptions: [
      { id: "refazer", label: "Desenergizar QDC, cortar ponta oxidada, crimpar terminal ilhós e reapertar borne do C3" },
      { id: "trocar-32", label: "Trocar o disjuntor de 20A por um de 32A com o quadro ligado" },
    ],
    correctRepairId: "refazer",
    technicalDebrief: "Medindo 127,4V na entrada do disjuntor C3 e 0V na saída (com ele armado), confirmamos falha de contato no borne/disjuntor. O reparo exige desenergização NR-10 e terminal ilhós!",
  },
  {
    id: "chuveiro-idr",
    title: "Chamado 02 — Chuveiro Desarmando o IDR",
    clientQuote: "“O IDR (DR) desarma toda vez que abro a água quente do chuveiro!”",
    difficulty: "Iniciante",
    circuitLabel: "C4 — Chuveiro 220V",
    breakerInitiallyOn: true,
    idrInitiallyTripped: true,
    hotspots: [
      { id: "qdc-idr", label: "Saída do IDR 30mA", x: 115, y: 125, zone: "qdc", isLiveWhenBreakerOn: true, vacOn: "220.3 V~ (Desarma sob carga)", vacOff: "0.0 V~", ohmOff: "OL", contOff: "Sem bipe", clampOn: "24.8 A (Fuga >30mA)", detectorOn: "⚡ FASE PRESENTE" },
      { id: "qdc-pe", label: "Barramento Terra (PE)", x: 115, y: 215, zone: "qdc", isLiveWhenBreakerOn: false, vacOn: "0.0 V~", vacOff: "0.0 V~", ohmOff: "0.4 Ω (Terra OK)", contOff: "🔊 BIPE (Terra OK)", clampOn: "0.05 A (Fuga!)", detectorOn: "Sem tensão" },
      { id: "shower-conn", label: "Emenda / Resistência Chuveiro", x: 435, y: 165, zone: "room", isLiveWhenBreakerOn: true, vacOn: "220.1 V~", vacOff: "0.0 V~", ohmOff: "0.18 MΩ (Isolação úmida/fuga!)", contOff: "Fuga p/ Terra!", clampOn: "24.8 A", detectorOn: "⚡ FASE PRESENTE", isFaultPoint: true },
    ],
    causeOptions: [
      { id: "fuga", label: "Fuga de corrente na resistência / emenda úmida do chuveiro acionando o IDR 30mA" },
      { id: "idr-ruim", label: "O IDR está atrapalhando e deve ser removido do quadro" },
      { id: "falta-neutro", label: "Falta de neutro na lâmpada do banheiro" },
    ],
    correctCauseId: "fuga",
    repairOptions: [
      { id: "reparar-chuveiro", label: "Desligar disjuntor do chuveiro, substituir emenda úmida por conector certificado e revisar resistência" },
      { id: "retirar-dr", label: "Retirar o IDR do QDC para parar de desarmar" },
    ],
    correctRepairId: "reparar-chuveiro",
    technicalDebrief: "O IDR salvou o morador de um choque! Fuga de corrente em emenda úmida ou resistência degradada sempre deve ser corrigida na origem — NUNCA remova o DR.",
  },
  {
    id: "led-piscando",
    title: "Chamado 03 — LED Piscando com Interruptor Desligado",
    clientQuote: "“A lâmpada LED do quarto fica piscando fraca a noite inteira mesmo com o interruptor apagado!”",
    difficulty: "Intermediário",
    circuitLabel: "C1 — Iluminação Quarto",
    breakerInitiallyOn: true,
    hotspots: [
      { id: "qdc-c1", label: "Disjuntor C1 (10A)", x: 115, y: 155, zone: "qdc", isLiveWhenBreakerOn: true, vacOn: "127.1 V~", vacOff: "0.0 V~", ohmOff: "OL", contOff: "Sem bipe", clampOn: "0.1 A", detectorOn: "⚡ FASE PRESENTE" },
      { id: "room-switch", label: "Interruptor da Parede (OFF)", x: 375, y: 215, zone: "room", isLiveWhenBreakerOn: false, vacOn: "0.0 V~ (Fio Azul — NEUTRO!)", vacOff: "0.0 V~", ohmOff: "0.2 Ω", contOff: "🔊 BIPE", clampOn: "0.0 A", detectorOn: "Sem tensão (Corta Neutro!)", isFaultPoint: true },
      { id: "room-lamp", label: "Bocal da Lâmpada LED (OFF)", x: 475, y: 115, zone: "room", isLiveWhenBreakerOn: true, vacOn: "126.9 V~ p/ Terra (FASE DIRETA!)", vacOff: "0.0 V~", ohmOff: "OL", contOff: "Sem bipe", clampOn: "0.0 A", detectorOn: "⚡ FASE PRESENTE MESMO OFF!" },
    ],
    causeOptions: [
      { id: "neutro-switch", label: "Interruptor está seccionando o NEUTRO em vez da FASE, deixando a lâmpada energizada" },
      { id: "sobrecarga", label: "Sobrecarga no disjuntor de 10A" },
      { id: "dps", label: "DPS queimado no quadro" },
    ],
    correctCauseId: "neutro-switch",
    repairOptions: [
      { id: "inverter", label: "Desligar C1, confirmar ausência de tensão e corrigir a fiação para o interruptor seccionar a FASE" },
      { id: "trocar-led", label: "Trocar o disjuntor de 10A por 20A" },
    ],
    correctRepairId: "inverter",
    technicalDebrief: "Com o detector de tensão acendendo no bocal mesmo com o interruptor OFF, ficou provado que o interruptor cortava o Neutro! Isso faz LEDs piscarem e gera risco de choque na troca da lâmpada.",
  },
  {
    id: "geral-caindo",
    title: "Chamado 04 — Geral Desarmando com Micro-ondas + Chuveiro",
    clientQuote: "“O disjuntor geral cai sempre que ligo o micro-ondas junto com o chuveiro!”",
    difficulty: "Intermediário",
    circuitLabel: "Geral 40A (127V)",
    breakerInitiallyOn: true,
    hotspots: [
      { id: "qdc-geral", label: "Cabo Entrada Disj. Geral (40A)", x: 115, y: 135, zone: "qdc", isLiveWhenBreakerOn: true, vacOn: "124.2 V~", vacOff: "0.0 V~", ohmOff: "OL", contOff: "Sem bipe", clampOn: "46.8 A (ACIMA DE 40A!)", detectorOn: "⚡ FASE PRESENTE", isFaultPoint: true },
      { id: "qdc-c3", label: "Circuito Cozinha (Micro-ondas)", x: 115, y: 215, zone: "qdc", isLiveWhenBreakerOn: true, vacOn: "124.0 V~", vacOff: "0.0 V~", ohmOff: "OL", contOff: "Sem bipe", clampOn: "12.2 A", detectorOn: "⚡ FASE PRESENTE" },
      { id: "room-shower", label: "Circuito Chuveiro (4400W)", x: 435, y: 165, zone: "room", isLiveWhenBreakerOn: true, vacOn: "123.5 V~", vacOff: "0.0 V~", ohmOff: "3.6 Ω", contOff: "N/A", clampOn: "34.6 A", detectorOn: "⚡ FASE PRESENTE" },
    ],
    causeOptions: [
      { id: "overload", label: "Sobrecarga térmica: soma das correntes (46,8 A) excede o Disjuntor Geral de 40 A" },
      { id: "curto-geral", label: "Curto-circuito direto entre fase e neutro" },
      { id: "terra", label: "Fio terra desconectado na cozinha" },
    ],
    correctCauseId: "overload",
    repairOptions: [
      { id: "redim", label: "Desenergizar, readequar padrão/ramal de entrada (cabo + disjuntor geral ou migração bifásica 220V) conforme NBR 5410" },
      { id: "so-disj", label: "Trocar apenas o disjuntor geral para 63A mantendo o cabo fino existente" },
    ],
    correctRepairId: "redim",
    technicalDebrief: "O alicate amperímetro mostrou 46,8 A (34,6 A chuveiro + 12,2 A micro-ondas) em um geral de 40 A. Nunca troque só o disjuntor: é preciso redimensionar cabo + proteção ou balancear em 220V!",
  },
  {
    id: "choque-lavadora",
    title: "Chamado 05 — Choque na Carcaça da Máquina de Lavar",
    clientQuote: "“Estou levando choque leve toda vez que encosto na carcaça metálica da máquina de lavar!”",
    difficulty: "Avançado",
    circuitLabel: "C5 — Área de Serviço",
    breakerInitiallyOn: true,
    hotspots: [
      { id: "qdc-pe", label: "Barramento Terra PE (QDC)", x: 115, y: 165, zone: "qdc", isLiveWhenBreakerOn: false, vacOn: "0.0 V~", vacOff: "0.0 V~", ohmOff: "0.3 Ω", contOff: "🔊 BIPE", clampOn: "0.0 A", detectorOn: "Sem tensão" },
      { id: "outlet-pe", label: "Pino Central Terra da Tomada", x: 380, y: 145, zone: "room", isLiveWhenBreakerOn: false, vacOn: "0.0 V~", vacOff: "0.0 V~", ohmOff: "OL (TERRA DESCONECTADO!)", contOff: "Sem bipe (Aberto!)", clampOn: "0.0 A", detectorOn: "Sem tensão", isFaultPoint: true },
      { id: "washer-body", label: "Carcaça Metálica Lavadora", x: 475, y: 220, zone: "room", isLiveWhenBreakerOn: true, vacOn: "68.5 V~ (FUGA NA CARCAÇA!)", vacOff: "0.0 V~", ohmOff: "OL", contOff: "Sem bipe", clampOn: "0.0 A", detectorOn: "⚡ TENSÃO NA CARCAÇA!" },
    ],
    causeOptions: [
      { id: "no-ground", label: "Ausência de aterramento (PE aberto) na tomada somada à fuga na lavadora e falta de DR" },
      { id: "phase-drop", label: "Queda de tensão no poste da rua" },
      { id: "bulb", label: "Lâmpada queimada na lavanderia" },
    ],
    correctCauseId: "no-ground",
    repairOptions: [
      { id: "fix-pe-dr", label: "Desligar circuito, conectar condutor Terra PE contínuo ao BEP, instalar IDR 30mA e encaminhar lavadora p/ revisão" },
      { id: "jumper-n", label: "Fazer jumper ligando o pino terra no fio neutro dentro da tomada" },
    ],
    correctRepairId: "fix-pe-dr",
    technicalDebrief: "68,5V na carcaça + pino terra aberto (OL) explicam o choque! Jamais faça 'terra no neutro': conecte condutor PE verdadeiro ao barramento de aterramento e proteja a área de serviço com DR 30mA.",
  },
  {
    id: "curto-sala",
    title: "Chamado 06 — Estalo e Disjuntor de Iluminação Não Para Ligado",
    clientQuote: "“Deu um estalo na sala quando tentaram trocar a luminária e o disjuntor C1 desarma na hora!”",
    difficulty: "Avançado",
    circuitLabel: "C1 — Iluminação Sala 10A",
    breakerInitiallyOn: false,
    hotspots: [
      { id: "qdc-c1", label: "Saída Disjuntor C1 (10A)", x: 115, y: 160, zone: "qdc", isLiveWhenBreakerOn: true, vacOn: "DESARMA INSTANTÂNEO (CURTO!)", vacOff: "0.0 V~", ohmOff: "0.2 Ω (FASE-NEUTRO EM CURTO!)", contOff: "🔊 BIPE CONTÍNUO (CURTO!)", clampOn: "PICO >100A (TRIP)", detectorOn: "Sem tensão (Desarmado)" },
      { id: "jbox-sala", label: "Caixa de Passagem Luminária Sala", x: 435, y: 155, zone: "room", isLiveWhenBreakerOn: true, vacOn: "DESARMA INSTANTÂNEO!", vacOff: "0.0 V~", ohmOff: "0.2 Ω (FIOS DERRETIDOS/ENCOSTADOS!)", contOff: "🔊 BIPE (CURTO F-N!)", clampOn: "0.0 A", detectorOn: "Sem tensão (Desarmado)", isFaultPoint: true },
    ],
    causeOptions: [
      { id: "short-fn", label: "Curto-circuito franco Fase-Neutro na caixa de passagem da luminária (0,2 Ω / Bipe contínuo)" },
      { id: "overload-led", label: "Lâmpada LED de 9W causando sobrecarga no disjuntor de 10A" },
      { id: "low-v", label: "Subtensão na rede pública" },
    ],
    correctCauseId: "short-fn",
    repairOptions: [
      { id: "fix-short", label: "Manter C1 desligado e bloqueado, separar condutores em curto na caixa, isolar/substituir trecho com conectores e retestar em Ω" },
      { id: "hold-breaker", label: "Segurar a alavanca do disjuntor C1 para cima com fita isolante" },
    ],
    correctRepairId: "fix-short",
    technicalDebrief: "Com o disjuntor DESLIGADO, a leitura de 0,2 Ω (bipe contínuo) entre Fase e Neutro comprovou curto-circuito franco na caixa da luminária. Nunca force um disjuntor em curto!",
  },
];

export const FaultGameModule: React.FC = () => {
  const [caseIdx, setCaseIdx] = useState(0);
  const [tool, setTool] = useState<ToolId>("detector");
  const [multiScale, setMultiScale] = useState<MultiScale>("VAC");
  const [breakerOn, setBreakerOn] = useState(FAULT_CASES[0].breakerInitiallyOn);
  const [muted, setMuted] = useState(false);
  const [safetyScore, setSafetyScore] = useState(100);
  const [lcdText, setLcdText] = useState("Pronto para medição");
  const [alertBanner, setAlertBanner] = useState<{ type: "danger" | "info" | "success"; text: string } | null>(null);
  const [fieldLog, setFieldLog] = useState<string[]>([]);
  const [selectedCause, setSelectedCause] = useState("");
  const [selectedRepair, setSelectedRepair] = useState("");
  const [solved, setSolved] = useState(false);
  const [progress, setProgress] = useState<GameProgressMap>(loadGameProgress());

  const currentCase = FAULT_CASES[caseIdx];

  const loadCase = (idx: number) => {
    const c = FAULT_CASES[idx];
    setCaseIdx(idx);
    setBreakerOn(c.breakerInitiallyOn);
    setTool("detector");
    setMultiScale("VAC");
    setSafetyScore(100);
    setLcdText("Pronto para medição");
    setAlertBanner(null);
    setFieldLog([]);
    setSelectedCause("");
    setSelectedRepair("");
    setSolved(false);
    playSound("click", muted);
  };

  const toggleBreaker = () => {
    const next = !breakerOn;
    setBreakerOn(next);
    playSound("breaker", muted);
    setFieldLog((prev) => [`[QDC] Disjuntor (${currentCase.circuitLabel}) → ${next ? "LIGADO" : "DESLIGADO (Seguro)"}`, ...prev]);
  };

  const inspectHotspot = (hs: HotspotDef) => {
    const isLive = breakerOn && hs.isLiveWhenBreakerOn;

    if (tool === "repair") {
      if (isLive) {
        playSound("buzz", muted);
        setSafetyScore((s) => Math.max(0, s - 30));
        setAlertBanner({
          type: "danger",
          text: `VIOLAÇÃO NR-10 (-30 pts)! Você tentou mexer em "${hs.label}" com o circuito ENERGIZADO! Desligue o disjuntor no QDC primeiro.`,
        });
        setFieldLog((prev) => [`[NR-10 ERRO] Tentativa de toque energizado em ${hs.label}`, ...prev]);
        return;
      }
      playSound("click", muted);
      setLcdText(`Inspeção segura em ${hs.label}`);
      setAlertBanner({
        type: "info",
        text: hs.isFaultPoint
          ? `Inspeção visual segura (sem energia) em ${hs.label}: defeito físico confirmado neste ponto! Selecione a Causa Raiz e execute o Reparo abaixo.`
          : `Inspeção visual segura em ${hs.label}: conexões aparentam integridade. Continue testando outros pontos.`,
      });
      setFieldLog((prev) => [`[Inspeção Segura] ${hs.label}: ${hs.isFaultPoint ? "DEFEITO VISUAL ENCONTRADO!" : "Sem avaria visível"}`, ...prev]);
      return;
    }

    if (tool === "detector") {
      const val = isLive ? hs.detectorOn : "Sem tensão (0V)";
      playSound(isLive ? "beep" : "click", muted);
      setLcdText(val);
      setAlertBanner({ type: "info", text: `Detector em ${hs.label}: ${val}` });
      setFieldLog((prev) => [`[Detector] ${hs.label} → ${val}`, ...prev]);
      return;
    }

    if (tool === "clamp") {
      const val = breakerOn ? hs.clampOn : "0.0 A (Desligado)";
      playSound("click", muted);
      setLcdText(val);
      setAlertBanner({ type: "info", text: `Alicate Amperímetro em ${hs.label}: ${val}` });
      setFieldLog((prev) => [`[Alicate A~] ${hs.label} → ${val}`, ...prev]);
      return;
    }

    // Multimeter with scale safety enforcement!
    if (multiScale === "VAC") {
      const val = breakerOn ? hs.vacOn : hs.vacOff;
      playSound("click", muted);
      setLcdText(val);
      setAlertBanner({ type: "info", text: `Multímetro (V~) em ${hs.label}: ${val}` });
      setFieldLog((prev) => [`[Multímetro V~] ${hs.label} → ${val}`, ...prev]);
    } else {
      if (isLive) {
        playSound("buzz", muted);
        setSafetyScore((s) => Math.max(0, s - 25));
        setLcdText("ERR! CIRCUITO VIVO!");
        setAlertBanner({
          type: "danger",
          text: `PERIGO NR-10 (-25 pts)! Você selecionou ${multiScale === "OHM" ? "Resistência (Ω)" : "Continuidade (🔊)"} em "${hs.label}" ENERGIZADO! Risco de arco elétrico e queima do multímetro. Desligue o disjuntor antes!`,
        });
        setFieldLog((prev) => [`[ERRO INSTRUMENTO] ${multiScale} em ponto energizado (${hs.label})`, ...prev]);
        return;
      }
      const val = multiScale === "OHM" ? hs.ohmOff : hs.contOff;
      playSound(val.includes("BIPE") ? "beep" : "click", muted);
      setLcdText(val);
      setAlertBanner({ type: "info", text: `Multímetro (${multiScale}) em ${hs.label}: ${val}` });
      setFieldLog((prev) => [`[Multímetro ${multiScale}] ${hs.label} → ${val}`, ...prev]);
    }
  };

  const handleSubmitRepair = async () => {
    if (breakerOn) {
      playSound("buzz", muted);
      setSafetyScore((s) => Math.max(0, s - 25));
      setAlertBanner({
        type: "danger",
        text: "PARE! Violação NR-10 (-25 pts): Você tentou executar o reparo com o disjuntor LIGADO! Desligue o disjuntor no QDC antes de concluir o reparo.",
      });
      return;
    }

    if (selectedCause !== currentCase.correctCauseId || selectedRepair !== currentCase.correctRepairId) {
      playSound("buzz", muted);
      setAlertBanner({
        type: "danger",
        text: "Diagnóstico ou procedimento de reparo incorreto! Revise as medições no seu Caderno de Campo e tente novamente.",
      });
      return;
    }

    playSound("victory", muted);
    setSolved(true);
    const stars = safetyScore >= 95 ? 3 : safetyScore >= 75 ? 2 : 1;
    setAlertBanner({
      type: "success",
      text: `CHAMADO RESOLVIDO COM SEGURANÇA! Nota NR-10: ${safetyScore}% (${stars} estrela(s) • +${stars * 80} XP)`,
    });
    const updated = await saveFaultCaseResult(currentCase.id, stars, safetyScore);
    setProgress(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
            <SearchCode className="w-4 h-4" /> Simulador Realista de Campo • NR-10
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Jogo: Caça-Defeitos em Campo
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Atenda 6 chamados reais de clientes usando Detector de Tensão, Multímetro (V~/Ω/🔊), Alicate Amperímetro e Manobra NR-10 no QDC!
          </p>
        </div>
        <div className="flex items-center gap-2 self-start">
          <button
            onClick={() => setMuted((m) => !m)}
            className="p-2.5 rounded-xl bg-[#14181F] border border-zinc-800 text-zinc-300 hover:text-yellow-400 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => loadCase(caseIdx)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reiniciar Chamado
          </button>
        </div>
      </div>

      {/* Case Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {FAULT_CASES.map((fc, idx) => {
          const saved = progress.faultCases[fc.id];
          return (
            <button
              key={fc.id}
              onClick={() => loadCase(idx)}
              className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                caseIdx === idx
                  ? "bg-yellow-400/15 border-yellow-400 text-white"
                  : "bg-[#14181F] border-zinc-800 text-zinc-300 hover:border-zinc-600"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-yellow-400">#{idx + 1}</span>
                <div className="flex gap-0.5">
                  {[1, 2, 3].map((s) => (
                    <Star key={s} className={`w-2.5 h-2.5 ${(saved?.stars ?? 0) >= s ? "text-yellow-400 fill-yellow-400" : "text-zinc-700"}`} />
                  ))}
                </div>
              </div>
              <p className="text-[11px] font-bold mt-1 line-clamp-2">{fc.title.replace(/^Chamado \d+ — /, "")}</p>
            </button>
          );
        })}
      </div>

      {/* Client Callout Banner */}
      <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase text-yellow-400">
            {currentCase.title} • {currentCase.difficulty}
          </span>
          <p className="text-sm sm:text-base font-semibold text-white mt-0.5">{currentCase.clientQuote}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="px-3 py-1.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-xs">
            <span className="text-zinc-400">Segurança NR-10: </span>
            <strong className={`font-mono ${safetyScore >= 80 ? "text-emerald-400" : "text-red-400"}`}>{safetyScore}%</strong>
          </div>
          <button
            onClick={toggleBreaker}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
              breakerOn
                ? "bg-red-500/20 border-red-500 text-red-300 hover:bg-red-500/30"
                : "bg-emerald-500/20 border-emerald-500 text-emerald-300 hover:bg-emerald-500/30"
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            {breakerOn ? "Disjuntor: LIGADO" : "Disjuntor: DESLIGADO"}
          </button>
        </div>
      </div>

      {alertBanner && (
        <div
          className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 ${
            alertBanner.type === "danger"
              ? "bg-red-950/60 border-red-500 text-red-100"
              : alertBanner.type === "success"
              ? "bg-emerald-950/60 border-emerald-500 text-emerald-100"
              : "bg-sky-950/50 border-sky-500/50 text-sky-100"
          }`}
        >
          {alertBanner.type === "danger" ? (
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          )}
          <span>{alertBanner.text}</span>
        </div>
      )}

      {/* Interactive Toolbelt + Scene */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-4">
          {/* Toolbelt */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "detector", label: "🔦 Detector Tensão" },
                  { id: "multimeter", label: "📟 Multímetro" },
                  { id: "clamp", label: "🧲 Alicate Amp." },
                  { id: "repair", label: "🔧 Inspecionar / Abrir" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      playSound("click", muted);
                      setTool(t.id as ToolId);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      tool === t.id ? "bg-yellow-400 text-black border-yellow-400" : "bg-[#0B0D10] text-zinc-300 border-zinc-800"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {tool === "multimeter" && (
                <div className="flex items-center gap-1 bg-[#0B0D10] p-1 rounded-xl border border-zinc-800">
                  <span className="text-[10px] text-zinc-400 px-1.5">Escala:</span>
                  {(["VAC", "OHM", "CONT"] as MultiScale[]).map((sc) => (
                    <button
                      key={sc}
                      onClick={() => {
                        playSound("click", muted);
                        setMultiScale(sc);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                        multiScale === sc ? "bg-sky-400 text-black" : "text-zinc-300 hover:text-white"
                      }`}
                    >
                      {sc === "VAC" ? "V~" : sc === "OHM" ? "Ω" : "🔊 Bipe"}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Live Instrument LCD */}
            <div className="p-3 rounded-xl bg-[#101E17] border-2 border-emerald-700/60 flex items-center justify-between font-mono">
              <span className="text-[11px] text-emerald-400/80 uppercase">
                VISOR ({tool === "multimeter" ? `MULTÍMETRO ${multiScale}` : tool.toUpperCase()})
              </span>
              <span className="text-sm sm:text-base font-extrabold text-emerald-300">{lcdText}</span>
            </div>
          </div>

          {/* Interactive SVG Field Inspection Scene (QDC + Room) */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2">
            <p className="text-xs text-zinc-400">
              Clique nos <strong className="text-yellow-400">pontos amarelos pulsantes</strong> abaixo para encostar a ponta de prova / instrumento selecionado:
            </p>
            <svg viewBox="0 0 600 300" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
              {/* Left Zone: QDC */}
              <rect x="20" y="20" width="195" height="260" rx="12" fill="#14181F" stroke="#3F3F46" strokeWidth="2" />
              <text x="117" y="45" fill="#FACC15" fontSize="12" fontWeight="800" textAnchor="middle">QUADRO QDC</text>
              <text x="117" y="64" fill={breakerOn ? "#EF4444" : "#22C55E"} fontSize="10" fontWeight="700" textAnchor="middle">
                {breakerOn ? "⚡ ENERGIZADO" : "✓ DESENERGIZADO"}
              </text>
              <rect x="65" y="88" width="104" height="160" rx="8" fill="#0B0D10" stroke="#27272A" />

              {/* Conduit connecting QDC to Room */}
              <line x1="215" y1="150" x2="295" y2="150" stroke={breakerOn ? "#FACC15" : "#52525B"} strokeWidth="4" strokeDasharray="8 5" />

              {/* Right Zone: Room */}
              <rect x="295" y="20" width="285" height="260" rx="12" fill="#14181F" stroke="#3F3F46" strokeWidth="2" />
              <text x="437" y="45" fill="#38BDF8" fontSize="12" fontWeight="800" textAnchor="middle">AMBIENTE DO CLIENTE</text>
              <text x="437" y="64" fill="#A1A1AA" fontSize="10" textAnchor="middle">{currentCase.circuitLabel}</text>

              {/* Clickable Hotspots */}
              {currentCase.hotspots.map((hs) => (
                <g key={hs.id} onClick={() => inspectHotspot(hs)} className="cursor-pointer group">
                  <circle cx={hs.x} cy={hs.y} r="22" fill="#FACC15" fillOpacity="0.16" stroke="#FACC15" strokeWidth="2" />
                  <circle cx={hs.x} cy={hs.y} r="7" fill="#FACC15" />
                  <rect x={hs.x - 75} y={hs.y + 24} width="150" height="20" rx="5" fill="#0B0D10" stroke="#27272A" />
                  <text x={hs.x} y={hs.y + 37} fill="#FFFFFF" fontSize="9.5" fontWeight="700" textAnchor="middle">
                    {hs.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Right: Field Notebook + Diagnosis & Safe Repair */}
        <div className="lg:col-span-4 space-y-4">
          {/* Field Notebook */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2">
            <h3 className="text-xs font-bold text-yellow-400 uppercase flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4" /> Caderno de Medições ({fieldLog.length})
            </h3>
            <div className="space-y-1.5 max-h-40 overflow-y-auto text-[11px] font-mono">
              {fieldLog.length === 0 ? (
                <p className="text-zinc-500">Nenhuma medição feita ainda. Teste os pontos no desenho!</p>
              ) : (
                fieldLog.map((entry, idx) => (
                  <p key={idx} className="p-2 rounded-lg bg-[#0B0D10] border border-zinc-800 text-zinc-300">
                    {entry}
                  </p>
                ))
              )}
            </div>
          </div>

          {/* Diagnosis & Repair */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <h3 className="text-xs font-bold text-sky-400 uppercase flex items-center gap-1.5">
              <Wrench className="w-4 h-4" /> Diagnóstico & Reparo Seguro
            </h3>

            {solved ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/50 space-y-1.5">
                  <p className="text-sm font-extrabold text-emerald-300 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-yellow-400" /> Defeito Corrigido!
                  </p>
                  <p className="text-xs text-emerald-100 leading-relaxed">{currentCase.technicalDebrief}</p>
                </div>
                {caseIdx < FAULT_CASES.length - 1 && (
                  <button
                    onClick={() => loadCase(caseIdx + 1)}
                    className="w-full py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold text-xs cursor-pointer"
                  >
                    Próximo Chamado em Campo →
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-zinc-300">1. Qual é a Causa Raiz?</p>
                  {currentCase.causeOptions.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setSelectedCause(opt.id)}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                        selectedCause === opt.id
                          ? "bg-yellow-400/15 border-yellow-400 text-white font-semibold"
                          : "bg-[#0B0D10] border-zinc-800 text-zinc-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-zinc-300">2. Qual procedimento de reparo executar? (Lembre-se da NR-10!)</p>
                  {currentCase.repairOptions.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setSelectedRepair(opt.id)}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                        selectedRepair === opt.id
                          ? "bg-sky-400/15 border-sky-400 text-white font-semibold"
                          : "bg-[#0B0D10] border-zinc-800 text-zinc-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleSubmitRepair}
                  disabled={!selectedCause || !selectedRepair}
                  className="w-full py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold text-xs cursor-pointer disabled:opacity-40"
                >
                  Executar Reparo & Validar Chamado
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
