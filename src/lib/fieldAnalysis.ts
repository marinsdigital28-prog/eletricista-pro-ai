export type VisitSupplyType = "127v_mono" | "127_220v_bi" | "220_380v_tri";

export type ComplaintType =
  | "tomada_sem_energia"
  | "chuveiro_desarmando"
  | "lampada_piscando"
  | "disjuntor_caindo"
  | "choque_eletrico"
  | "cheiro_queimado"
  | "instalacao_reforma";

export type MeasurementPointKind = "outlet" | "shower" | "ac" | "qdc" | "lighting";

export type PointSeverity = "pendente" | "ok" | "atencao" | "critico";

export interface MeasurementPointInput {
  id: string;
  label: string;
  room: string;
  kind: MeasurementPointKind;
  nominalVoltageV: 127 | 220;
  circuitLimitA: number;
  voltageFN?: number | null;
  voltageFT?: number | null;
  voltageNT?: number | null;
  currentA?: number | null;
  idrTestPassed?: boolean | null;
  burnSmellOrMelted?: boolean;
  notes?: string;
}

export interface PointAnomaly {
  code:
    | "BURN_EMERGENCY"
    | "OPEN_CIRCUIT"
    | "UNDERVOLTAGE"
    | "OVERVOLTAGE"
    | "NO_GROUND"
    | "HIGH_NT_VOLTAGE"
    | "IDR_FAILED"
    | "OVERLOAD";
  severity: "atencao" | "critico";
  title: string;
  detail: string;
  action: string;
  normRef: string;
}

export interface PointEvaluation {
  pointId: string;
  severity: PointSeverity;
  anomalies: PointAnomaly[];
  summary: string;
}

export interface VisitSummaryAnalysis {
  overallSeverity: PointSeverity;
  totalPoints: number;
  measuredPoints: number;
  okCount: number;
  attentionCount: number;
  criticalCount: number;
  rootCauses: string[];
  recommendedActions: string[];
  safetyAlerts: string[];
  suggestedMaterials: { name: string; spec: string; qty: number; unit: string; unitPrice: number }[];
}

export interface ClientScript {
  opening: string;
  nr10Notice: string;
  budgetAlignment: string;
  fullText: string;
}

export const COMPLAINT_LABELS: Record<ComplaintType, string> = {
  tomada_sem_energia: "Tomada sem energia",
  chuveiro_desarmando: "Chuveiro desarmando",
  lampada_piscando: "Lâmpada piscando",
  disjuntor_caindo: "Disjuntor caindo",
  choque_eletrico: "Choque elétrico",
  cheiro_queimado: "Cheiro de queimado / aquecimento",
  instalacao_reforma: "Instalação nova / Reforma",
};

export const SUPPLY_LABELS: Record<VisitSupplyType, string> = {
  "127v_mono": "127V Monofásico (F + N + T)",
  "127_220v_bi": "127/220V Bifásico (2F + N + T)",
  "220_380v_tri": "220/380V Trifásico (3F + N + T)",
};

export function getDefaultNominalVoltage(supply: VisitSupplyType, kind: MeasurementPointKind): 127 | 220 {
  if (supply === "220_380v_tri") return 220;
  if (supply === "127_220v_bi" && (kind === "shower" || kind === "ac")) return 220;
  return 127;
}

export function getDefaultCircuitLimitA(kind: MeasurementPointKind): number {
  switch (kind) {
    case "outlet":
      return 20;
    case "shower":
      return 32;
    case "ac":
      return 20;
    case "qdc":
      return 50;
    case "lighting":
      return 10;
  }
}

