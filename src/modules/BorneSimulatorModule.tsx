import React, { useEffect, useState } from "react";
import {
  Wrench,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  ZoomIn,
  ZoomOut,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  Award,
  RotateCcw,
} from "lucide-react";
import { playSound } from "../lib/sound";
import { loadGameProgress, saveBorneSimCompleted } from "../lib/storage";
import type { GameProgressMap } from "../types";

type InstallId = "tomada" | "interruptor" | "eletroduto" | "qdc";
type WorkbenchTool = "multimetro" | "guia" | "decapador" | "chave1000v" | "fita";
type WireChoice = "fase" | "neutro" | "terra" | "retorno";

interface DemoStep {
  title: string;
  tool: WorkbenchTool;
  toolLabel: string;
  why: string;
  commonMistake: string;
  highlightBorne?: string;
}

interface PracticeTarget {
  id: string;
  label: string;
  expectedTool: WorkbenchTool;
  expectedWire?: WireChoice;
  x: number;
  y: number;
  successMsg: string;
  wrongWireMsg: string;
}

interface InstallationDef {
  id: InstallId;
  badge: string;
  title: string;
  subtitle: string;
  xp: number;
  steps: DemoStep[];
  practiceTargets: PracticeTarget[];
}

const TOOL_OPTIONS: { id: WorkbenchTool; label: string; short: string }[] = [
  { id: "multimetro", label: "📟 Multímetro Digital", short: "Multímetro" },
  { id: "guia", label: "🧵 Guia Passa-Fio", short: "Guia" },
  { id: "fita", label: "🖤 Fita Isolante", short: "Fita" },
  { id: "decapador", label: "✂️ Alicate Decapador", short: "Decapador" },
  { id: "chave1000v", label: "🪛 Chave Isolada 1000V", short: "Chave 1000V" },
];

const WIRE_OPTIONS: { id: WireChoice; label: string; hex: string }[] = [
  { id: "fase", label: "Fase (Preto)", hex: "#EF4444" },
  { id: "neutro", label: "Neutro (Azul-claro)", hex: "#38BDF8" },
  { id: "terra", label: "Terra PE (Verde/Amarelo)", hex: "#22C55E" },
  { id: "retorno", label: "Retorno (Amarelo)", hex: "#FACC15" },
];