export function evaluateMeasurementPoint(point: MeasurementPointInput): PointEvaluation {
  const anomalies: PointAnomaly[] = [];
  const nominal = point.nominalVoltageV;
  const minV = nominal === 220 ? 198 : 110;
  const maxV = nominal === 220 ? 235 : 135;

  const hasAnyReading =
    point.voltageFN != null ||
    point.voltageFT != null ||
    point.voltageNT != null ||
    point.currentA != null ||
    point.idrTestPassed != null ||
    Boolean(point.burnSmellOrMelted);

  if (!hasAnyReading) {
    return {
      pointId: point.id,
      severity: "pendente",
      anomalies: [],
      summary: "Aguardando medições com multímetro/alicate.",
    };
  }

  // 1. Emergência: cheiro de queimado / borne derretido
  if (point.burnSmellOrMelted) {
    anomalies.push({
      code: "BURN_EMERGENCY",
      severity: "critico",
      title: "Emergência NR-10: Aquecimento / Borne Derretido",
      detail:
        "Sinal de superaquecimento ou cheiro de queimado indica mau contato severo, emenda frouxa ou sobrecarga com risco iminente de incêndio.",
      action:
        "DESENERGIZAR imediatamente o disjuntor do circuito/geral, inspecionar cabos e bornes, substituir tomada/conector carbonizado e refazer conexões com terminal adequado.",
      normRef: "NR-10.2 / NBR 5410 item 6.2.8",
    });
  }

  // 2. Tensão Fase-Neutro (ou Fase-Fase em 220V bifásico)
  let fnIsOk = false;
  if (point.voltageFN != null && Number.isFinite(point.voltageFN)) {
    if (point.voltageFN <= 5) {
      anomalies.push({
        code: "OPEN_CIRCUIT",
        severity: "critico",
        title: "Circuito Aberto (0V Fase-Neutro)",
        detail: `Leitura de ${point.voltageFN}V indica circuito sem alimentação: disjuntor desligado/desarmado, cabo interrompido ou borne solto na derivação.`,
        action:
          "Verificar status do disjuntor no QDC, testar tensão na saída do disjuntor e, com o circuito desenergizado, inspecionar emendas e bornes anteriores.",
        normRef: "NBR 5410 / NR-10.5",
      });
    } else if (point.voltageFN < minV) {
      anomalies.push({
        code: "UNDERVOLTAGE",
        severity: point.voltageFN < minV - 15 ? "critico" : "atencao",
        title: `Subtensão Detectada (${point.voltageFN}V para rede ${nominal}V)`,
        detail: `Tensão abaixo do limite de ${minV}V (PRODIST/NBR 5410). Causas comuns: queda de tensão excessiva por bitola fina, emenda oxidada ou mau contato no neutro.`,
        action:
          "Comparar tensão no QDC com o ponto final. Se cair apenas no ponto, revisar conexões e bitola do cabo; se cair no QDC, revisar entrada/concessionária.",
        normRef: "ANEEL PRODIST Módulo 8 / NBR 5410 item 6.2.7",
      });
    } else if (point.voltageFN > maxV) {
      anomalies.push({
        code: "OVERVOLTAGE",
        severity: "critico",
        title: `Sobretensão Crítica (${point.voltageFN}V para rede ${nominal}V)`,
        detail: `Tensão acima de ${maxV}V oferece risco imediato de queima de equipamentos. Em redes bifásicas/trifásicas pode indicar neutro rompido ou solto na entrada.`,
        action:
          "Desligar equipamentos sensíveis imediatamente, conferir aperto do barramento de neutro no QDC/medidor e acionar a concessionária se persistir na entrada.",
        normRef: "ANEEL PRODIST Módulo 8 / NBR 5410",
      });
    } else {
      fnIsOk = true;
    }
  }

  // 3. Tensão Fase-Terra (Aterramento efetivo)
  if (point.voltageFT != null && Number.isFinite(point.voltageFT)) {
    const halfNominal = nominal * 0.5;
    if (fnIsOk && point.voltageFT < halfNominal) {
      const wetOrHighRisk =
        point.kind === "shower" ||
        point.room.toLowerCase().includes("banheiro") ||
        point.room.toLowerCase().includes("servi");
      anomalies.push({
        code: "NO_GROUND",
        severity: wetOrHighRisk ? "critico" : "atencao",
        title: `Ausência de Aterramento Efetivo (F-T = ${point.voltageFT}V)`,
        detail: `Com F-N normal (${point.voltageFN}V), o valor de F-T abaixo de ${halfNominal.toFixed(0)}V indica condutor de proteção (PE) desconectado, interrompido ou inexistente.`,
        action:
          "Confirmar continuidade do condutor verde/amarelo até o barramento PE do QDC (circuito desenergizado) e adequar o aterramento conforme NBR 5410.",
        normRef: "NBR 5410 item 5.1.2.2 / 6.4",
      });
    }
  }

  // 4. Tensão Neutro-Terra (N-T > 5V)
  if (point.voltageNT != null && Number.isFinite(point.voltageNT) && point.voltageNT > 5) {
    anomalies.push({
      code: "HIGH_NT_VOLTAGE",
      severity: point.voltageNT > 15 ? "critico" : "atencao",
      title: `Tensão Neutro-Terra Elevada (N-T = ${point.voltageNT}V)`,
      detail:
        "Valor acima de 5V entre Neutro e Terra sinaliza fuga de corrente, neutro sobrecarregado/mal apertado ou aterramento com alta resistência.",
      action:
        "Reapertar barramento de neutro e terra (desenergizado), medir corrente de fuga e verificar se há inversão entre neutro e terra ou falta de equipotencialização.",
      normRef: "NBR 5410 item 6.4.2",
    });
  }

  // 5. Teste do Botão T do IDR
  if (point.idrTestPassed === false) {
    anomalies.push({
      code: "IDR_FAILED",
      severity: "critico",
      title: "IDR Inoperante (Botão Teste 'T' Não Desarmou)",
      detail:
        "O Interruptor Diferencial Residual não atuou no teste mecânico/elétrico. Os usuários ficam sem proteção contra choque elétrico fatal.",
      action:
        "Substituir o IDR imediatamente por modelo compatível (30mA, corrente nominal >= disjuntor geral) e testar novamente após a instalação.",
      normRef: "NBR 5410 item 5.1.3.2.2",
    });
  }

  // 6. Corrente acima do limite do circuito
  if (point.currentA != null && Number.isFinite(point.currentA) && point.currentA > point.circuitLimitA) {
    anomalies.push({
      code: "OVERLOAD",
      severity: "critico",
      title: `Sobrecarga Severa (${point.currentA}A > limite de ${point.circuitLimitA}A)`,
      detail: `A corrente medida supera a capacidade nominal do circuito (${point.circuitLimitA}A), provocando aquecimento nos cabos e desarme térmico do disjuntor.`,
      action:
        "Redistribuir cargas em circuitos dedicados (TUE), redimensionar cabo e disjuntor conforme NBR 5410 e eliminar benjamins/extensões sobrecarregadas.",
      normRef: "NBR 5410 item 5.3.4",
    });
  }

  const hasCritical = anomalies.some((a) => a.severity === "critico");
  const hasAttention = anomalies.some((a) => a.severity === "atencao");
  const severity: PointSeverity = hasCritical ? "critico" : hasAttention ? "atencao" : "ok";

  const summary =
    severity === "ok"
      ? "Parâmetros dentro da faixa segura NBR 5410 / PRODIST."
      : anomalies.map((a) => a.title).join(" • ");

  return {
    pointId: point.id,
    severity,
    anomalies,
    summary,
  };
}

export function analyzeFieldVisit(
  points: MeasurementPointInput[],
  complaint: ComplaintType
): VisitSummaryAnalysis {
  const evaluations = points.map(evaluateMeasurementPoint);
  const measured = evaluations.filter((e) => e.severity !== "pendente");
  const okCount = evaluations.filter((e) => e.severity === "ok").length;
  const attentionCount = evaluations.filter((e) => e.severity === "atencao").length;
  const criticalCount = evaluations.filter((e) => e.severity === "critico").length;

  const overallSeverity: PointSeverity =
    measured.length === 0
      ? "pendente"
      : criticalCount > 0
      ? "critico"
      : attentionCount > 0
      ? "atencao"
      : "ok";

  const rootCausesSet = new Set<string>();
  const actionsSet = new Set<string>();
  const safetyAlertsSet = new Set<string>();
  const materialsMap = new Map<string, { name: string; spec: string; qty: number; unit: string; unitPrice: number }>();

  const addMaterial = (key: string, item: { name: string; spec: string; qty: number; unit: string; unitPrice: number }) => {
    const existing = materialsMap.get(key);
    if (existing) {
      existing.qty += item.qty;
    } else {
      materialsMap.set(key, { ...item });
    }
  };

  for (const ev of evaluations) {
    const pt = points.find((p) => p.id === ev.pointId);
    for (const an of ev.anomalies) {
      rootCausesSet.add(`${pt ? pt.label + " (" + pt.room + "): " : ""}${an.title}`);
      actionsSet.add(an.action);
      if (an.severity === "critico") {
        safetyAlertsSet.add(`[CRÍTICO] ${pt?.label || "Ponto"}: ${an.title} (${an.normRef})`);
      }

      if (an.code === "BURN_EMERGENCY") {
        addMaterial("conector", {
          name: "Conector Wago / Porcelana 41A",
          spec: "Conexão segura para substituição de emenda aquecida",
          qty: 3,
          unit: "un",
          unitPrice: 12,
        });
        addMaterial("tomada20", {
          name: "Conjunto Tomada 2P+T 20A NBR 14136",
          spec: "Substituição de ponto danificado por aquecimento",
          qty: 1,
          unit: "un",
          unitPrice: 24,
        });
      } else if (an.code === "IDR_FAILED") {
        addMaterial("idr", {
          name: "IDR Bipolar 40A 30mA",
          spec: "Proteção diferencial residual NBR 5410",
          qty: 1,
          unit: "un",
          unitPrice: 145,
        });
      } else if (an.code === "NO_GROUND") {
        addMaterial("cabo_pe", {
          name: "Cabo Flexível 2,5 mm² Verde (Terra PE)",
          spec: "Adequação de aterramento NBR 5410",
          qty: 15,
          unit: "m",
          unitPrice: 3.5,
        });
      } else if (an.code === "OVERLOAD") {
        addMaterial("disjuntor", {
          name: "Disjuntor DIN Curva C adequado ao circuito",
          spec: "Proteção dedicada para circuito sobrecarregado",
          qty: 1,
          unit: "un",
          unitPrice: 28,
        });
        addMaterial("cabo4", {
          name: "Cabo Flexível 4,0 mm² 750V",
          spec: "Reforço / circuito dedicado TUE",
          qty: 20,
          unit: "m",
          unitPrice: 5.5,
        });
      } else if (an.code === "OPEN_CIRCUIT" || an.code === "UNDERVOLTAGE" || an.code === "HIGH_NT_VOLTAGE") {
        addMaterial("terminais", {
          name: "Kit Terminais Ilhós + Conectores de Derivação",
          spec: "Reaperto e recuperação de conexões no QDC e caixas",
          qty: 1,
          unit: "kit",
          unitPrice: 35,
        });
      }
    }
  }

  if (rootCausesSet.size === 0 && measured.length > 0) {
    rootCausesSet.add("Medições dentro da normalidade nos pontos avaliados. Investigar equipamento do cliente ou defeito intermitente.");
    actionsSet.add("Realizar teste funcional sob carga controlada e entregar checklist preventivo ao cliente.");
  }

  if (complaint === "cheiro_queimado" || complaint === "choque_eletrico") {
    safetyAlertsSet.add("Atendimento com prioridade máxima NR-10: manter circuito suspeito desenergizado até conclusão do reparo.");
  }

  return {
    overallSeverity,
    totalPoints: points.length,
    measuredPoints: measured.length,
    okCount,
    attentionCount,
    criticalCount,
    rootCauses: Array.from(rootCausesSet),
    recommendedActions: Array.from(actionsSet),
    safetyAlerts: Array.from(safetyAlertsSet),
    suggestedMaterials: Array.from(materialsMap.values()),
  };
}