const INSTALLATIONS: InstallationDef[] = [
  {
    id: "tomada",
    badge: "PRÁTICA 01 • NBR 14136",
    title: "Tomada 10A/20A Borne por Borne",
    subtitle: "NR-10 → Passagem no conduíte → Decapagem 10mm → Polaridade N / ⏚ / F → Aperto 1000V → Teste 127V.",
    xp: 120,
    steps: [
      {
        title: "1. Desligar Disjuntor e Testar 0,0 V~ (NR-10)",
        tool: "multimetro",
        toolLabel: "Multímetro Digital (Escala V~)",
        why: "Nunca confie apenas em baixar a alavanca do disjuntor — confirme 0,0 V~ entre Fase-Neutro e Fase-Terra antes de tocar nos cabos.",
        commonMistake: "Usar caneta teste com bateria fraca ou esquecer de testar antes de abrir a caixa 4x2.",
      },
      {
        title: "2. Passar os 3 Cabos (2,5 mm²) pelo Eletroduto",
        tool: "guia",
        toolLabel: "Guia Passa-Fio de Nylon",
        why: "A guia puxa simultaneamente Fase (preto/vermelho), Neutro (azul-claro) e Terra (verde/amarelo) deixando 15 cm de sobra na caixa 4x2.",
        commonMistake: "Esquecer o fio Terra (PE) ou usar fio 1,5 mm² em circuito de tomadas (proibido pela NBR 5410).",
      },
      {
        title: "3. Decapar Exatos 10 mm com Alicate Decapador",
        tool: "decapador",
        toolLabel: "Alicate Decapador Calibrado",
        why: "Remove exatamente 10 mm de isolação PVC expondo os filamentos de cobre brilhantes sem cortar nenhum fiozinho.",
        commonMistake: "Decapar demais (deixa cobre nu fora do borne!) ou usar estilete cortando filamentos.",
      },
      {
        title: "4. Conectar NEUTRO (Azul) no Borne Esquerdo (N)",
        tool: "chave1000v",
        toolLabel: "Chave Philips Isolada 1000V",
        why: "Olhando a tomada de frente com o pino terra abaixo, o Neutro azul-claro vai sempre no borne esquerdo (N). Aperte firme!",
        commonMistake: "Inverter Fase e Neutro ou deixar parafuso mal apertado gerando aquecimento.",
        highlightBorne: "N",
      },
      {
        title: "5. Conectar TERRA (Verde/Amarelo) no Centro (⏚) e FASE à Direita (F)",
        tool: "chave1000v",
        toolLabel: "Chave Philips Isolada 1000V",
        why: "O pino central recebe o condutor Terra (PE) e o borne direito recebe a Fase. Faça o 'teste do puxão leve' em cada fio!",
        commonMistake: "Fazer jumper ligando Neutro no Terra (aterramento falso — perigoso e proibido!).",
        highlightBorne: "F",
      },
      {
        title: "6. Fixar Espelho, Religar Disjuntor e Testar 127V!",
        tool: "multimetro",
        toolLabel: "Multímetro Digital (V~)",
        why: "Confirme as 3 leituras de entrega: F–N ≈ 127V, F–T ≈ 127V e N–T ≈ 0V. Tomada pronta e segura!",
        commonMistake: "Entregar tomada sem validar polaridade e continuidade do aterramento.",
      },
    ],
    practiceTargets: [
      {
        id: "t-n",
        label: "Borne Esquerdo (N)",
        expectedTool: "chave1000v",
        expectedWire: "neutro",
        x: 205,
        y: 192,
        successMsg: "Perfeito! Neutro (Azul-claro) conectado e apertado no borne esquerdo (N)!",
        wrongWireMsg: "Atenção à NBR 14136! Com o terra abaixo, o borne ESQUERDO recebe o NEUTRO (Azul-claro) apertado com a Chave 1000V.",
      },
      {
        id: "t-pe",
        label: "Borne Central Terra (⏚)",
        expectedTool: "chave1000v",
        expectedWire: "terra",
        x: 310,
        y: 235,
        successMsg: "Excelente! Condutor Terra PE (Verde/Amarelo) firme no pino central (⏚)!",
        wrongWireMsg: "O borne CENTRAL inferior (⏚) é exclusivo do condutor TERRA (Verde/Amarelo) com Chave 1000V!",
      },
      {
        id: "t-f",
        label: "Borne Direito Fase (F)",
        expectedTool: "chave1000v",
        expectedWire: "fase",
        x: 415,
        y: 192,
        successMsg: "Show! Fase conectada e apertada no borne direito (F)!",
        wrongWireMsg: "O borne DIREITO recebe o condutor FASE apertado com a Chave Isolada 1000V!",
      },
      {
        id: "t-test",
        label: "Testar Tensão Final (127V~)",
        expectedTool: "multimetro",
        x: 310,
        y: 118,
        successMsg: "Leitura aprovada: F–N = 127,2 V~ | F–T = 127,0 V~ | N–T = 0,1 V~. Tomada certificada!",
        wrongWireMsg: "Para validar a tomada finalizada, selecione o Multímetro Digital e toque nos furos frontais!",
      },
    ],
  },
  {
    id: "interruptor",
    badge: "PRÁTICA 02 • ILUMINAÇÃO SEGURA",
    title: "Interruptor Simples + Lâmpada na Fase",
    subtitle: "Fase no borne central (C), Retorno no fundo do soquete e Neutro direto na rosca lateral.",
    xp: 120,
    steps: [
      {
        title: "1. Passar Fase (1,5mm²), Retorno (Amarelo) e Neutro (Azul)",
        tool: "guia",
        toolLabel: "Guia Passa-Fio",
        why: "O Neutro vai direto do QDC até a caixa octogonal no teto. A Fase desce até a caixa 4x2 do interruptor e sobe como Retorno até a lâmpada.",
        commonMistake: "Descer o Neutro para o interruptor em vez da Fase.",
      },
      {
        title: "2. Decapar 10 mm nos Cabos de 1,5 mm²",
        tool: "decapador",
        toolLabel: "Alicate Decapador (Furo 1,5 mm²)",
        why: "Garante cobre limpo e inteiro para encaixe nos bornes do interruptor e do receptáculo.",
        commonMistake: "Deixar cobre exposto encostando na caixinha metálica ou no parafuso vizinho.",
      },
      {
        title: "3. Ligar FASE no Borne Central (C) do Interruptor",
        tool: "chave1000v",
        toolLabel: "Chave Isolada 1000V",
        why: "Seccionar a Fase garante que o bocal da lâmpada fique 100% sem energia quando o interruptor estiver desligado.",
        commonMistake: "Interromper o Neutro (causa choque ao trocar lâmpada e LED piscando apagado!).",
      },
      {
        title: "4. Ligar RETORNO no Borne Lateral → Pino Central do Soquete",
        tool: "chave1000v",
        toolLabel: "Chave Isolada 1000V",
        why: "No soquete (receptáculo E27), o Retorno DEVE ir no contato central do fundo, onde o dedo não alcança facilmente.",
        commonMistake: "Ligar o Retorno na rosca lateral da lâmpada (aumenta risco de choque ao rosquear!).",
      },
      {
        title: "5. Ligar NEUTRO na Rosca Lateral e Testar Acionamento!",
        tool: "multimetro",
        toolLabel: "Multímetro + Teste de Lâmpada",
        why: "Com o Neutro na rosca lateral e o Retorno no fundo, a lâmpada acende firme ao ligar e fica 0,0 V~ ao apagar!",
        commonMistake: "Misturar iluminação no mesmo disjuntor das tomadas da cozinha.",
      },
    ],
    practiceTargets: [
      {
        id: "i-fase",
        label: "Borne Central (C) Interruptor",
        expectedTool: "chave1000v",
        expectedWire: "fase",
        x: 165,
        y: 195,
        successMsg: "Correto! FASE conectada no borne central (C) do interruptor!",
        wrongWireMsg: "O borne central (C) do interruptor SEMPRE recebe a FASE (aperte com Chave 1000V)!",
      },
      {
        id: "i-ret",
        label: "Borne Lateral (R) Interruptor",
        expectedTool: "chave1000v",
        expectedWire: "retorno",
        x: 235,
        y: 195,
        successMsg: "Perfeito! Fio RETORNO (Amarelo) conectado na saída do interruptor!",
        wrongWireMsg: "O borne lateral do interruptor leva o fio RETORNO (Amarelo) até a lâmpada!",
      },
      {
        id: "i-sock-center",
        label: "Pino Central do Fundo do Soquete",
        expectedTool: "chave1000v",
        expectedWire: "retorno",
        x: 455,
        y: 165,
        successMsg: "Excelente! Retorno ligado no contato central do fundo do soquete (segurança máxima)!",
        wrongWireMsg: "O contato central do fundo do soquete deve receber o RETORNO (Amarelo)!",
      },
      {
        id: "i-sock-side",
        label: "Rosca Lateral do Soquete",
        expectedTool: "chave1000v",
        expectedWire: "neutro",
        x: 505,
        y: 210,
        successMsg: "Circuito de iluminação completo! Lâmpada acende com 100% de segurança NBR 5410!",
        wrongWireMsg: "A rosca lateral do soquete recebe o NEUTRO (Azul-claro) direto do QDC!",
      },
    ],
  },
  {
    id: "eletroduto",
    badge: "PRÁTICA 03 • TÉCNICA REAL DE OBRA",
    title: "Passagem de Cabos com Guia Passa-Fio",
    subtitle: "Corte de parede real: inserir guia de nylon → amarração em escadinha → puxada suave → 15 cm de sobra.",
    xp: 120,
    steps: [
      {
        title: "1. Inserir Guia Passa-Fio da Caixa 4x2 até o QDC/Teto",
        tool: "guia",
        toolLabel: "Guia Passa-Fio de Nylon com Mola",
        why: "A ponta flexível com mola vence curvas de 90° no eletroduto corrugado sem travar nas ranhuras.",
        commonMistake: "Tentar empurrar cabos flexíveis soltos sem guia (eles dobram e travam na primeira curva).",
      },
      {
        title: "2. Amarração Profissional em 'Escadinha' com Fita Isolante",
        tool: "fita",
        toolLabel: "Fita Isolante Antichama",
        why: "Desencontrar as pontas dos 3 cabos de 3 em 3 cm e envolver em formato cônico impede que formem um 'caroço' na curva.",
        commonMistake: "Amarrar todas as pontas juntas no mesmo ponto — enrosca no meio da laje!",
      },
      {
        title: "3. Puxar com Suavidade Respeitando Ocupação Máx. 40%",
        tool: "guia",
        toolLabel: "Puxada Coordenada (Guia + Alimentação)",
        why: "Puxar reto sem torcer evita rasgar a isolação PVC. Máximo de 40% de ocupação para 3+ fios (NBR 5410).",
        commonMistake: "Usar óleo de cozinha ou graxa (corrói o PVC!). Se precisar lubrificar, use apenas gel lubrificante próprio para cabos.",
      },
      {
        title: "4. Deixar 15 cm de Sobra Técnica em Cada Caixa",
        tool: "decapador",
        toolLabel: "Corte e Sobra Técnica (15 cm)",
        why: "Dobre 15 cm de sobra em sanfona dentro da caixa 4x2 — garante facilidade na montagem e em trocas futuras.",
        commonMistake: "Cortar os fios curtos rentes à parede, impossibilitando futuras manutenções.",
      },
      {
        title: "5. Identificar Circuitos e Conferir Continuidade",
        tool: "multimetro",
        toolLabel: "Multímetro (Continuidade 🔊)",
        why: "Com tudo desenergizado, confirme que nenhum cabo rompeu durante a passagem.",
        commonMistake: "Passar vários circuitos da mesma cor sem identificar qual pertence a qual disjuntor.",
      },
    ],
    practiceTargets: [
      {
        id: "e-guia",
        label: "1. Passar Guia na Curva do Conduíte",
        expectedTool: "guia",
        x: 245,
        y: 125,
        successMsg: "Guia passa-fio atravessou a curva do eletroduto corrugado até o QDC!",
        wrongWireMsg: "Selecione a Guia Passa-Fio para percorrer o eletroduto corrugado!",
      },
      {
        id: "e-escadinha",
        label: "2. Amarrar Cabos em 'Escadinha'",
        expectedTool: "fita",
        x: 470,
        y: 125,
        successMsg: "Ponta cônica em escadinha pronta com fita isolante — não vai enroscar na curva!",
        wrongWireMsg: "Selecione a Fita Isolante para fazer a amarração cônica em escadinha na ponta da guia!",
      },
      {
        id: "e-sobra",
        label: "3. Puxar e Deixar 15 cm na Caixa 4x2",
        expectedTool: "decapador",
        x: 135,
        y: 235,
        successMsg: "Cabos puxados com folga técnica de 15 cm na caixa 4x2 e 40% de ocupação respeitada!",
        wrongWireMsg: "Use o Alicate Decapador/Corte na caixa 4x2 para deixar a sobra técnica de 15 cm!",
      },
    ],
  },
  {
    id: "qdc",
    badge: "PRÁTICA 04 • QUADRO PROFISSIONAL",
    title: "QDC Completo Borne por Borne (Geral + DPS + IDR)",
    subtitle: "Trilho DIN 35mm, DPS no Terra PE, Neutro isolado pós-IDR, barramento pente e teste do botão 'T'.",
    xp: 160,
    steps: [
      {
        title: "1. Conferir Entrada Desenergizada no Medidor (NR-10)",
        tool: "multimetro",
        toolLabel: "Multímetro Digital (V~)",
        why: "Toda montagem de QDC exige ramal de entrada desligado e bloqueado no padrão da rua, confirmado em 0,0 V~.",
        commonMistake: "Tentar encaixar barramento pente ou apertar disjuntor geral com o cabo do medidor vivo!",
      },
      {
        title: "2. Conectar Entrada (Fase) no Disjuntor Geral",
        tool: "chave1000v",
        toolLabel: "Chave Isolada 1000V",
        why: "O Disjuntor Geral é a primeira barreira de corte e proteção do quadro inteiro.",
        commonMistake: "Não usar terminal tubular ilhós nos cabos de 6 mm² / 10 mm².",
      },
      {
        title: "3. Conectar DPS Classe II ao Barramento Terra (PE)",
        tool: "chave1000v",
        toolLabel: "Chave Isolada 1000V",
        why: "O DPS desvia picos de raios para o barramento verde PE com cabos curtos (máx. 50 cm somados).",
        commonMistake: "Instalar DPS sem fio terra — fica totalmente inútil contra surtos!",
      },
      {
        title: "4. Ligar IDR 30mA → Barramento de Neutro Pós-DR (Azul)",
        tool: "chave1000v",
        toolLabel: "Chave Isolada 1000V",
        why: "REGRA DE OURO: Fase e Neutro entram no IDR; o Neutro que sai vai para um barramento azul EXCLUSIVO pós-DR!",
        commonMistake: "Misturar Neutro de antes do IDR com Neutro de depois (faz o IDR desarmar instantaneamente!).",
      },
      {
        title: "5. Alimentar Circuitos C1 (10A), C2 (20A) e C3 (32A)",
        tool: "chave1000v",
        toolLabel: "Chave Isolada 1000V + Barramento Pente",
        why: "O barramento pente distribui a fase limpa da saída do IDR para todos os disjuntores parciais com aperto uniforme.",
        commonMistake: "Fazer 'pontes' de fio solto sem barramento ou esquecer de etiquetar C1, C2 e C3.",
      },
      {
        title: "6. Energizar, Medir Tensões e Testar o Botão 'T' do IDR!",
        tool: "multimetro",
        toolLabel: "Multímetro + Teste Botão 'T'",
        why: "Pressionar 'T' deve desarmar o IDR na hora, comprovando proteção mecânica contra choques!",
        commonMistake: "Entregar o quadro sem testar o disparo do IDR.",
      },
    ],
    practiceTargets: [
      {
        id: "q-geral",
        label: "Entrada Disjuntor Geral",
        expectedTool: "chave1000v",
        expectedWire: "fase",
        x: 112,
        y: 158,
        successMsg: "Fase principal conectada e torqueada no Disjuntor Geral!",
        wrongWireMsg: "Conecte o condutor FASE na entrada do Disjuntor Geral usando a Chave 1000V!",
      },
      {
        id: "q-dps",
        label: "Saída DPS → Barramento PE",
        expectedTool: "chave1000v",
        expectedWire: "terra",
        x: 205,
        y: 158,
        successMsg: "DPS Classe II aterrado corretamente no Barramento PE Verde!",
        wrongWireMsg: "A saída inferior do DPS deve ser ligada ao condutor TERRA (Verde/Amarelo) com Chave 1000V!",
      },
      {
        id: "q-idr-n",
        label: "Saída Neutro do IDR → Barramento Azul",
        expectedTool: "chave1000v",
        expectedWire: "neutro",
        x: 315,
        y: 158,
        successMsg: "Regra de ouro respeitada! Neutro Pós-IDR isolado no Barramento Azul!",
        wrongWireMsg: "O borne N do IDR alimenta o Barramento Azul EXCLUSIVO usando condutor NEUTRO (Azul-claro)!",
      },
      {
        id: "q-circ",
        label: "Circuitos C1/C2/C3 (Saída Pente)",
        expectedTool: "chave1000v",
        expectedWire: "fase",
        x: 455,
        y: 158,
        successMsg: "Disjuntores parciais C1 (10A), C2 (20A) e C3 (32A) apertados e etiquetados!",
        wrongWireMsg: "Conecte as FASES dos circuitos nos disjuntores parciais com a Chave 1000V!",
      },
      {
        id: "q-test",
        label: "Validar QDC + Testar Botão 'T'",
        expectedTool: "multimetro",
        x: 315,
        y: 235,
        successMsg: "QDC 100% aprovado! Tensões validadas e IDR desarmou perfeitamente no botão 'T'!",
        wrongWireMsg: "Selecione o Multímetro Digital para validar as tensões finais e o disparo do IDR!",
      },
    ],
  },
];