export function generateClientScript(
  clientName: string,
  complaint: ComplaintType,
  supply: VisitSupplyType
): ClientScript {
  const name = clientName.trim() ? clientName.trim() : "cliente";
  const complaintText = COMPLAINT_LABELS[complaint];
  const supplyText = SUPPLY_LABELS[supply];

  const complaintFocus: Record<ComplaintType, string> = {
    tomada_sem_energia:
      "Vou testar primeiro se a energia está chegando no quadro de disjuntores e depois conferir tomada por tomada do ambiente com o multímetro, para descobrir exatamente onde a alimentação está sendo interrompida.",
    chuveiro_desarmando:
      "Vou conferir a tensão da rede, a corrente real do chuveiro e o estado do disjuntor, cabos e conexões. Assim identificamos se é sobrecarga, fio fino, mau contato ou fuga de corrente no DR.",
    lampada_piscando:
      "Vou verificar a ligação do interruptor e do bocal, além da tensão entre Fase, Neutro e Terra. Muitas vezes isso acontece por retorno mal ligado, interruptor cortando o neutro ou tensão residual.",
    disjuntor_caindo:
      "Vou medir o consumo de corrente dos circuitos no quadro e checar se há sobrecarga, curto ou disjuntor cansado, garantindo que a proteção volte a trabalhar com segurança.",
    choque_eletrico:
      "Por segurança, choque elétrico é prioridade máxima. Vou testar o aterramento, a tensão entre Neutro e Terra e o funcionamento do IDR no quadro para eliminar qualquer fuga de corrente.",
    cheiro_queimado:
      "Por risco de incêndio, vamos desligar imediatamente o circuito suspeito no quadro antes de abrir qualquer tomada ou caixa, localizar o ponto de aquecimento e corrigir com conectores adequados.",
    instalacao_reforma:
      "Vou fazer o levantamento técnico dos pontos, conferir a capacidade da entrada e do quadro de distribuição conforme a norma NBR 5410 e montar a proposta certinha para você.",
  };

  const opening = `Olá, ${name}! Tudo bem? Entendi o seu relato sobre "${complaintText}". Para fazer um serviço limpo e definitivo na sua instalação (${supplyText}), vou seguir um diagnóstico técnico passo a passo. ${complaintFocus[complaint]}`;

  const nr10Notice = `Antes de abrir qualquer tomada, chuveiro ou o quadro de distribuição, eu preciso da sua autorização para desligar os disjuntores por alguns minutos. Seguimos a norma de segurança NR-10 para proteger você, sua família e os equipamentos da casa — se tiver computador ou aparelho sensível ligado, pode salvar tudo antes de eu desligar.`;

  const budgetAlignment = `Assim que eu concluir todas as medições, eu te mostro os valores encontrados aqui no meu relatório técnico, explico a causa exata do problema e passo o orçamento fechado de materiais e mão de obra antes de executar qualquer troca. Só começo o reparo depois da sua aprovação, combinado?`;

  return {
    opening,
    nr10Notice,
    budgetAlignment,
    fullText: `*ROTEIRO DE ATENDIMENTO — ELETRICISTA PRO AI*

1) Abertura:
${opening}

2) Segurança NR-10:
${nr10Notice}

3) Transparência de Orçamento:
${budgetAlignment}`,
  };
}