export const BorneSimulatorModule: React.FC = () => {
  const [installId, setInstallId] = useState<InstallId>("tomada");
  const [mode, setMode] = useState<"demo" | "practice">("demo");
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [muted, setMuted] = useState(false);

  // Practice mode state
  const [activeTool, setActiveTool] = useState<WorkbenchTool>("chave1000v");
  const [activeWire, setActiveWire] = useState<WireChoice>("neutro");
  const [doneTargets, setDoneTargets] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [progress, setProgress] = useState<GameProgressMap>(loadGameProgress());

  const inst = INSTALLATIONS.find((i) => i.id === installId) ?? INSTALLATIONS[0];
  const currentStep = inst.steps[stepIdx] ?? inst.steps[0];

  useEffect(() => {
    if (!autoPlay || mode !== "demo") return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= inst.steps.length - 1) {
          setAutoPlay(false);
          return prev;
        }
        playSound("click", muted);
        return prev + 1;
      });
    }, 3400);
    return () => clearInterval(timer);
  }, [autoPlay, mode, inst.steps.length, muted]);

  const selectInstallation = (id: InstallId) => {
    setInstallId(id);
    setStepIdx(0);
    setAutoPlay(false);
    setDoneTargets({});
    setFeedback(null);
    playSound("click", muted);
  };

  const handlePracticeClick = async (target: PracticeTarget) => {
    const toolOk = activeTool === target.expectedTool;
    const wireOk = !target.expectedWire || activeWire === target.expectedWire;

    if (!toolOk || !wireOk) {
      playSound("buzz", muted);
      setFeedback({ type: "err", text: target.wrongWireMsg });
      return;
    }

    playSound(target.expectedTool === "multimetro" ? "beep" : "breaker", muted);
    const nextDone = { ...doneTargets, [target.id]: true };
    setDoneTargets(nextDone);
    setFeedback({ type: "ok", text: target.successMsg });

    const allDone = inst.practiceTargets.every((t) => nextDone[t.id]);
    if (allDone) {
      playSound("victory", muted);
      const updated = await saveBorneSimCompleted(inst.id, inst.xp);
      setProgress(updated);
    }
  };

  const practiceDoneCount = inst.practiceTargets.filter((t) => doneTargets[t.id]).length;
  const practiceComplete = practiceDoneCount === inst.practiceTargets.length;

  // Determine animated gloved hand + tool position in Demo Mode
  const demoHandPos = (() => {
    if (installId === "tomada") {
      if (stepIdx === 0 || stepIdx === 5) return { x: 310, y: 112 };
      if (stepIdx === 1) return { x: 115, y: 130 };
      if (stepIdx === 2) return { x: 205, y: 270 };
      if (stepIdx === 3) return { x: 205, y: 192 };
      return { x: 415, y: 192 };
    }
    if (installId === "interruptor") {
      if (stepIdx <= 1) return { x: 165, y: 250 };
      if (stepIdx === 2) return { x: 165, y: 195 };
      if (stepIdx === 3) return { x: 455, y: 165 };
      return { x: 505, y: 210 };
    }
    if (installId === "eletroduto") {
      if (stepIdx === 0) return { x: 245, y: 125 };
      if (stepIdx === 1) return { x: 470, y: 125 };
      if (stepIdx === 2) return { x: 310, y: 115 };
      return { x: 135, y: 235 };
    }
    // qdc
    if (stepIdx === 0) return { x: 112, y: 92 };
    if (stepIdx === 1) return { x: 112, y: 158 };
    if (stepIdx === 2) return { x: 205, y: 158 };
    if (stepIdx === 3) return { x: 315, y: 158 };
    if (stepIdx === 4) return { x: 455, y: 158 };
    return { x: 315, y: 235 };
  })();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
            <Wrench className="w-4 h-4" /> Bancada Hiper-Realista • Passo a Passo
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Simulador Borne por Borne
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Veja o eletricista animado executar cada detalhe com ferramentas reais e depois pratique você mesmo borne por borne!
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <button
            onClick={() => setMuted((m) => !m)}
            className="p-2.5 rounded-xl bg-[#14181F] border border-zinc-800 text-zinc-300 hover:text-yellow-400 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <div className="flex rounded-xl bg-[#14181F] border border-zinc-800 p-1">
            <button
              onClick={() => {
                setMode("demo");
                setFeedback(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                mode === "demo" ? "bg-yellow-400 text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              🎬 Demonstração
            </button>
            <button
              onClick={() => {
                setMode("practice");
                setAutoPlay(false);
                setFeedback(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                mode === "practice" ? "bg-yellow-400 text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              🛠️ Sua Vez (Prática)
            </button>
          </div>
        </div>
      </div>

      {/* 4 Installations Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {INSTALLATIONS.map((item) => {
          const completed = Boolean(progress.borneCompleted?.[item.id]?.completed);
          return (
            <button
              key={item.id}
              onClick={() => selectInstallation(item.id)}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                installId === item.id
                  ? "bg-yellow-400/15 border-yellow-400 text-white"
                  : "bg-[#14181F] border-zinc-800 text-zinc-300 hover:border-zinc-600"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold text-yellow-400">{item.badge}</span>
                {completed && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
              </div>
              <p className="text-xs sm:text-sm font-extrabold mt-1">{item.title}</p>
            </button>
          );
        })}
      </div>

      {/* Main Tablet-Friendly Two-Column Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Cinematic SVG Workbench */}
        <div className="lg:col-span-8 rounded-2xl bg-[#14181F] border border-zinc-800 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-800 bg-[#101319] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              {mode === "demo" ? `Passo ${stepIdx + 1}/${inst.steps.length}: ${currentStep.title}` : `Modo Prática: ${practiceDoneCount}/${inst.practiceTargets.length} etapas concluídas`}
            </span>
            <div className="flex items-center gap-1.5">
              <button onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))} className="p-1.5 rounded-lg bg-zinc-900 text-zinc-300 cursor-pointer"><ZoomOut className="w-3.5 h-3.5" /></button>
              <span className="text-[11px] font-mono text-zinc-400 w-10 text-center">{Math.round(zoom * 100)}%</span>
              <button onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.15).toFixed(2))))} className="p-1.5 rounded-lg bg-zinc-900 text-zinc-300 cursor-pointer"><ZoomIn className="w-3.5 h-3.5" /></button>
            </div>
          </div>

          <div className="p-4 bg-[#0B0D10] overflow-x-auto">
            <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}>
              <svg viewBox="0 0 620 340" className="w-full min-w-[540px] h-auto rounded-xl border border-zinc-800 bg-[#0D1016]">
                <defs>
                  <linearGradient id="metalGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#3F4756" />
                    <stop offset="50%" stopColor="#252B36" />
                    <stop offset="100%" stopColor="#171B22" />
                  </linearGradient>
                  <linearGradient id="brassGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FDE047" />
                    <stop offset="100%" stopColor="#B45309" />
                  </linearGradient>
                  <linearGradient id="copperGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#F97316" />
                    <stop offset="50%" stopColor="#FDBA74" />
                    <stop offset="100%" stopColor="#C2410C" />
                  </linearGradient>
                </defs>

                {/* Workbench grid backdrop */}
                {[100, 200, 300, 400, 500].map((gx) => (
                  <line key={gx} x1={gx} y1="0" x2={gx} y2="340" stroke="#161B24" strokeWidth="1" />
                ))}
                {[80, 160, 240].map((gy) => (
                  <line key={gy} x1="0" y1={gy} x2="620" y2={gy} stroke="#161B24" strokeWidth="1" />
                ))}

                {/* SCENE 1: TOMADA NBR 14136 */}
                {installId === "tomada" && (
                  <g>
                    {/* Corrugated Conduit left */}
                    <rect x="20" y="105" width="95" height="32" rx="6" fill="#78350F" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="6 4" />
                    <text x="68" y="96" fill="#FCD34D" fontSize="9.5" fontWeight="700" textAnchor="middle">Eletroduto 25mm</text>

                    {/* Caixa 4x2 + Tomada Body */}
                    <rect x="145" y="45" width="330" height="250" rx="18" fill="url(#metalGrad)" stroke="#52525B" strokeWidth="2.5" />
                    <rect x="175" y="70" width="270" height="200" rx="12" fill="#181C24" stroke="#3F3F46" strokeWidth="2" />

                    {/* Hexagonal NBR 14136 front socket preview */}
                    <polygon points="270,92 350,92 368,118 350,144 270,144 252,118" fill="#0B0D10" stroke="#FACC15" strokeWidth="2" />
                    <circle cx="282" cy="118" r="7" fill="#38BDF8" />
                    <circle cx="310" cy="129" r="7" fill="#22C55E" />
                    <circle cx="338" cy="118" r="7" fill="#EF4444" />
                    <text x="310" y="84" fill="#FACC15" fontSize="10" fontWeight="800" textAnchor="middle">VISTA FRONTAL NBR 14136 (N • ⏚ • F)</text>

                    {/* 3 Realistic Brass Bornes */}
                    {[
                      { id: "t-n", x: 205, y: 192, label: "N (NEUTRO)", color: "#38BDF8", showWire: mode === "demo" ? stepIdx >= 3 : Boolean(doneTargets["t-n"]) },
                      { id: "t-pe", x: 310, y: 235, label: "⏚ (TERRA)", color: "#22C55E", showWire: mode === "demo" ? stepIdx >= 4 : Boolean(doneTargets["t-pe"]) },
                      { id: "t-f", x: 415, y: 192, label: "F (FASE)", color: "#EF4444", showWire: mode === "demo" ? stepIdx >= 4 : Boolean(doneTargets["t-f"]) },
                    ].map((b) => (
                      <g key={b.id}>
                        <rect x={b.x - 24} y={b.y - 20} width="48" height="40" rx="6" fill="#0B0D10" stroke={b.showWire ? b.color : "#52525B"} strokeWidth="2" />
                        <circle cx={b.x} cy={b.y} r="11" fill="url(#brassGrad)" className={mode === "demo" && (stepIdx === 3 || stepIdx === 4) ? "animate-screw" : ""} />
                        <line x1={b.x - 7} y1={b.y} x2={b.x + 7} y2={b.y} stroke="#451A03" strokeWidth="2.5" />
                        <text x={b.x} y={b.y - 26} fill={b.color} fontSize="10" fontWeight="800" textAnchor="middle">{b.label}</text>
                        {b.showWire && (
                          <>
                            <line x1={b.x} y1={b.y + 20} x2={b.x} y2="318" stroke={b.color} strokeWidth="7" strokeLinecap="round" className={stepIdx === 5 || practiceComplete ? "animate-flow" : ""} />
                            {b.id === "t-pe" && <line x1={b.x} y1={b.y + 20} x2={b.x} y2="318" stroke="#FACC15" strokeWidth="3" strokeDasharray="10 10" />}
                            {/* Exposed 10mm copper strands */}
                            <rect x={b.x - 3} y={b.y + 12} width="6" height="10" fill="url(#copperGrad)" />
                          </>
                        )}
                      </g>
                    ))}

                    {/* Live 127V readout when tested */}
                    {((mode === "demo" && stepIdx === 5) || doneTargets["t-test"]) && (
                      <g>
                        <rect x="488" y="85" width="118" height="68" rx="8" fill="#0F291E" stroke="#22C55E" strokeWidth="2" />
                        <text x="547" y="106" fill="#86EFAC" fontSize="9.5" fontWeight="700" textAnchor="middle">MULTÍMETRO V~</text>
                        <text x="547" y="128" fill="#4ADE80" fontSize="16" fontWeight="900" textAnchor="middle">127.2 V~</text>
                        <text x="547" y="144" fill="#A7F3D0" fontSize="8.5" textAnchor="middle">F-T: 127V | N-T: 0V</text>
                      </g>
                    )}
                  </g>
                )}

                {/* SCENE 2: INTERRUPTOR + LÂMPADA */}
                {installId === "interruptor" && (
                  <g>
                    {/* Interruptor Box Left */}
                    <rect x="95" y="110" width="210" height="165" rx="14" fill="url(#metalGrad)" stroke="#52525B" strokeWidth="2" />
                    <text x="200" y="136" fill="#FACC15" fontSize="11" fontWeight="800" textAnchor="middle">INTERRUPTOR SIMPLES (4x2)</text>
                    {/* Central Borne C */}
                    <circle cx="165" cy="195" r="14" fill="url(#brassGrad)" />
                    <text x="165" y="172" fill="#FCA5A5" fontSize="10" fontWeight="800" textAnchor="middle">C (FASE)</text>
                    {/* Lateral Borne R */}
                    <circle cx="235" cy="195" r="14" fill="url(#brassGrad)" />
                    <text x="235" y="172" fill="#FDE047" fontSize="10" fontWeight="800" textAnchor="middle">R (RETORNO)</text>

                    {/* Lamp Socket Right */}
                    <circle cx="480" cy="175" r="68" fill={(mode === "demo" && stepIdx === 4) || practiceComplete ? "#FACC15" : "#181C24"} fillOpacity={(mode === "demo" && stepIdx === 4) || practiceComplete ? 0.22 : 1} stroke="#FACC15" strokeWidth="2.5" />
                    <text x="480" y="92" fill="#FFFFFF" fontSize="11" fontWeight="800" textAnchor="middle">SOQUETE / LÂMPADA (TETO)</text>
                    <circle cx="455" cy="165" r="12" fill="url(#brassGrad)" />
                    <text x="455" y="145" fill="#FDE047" fontSize="9.5" fontWeight="700" textAnchor="middle">Fundo (Retorno)</text>
                    <circle cx="505" cy="210" r="12" fill="#38BDF8" />
                    <text x="505" y="236" fill="#7DD3FC" fontSize="9.5" fontWeight="700" textAnchor="middle">Rosca (Neutro)</text>

                    {/* Wired Connections */}
                    {((mode === "demo" && stepIdx >= 2) || doneTargets["i-fase"]) && (
                      <path d="M 30 195 L 151 195" stroke="#EF4444" strokeWidth="5" className="animate-flow" />
                    )}
                    {((mode === "demo" && stepIdx >= 3) || (doneTargets["i-ret"] && doneTargets["i-sock-center"])) && (
                      <path d="M 249 195 L 365 195 L 365 165 L 443 165" fill="none" stroke="#FACC15" strokeWidth="5" className="animate-flow" />
                    )}
                    {((mode === "demo" && stepIdx >= 4) || doneTargets["i-sock-side"]) && (
                      <path d="M 30 55 L 545 55 L 545 210 L 517 210" fill="none" stroke="#38BDF8" strokeWidth="5" className="animate-flow-slow" />
                    )}
                  </g>
                )}

                {/* SCENE 3: PASSAGEM DE CABOS NO ELETRODUTO */}
                {installId === "eletroduto" && (
                  <g>
                    {/* Wall Cross Section */}
                    <rect x="30" y="30" width="560" height="280" rx="14" fill="#131720" stroke="#27272A" />
                    <text x="310" y="55" fill="#FACC15" fontSize="12" fontWeight="800" textAnchor="middle">CORTE DE PAREDE — PASSAGEM COM GUIA PASSA-FIO</text>

                    {/* Corrugated Conduit Path (Caixa 4x2 -> Curve -> QDC) */}
                    <path d="M 135 235 L 135 125 Q 135 95, 165 95 L 495 95" fill="none" stroke="#B45309" strokeWidth="28" strokeLinecap="round" />
                    <path d="M 135 235 L 135 125 Q 135 95, 165 95 L 495 95" fill="none" stroke="#F59E0B" strokeWidth="24" strokeDasharray="6 6" opacity="0.45" />

                    {/* Caixa 4x2 */}
                    <rect x="95" y="210" width="80" height="72" rx="8" fill="#1E293B" stroke="#FACC15" strokeWidth="2" />
                    <text x="135" y="298" fill="#E4E4E7" fontSize="10" fontWeight="700" textAnchor="middle">Caixa 4x2 (15cm sobra)</text>

                    {/* QDC */}
                    <rect x="485" y="62" width="82" height="78" rx="8" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
                    <text x="526" y="106" fill="#38BDF8" fontSize="11" fontWeight="800" textAnchor="middle">QDC</text>

                    {/* Nylon Guide Wire */}
                    {((mode === "demo" && stepIdx >= 0) || doneTargets["e-guia"]) && (
                      <path d="M 135 235 L 135 125 Q 135 95, 165 95 L 495 95" fill="none" stroke="#E2E8F0" strokeWidth="4" className="animate-flow" />
                    )}

                    {/* Staggered "Escadinha" taped cables */}
                    {((mode === "demo" && stepIdx >= 1) || doneTargets["e-escadinha"]) && (
                      <g>
                        <line x1="410" y1="88" x2="485" y2="88" stroke="#EF4444" strokeWidth="4" />
                        <line x1="430" y1="95" x2="485" y2="95" stroke="#38BDF8" strokeWidth="4" />
                        <line x1="450" y1="102" x2="485" y2="102" stroke="#22C55E" strokeWidth="4" />
                        <rect x="448" y="84" width="38" height="22" rx="4" fill="#09090B" stroke="#FACC15" strokeWidth="1.2" />
                        <text x="467" y="128" fill="#FDE047" fontSize="9.5" fontWeight="700" textAnchor="middle">Escadinha + Fita</text>
                      </g>
                    )}

                    {/* 15 cm service slack */}
                    {((mode === "demo" && stepIdx >= 3) || doneTargets["e-sobra"]) && (
                      <path d="M 125 230 Q 105 250, 125 268 Q 145 250, 150 268" fill="none" stroke="#FACC15" strokeWidth="3.5" />
                    )}
                  </g>
                )}

                {/* SCENE 4: QDC COMPLETO BORNE POR BORNE */}
                {installId === "qdc" && (
                  <g>
                    <rect x="24" y="24" width="572" height="292" rx="14" fill="url(#metalGrad)" stroke="#52525B" strokeWidth="2.5" />
                    {/* Top Busbars */}
                    <rect x="44" y="42" width="240" height="26" rx="5" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.8" />
                    <text x="164" y="59" fill="#E0F2FE" fontSize="10" fontWeight="800" textAnchor="middle">BARRAMENTO NEUTRO PÓS-IDR (AZUL)</text>

                    <rect x="330" y="42" width="246" height="26" rx="5" fill="#14532D" stroke="#22C55E" strokeWidth="1.8" />
                    <text x="453" y="59" fill="#DCFCE7" fontSize="10" fontWeight="800" textAnchor="middle">BARRAMENTO TERRA PE (VERDE)</text>

                    {/* DIN Rail */}
                    <rect x="40" y="152" width="540" height="18" rx="3" fill="#3F3F46" stroke="#71717A" />

                    {/* Geral */}
                    <rect x="64" y="102" width="96" height="122" rx="8" fill="#14181F" stroke="#FACC15" strokeWidth="2" />
                    <text x="112" y="124" fill="#FACC15" fontSize="10.5" fontWeight="800" textAnchor="middle">GERAL 50A</text>
                    <circle cx="112" cy="158" r="10" fill="url(#brassGrad)" />
                    <text x="112" y="206" fill="#A1A1AA" fontSize="9" textAnchor="middle">Entrada 10mm²</text>

                    {/* DPS */}
                    <rect x="172" y="102" width="66" height="122" rx="8" fill="#14181F" stroke="#EF4444" strokeWidth="2" />
                    <text x="205" y="124" fill="#FCA5A5" fontSize="10.5" fontWeight="800" textAnchor="middle">DPS II</text>
                    <circle cx="205" cy="158" r="10" fill="url(#brassGrad)" />
                    <text x="205" y="206" fill="#86EFAC" fontSize="8.5" textAnchor="middle">→ PE Verde</text>

                    {/* IDR */}
                    <rect x="252" y="102" width="124" height="122" rx="8" fill="#14181F" stroke="#38BDF8" strokeWidth="2" />
                    <text x="314" y="124" fill="#38BDF8" fontSize="10.5" fontWeight="800" textAnchor="middle">IDR 63A / 30mA</text>
                    <circle cx="315" cy="158" r="10" fill="url(#brassGrad)" />
                    <circle cx="352" cy="144" r="9" fill="#FACC15" />
                    <text x="352" y="147" fill="#000" fontSize="9" fontWeight="900" textAnchor="middle">T</text>
                    <text x="314" y="206" fill="#7DD3FC" fontSize="8.5" textAnchor="middle">Neutro Exclusivo!</text>

                    {/* Partial Breakers */}
                    <rect x="392" y="102" width="176" height="122" rx="8" fill="#14181F" stroke="#22C55E" strokeWidth="2" />
                    <text x="480" y="124" fill="#FFFFFF" fontSize="10" fontWeight="800" textAnchor="middle">C1 10A | C2 20A | C3 32A</text>
                    <rect x="404" y="138" width="152" height="10" rx="2" fill="#FACC15" />
                    <circle cx="455" cy="158" r="10" fill="url(#brassGrad)" />
                    <text x="480" y="206" fill="#A1A1AA" fontSize="8.5" textAnchor="middle">Barramento Pente + Anilhas</text>

                    {/* Active flow lines when connected */}
                    {((mode === "demo" && stepIdx >= 3) || doneTargets["q-idr-n"]) && (
                      <path d="M 315 102 L 315 68 L 164 68" fill="none" stroke="#38BDF8" strokeWidth="3.5" className="animate-flow" />
                    )}
                    {((mode === "demo" && stepIdx >= 2) || doneTargets["q-dps"]) && (
                      <path d="M 205 102 L 205 80 L 453 80 L 453 68" fill="none" stroke="#22C55E" strokeWidth="3.5" className="animate-flow-slow" />
                    )}
                  </g>
                )}

                {/* ANIMATED GLOVED ELECTRICIAN HAND + TOOL IN DEMO MODE */}
                {mode === "demo" && (
                  <g transform={`translate(${demoHandPos.x}, ${demoHandPos.y})`} className="animate-hand pointer-events-none">
                    <circle cx="0" cy="0" r="24" fill="#FACC15" fillOpacity="0.18" stroke="#FACC15" strokeWidth="2" className="animate-ring" />
                    {/* Gloved Hand + Insulated Tool Handle */}
                    <rect x="12" y="-36" width="14" height="36" rx="4" fill="#EF4444" stroke="#FACC15" strokeWidth="1.5" transform="rotate(28)" />
                    <ellipse cx="26" cy="-42" rx="16" ry="11" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
                    <rect x="16" y="-58" width="96" height="18" rx="6" fill="#0B0D10" stroke="#FACC15" strokeWidth="1.2" />
                    <text x="64" y="-46" fill="#FACC15" fontSize="8.5" fontWeight="800" textAnchor="middle">
                      {TOOL_OPTIONS.find((t) => t.id === currentStep.tool)?.short}
                    </text>
                  </g>
                )}

                {/* CLICKABLE PRACTICE TARGETS IN PRACTICE MODE */}
                {mode === "practice" &&
                  inst.practiceTargets.map((t) => {
                    const isDone = Boolean(doneTargets[t.id]);
                    return (
                      <g key={t.id} onClick={() => handlePracticeClick(t)} className="cursor-pointer">
                        <circle
                          cx={t.x}
                          cy={t.y}
                          r="22"
                          fill={isDone ? "#22C55E" : "#FACC15"}
                          fillOpacity={isDone ? 0.28 : 0.2}
                          stroke={isDone ? "#22C55E" : "#FACC15"}
                          strokeWidth="2.5"
                          className={isDone ? "" : "animate-ring"}
                        />
                        <text x={t.x} y={t.y + 4} fill="#FFFFFF" fontSize="12" fontWeight="900" textAnchor="middle">
                          {isDone ? "✓" : "+"}
                        </text>
                        <rect x={t.x - 68} y={t.y + 24} width="136" height="18" rx="5" fill="#0B0D10" stroke={isDone ? "#22C55E" : "#3F3F46"} />
                        <text x={t.x} y={t.y + 36} fill="#FFFFFF" fontSize="8.5" fontWeight="700" textAnchor="middle">
                          {t.label}
                        </text>
                      </g>
                    );
                  })}
              </svg>
            </div>
          </div>

          {/* Demo Playback Bar */}
          {mode === "demo" && (
            <div className="px-4 py-3 border-t border-zinc-800 bg-[#101319] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    playSound("click", muted);
                    setStepIdx((s) => Math.max(0, s - 1));
                  }}
                  disabled={stepIdx === 0}
                  className="p-2 rounded-xl bg-zinc-800 text-white disabled:opacity-40 cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    playSound("click", muted);
                    setAutoPlay((a) => !a);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold text-xs cursor-pointer"
                >
                  {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {autoPlay ? "Pausar Animação" : "Reproduzir Automático"}
                </button>
                <button
                  onClick={() => {
                    playSound("click", muted);
                    setStepIdx((s) => Math.min(inst.steps.length - 1, s + 1));
                  }}
                  disabled={stepIdx === inst.steps.length - 1}
                  className="p-2 rounded-xl bg-zinc-800 text-white disabled:opacity-40 cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={() => {
                  setMode("practice");
                  setAutoPlay(false);
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-bold cursor-pointer"
              >
                Praticar Agora ("Sua Vez") →
              </button>
            </div>
          )}
        </div>

        {/* Right Panel: Step Technical Explanation (Demo) OR Tool & Wire Picker (Practice) */}
        <div className="lg:col-span-4 space-y-4">
          {mode === "demo" ? (
            <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3.5">
              <div>
                <span className="text-[11px] font-mono font-bold text-yellow-400">
                  ETAPA {stepIdx + 1} DE {inst.steps.length}
                </span>
                <h2 className="text-base font-extrabold text-white mt-0.5">{currentStep.title}</h2>
              </div>

              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 text-xs space-y-1">
                <p className="font-bold text-sky-400 uppercase">Ferramenta Utilizada</p>
                <p className="text-zinc-200">{currentStep.toolLabel}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 text-xs space-y-1">
                <p className="font-bold text-emerald-400 uppercase">Por que fazer assim? (Mastigado)</p>
                <p className="text-zinc-300 leading-relaxed">{currentStep.why}</p>
              </div>

              <div className="p-3 rounded-xl bg-red-950/35 border border-red-500/35 text-xs space-y-1">
                <p className="font-bold text-red-300 uppercase">Erro Comum de Iniciante</p>
                <p className="text-red-100/90 leading-relaxed">{currentStep.commonMistake}</p>
              </div>

              {/* Step List */}
              <div className="space-y-1.5 pt-2 border-t border-zinc-800">
                {inst.steps.map((st, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      playSound("click", muted);
                      setStepIdx(idx);
                      setAutoPlay(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition cursor-pointer ${
                      stepIdx === idx ? "bg-yellow-400 text-black font-bold" : "bg-[#0B0D10] text-zinc-400 hover:text-white"
                    }`}
                  >
                    {st.title}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#14181F] border border-yellow-400/40 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-yellow-400 uppercase">Sua Bancada de Ferramentas</h2>
                <button
                  onClick={() => {
                    setDoneTargets({});
                    setFeedback(null);
                  }}
                  className="text-xs text-zinc-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Resetar
                </button>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-zinc-400 uppercase">1. Escolha a Ferramenta:</p>
                <div className="grid grid-cols-1 gap-1.5">
                  {TOOL_OPTIONS.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        playSound("click", muted);
                        setActiveTool(t.id);
                      }}
                      className={`px-3 py-2 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                        activeTool === t.id
                          ? "bg-yellow-400 text-black border-yellow-400"
                          : "bg-[#0B0D10] text-zinc-300 border-zinc-800"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-zinc-400 uppercase">2. Escolha o Condutor (NBR 5410):</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {WIRE_OPTIONS.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => {
                        playSound("click", muted);
                        setActiveWire(w.id);
                      }}
                      className={`px-2.5 py-2 rounded-xl border text-left text-[11px] font-bold flex items-center gap-2 cursor-pointer ${
                        activeWire === w.id ? "bg-zinc-800 border-yellow-400 text-white" : "bg-[#0B0D10] border-zinc-800 text-zinc-400"
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: w.hex }} />
                      <span className="truncate">{w.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-xs text-zinc-400">
                3. Agora toque nos <strong className="text-yellow-400">bornes pulsantes (+)</strong> no desenho ao lado!
              </p>

              {feedback && (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                    feedback.type === "ok"
                      ? "bg-emerald-950/50 border-emerald-500/50 text-emerald-200"
                      : "bg-red-950/50 border-red-500/50 text-red-200"
                  }`}
                >
                  {feedback.type === "ok" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              {practiceComplete && (
                <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-400 text-center space-y-1">
                  <Award className="w-7 h-7 text-yellow-400 mx-auto" />
                  <p className="text-sm font-extrabold text-white">Instalação Concluída com Perfeição!</p>
                  <p className="text-xs text-emerald-300 font-mono">+{inst.xp} XP salvos no seu perfil</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
