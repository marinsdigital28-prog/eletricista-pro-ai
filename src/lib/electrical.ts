import type {
  CircuitCategory,
  CircuitSizingInput,
  CircuitSizingResult,
  CircuitSpec,
  InstallMethod,
  PanelCircuitProposal,
  PanelMaterialItem,
  PanelProposal,
  SupplySystem,
} from "../types";

/**
 * Tabelas de referência baseadas na ABNT NBR 5410:2004 (versão corrigida 2008)
 * Condutores de cobre, isolação PVC (70°C), temperatura ambiente de referência 30°C (ar) / 20°C (solo).
 */
export const STANDARD_SECTIONS = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50] as const;

export const STANDARD_BREAKERS = [10, 16, 20, 25, 32, 40, 50, 63, 80, 100] as const;

// Capacidade de condução (A) — Tabela 36 NBR 5410 (PVC 70°C, cobre)
// Chaves: método -> [2 condutores carregados, 3 condutores carregados] por seção
const AMPACITY_TABLE: Record<InstallMethod, Record<number, [number, number]>> = {
  B1: {
    1.5: [17.5, 15.5],
    2.5: [24, 21],
    4: [32, 28],
    6: [41, 36],
    10: [57, 50],
    16: [76, 68],
    25: [101, 89],
    35: [125, 110],
    50: [151, 134],
  },
  B2: {
    1.5: [16.5, 15],
    2.5: [23, 20],
    4: [30, 27],
    6: [38, 34],
    10: [52, 46],
    16: [69, 62],
    25: [90, 80],
    35: [111, 99],
    50: [133, 118],
  },
  C: {
    1.5: [19.5, 17.5],
    2.5: [27, 24],
    4: [36, 32],
    6: [46, 41],
    10: [63, 57],
    16: [85, 76],
    25: [112, 96],
    35: [138, 119],
    50: [168, 144],
  },
  D: {
    1.5: [22, 18],
    2.5: [29, 24],
    4: [38, 31],
    6: [47, 39],
    10: [63, 52],
    16: [81, 67],
    25: [104, 86],
    35: [125, 103],
    50: [148, 122],
  },
};

// Tabela 40 NBR 5410 — Fator de correção de temperatura (PVC 70°C, ar ref. 30°C)
export function getTemperatureFactor(ambientTempC: number): number {
  if (ambientTempC <= 20) return 1.12;
  if (ambientTempC <= 25) return 1.06;
  if (ambientTempC <= 30) return 1.0;
  if (ambientTempC <= 35) return 0.94;
  if (ambientTempC <= 40) return 0.87;
  if (ambientTempC <= 45) return 0.79;
  return 0.71;
}

// Tabela 42 NBR 5410 — Fator de correção de agrupamento (em feixe / eletroduto)
export function getGroupingFactor(groupedCircuits: number): number {
  const n = Math.max(1, Math.round(groupedCircuits));
  if (n === 1) return 1.0;
  if (n === 2) return 0.8;
  if (n === 3) return 0.7;
  if (n === 4) return 0.65;
  if (n === 5) return 0.6;
  if (n === 6) return 0.57;
  if (n === 7) return 0.54;
  if (n === 8) return 0.52;
  return 0.5;
}

export function getMinimumSectionMm2(category: CircuitCategory): number {
  // Tabela 47 NBR 5410: 1,5 mm² iluminação; 2,5 mm² circuitos de força
  return category === "iluminacao" ? 1.5 : 2.5;
}

export interface OhmInput {
  voltageV?: number;
  currentA?: number;
  resistanceOhm?: number;
  powerW?: number;
  hoursPerDay?: number;
  kwhPrice?: number;
}

export interface OhmResult {
  voltageV: number;
  currentA: number;
  resistanceOhm: number;
  powerW: number;
  monthlyKwh: number;
  monthlyCost: number;
  steps: string[];
}

export function calculateOhmAndPower(input: OhmInput): OhmResult {
  let { voltageV, currentA, resistanceOhm, powerW } = input;
  const hours = Math.max(0, input.hoursPerDay ?? 1);
  const price = Math.max(0, input.kwhPrice ?? 0.95);
  const steps: string[] = [];

  if (voltageV && currentA) {
    resistanceOhm = voltageV / currentA;
    powerW = voltageV * currentA;
    steps.push(`Com Tensão (V = ${voltageV} V) e Corrente (I = ${currentA} A):`);
    steps.push(`Resistência: R = V / I = ${voltageV} / ${currentA} = ${resistanceOhm.toFixed(2)} Ω`);
    steps.push(`Potência: P = V × I = ${voltageV} × ${currentA} = ${powerW.toFixed(1)} W`);
  } else if (voltageV && powerW) {
    currentA = powerW / voltageV;
    resistanceOhm = (voltageV * voltageV) / powerW;
    steps.push(`Com Tensão (V = ${voltageV} V) e Potência (P = ${powerW} W):`);
    steps.push(`Corrente: I = P / V = ${powerW} / ${voltageV} = ${currentA.toFixed(2)} A`);
    steps.push(`Resistência: R = V² / P = ${resistanceOhm.toFixed(2)} Ω`);
  } else if (voltageV && resistanceOhm) {
    currentA = voltageV / resistanceOhm;
    powerW = voltageV * currentA;
    steps.push(`Com Tensão (V = ${voltageV} V) e Resistência (R = ${resistanceOhm} Ω):`);
    steps.push(`Corrente: I = V / R = ${currentA.toFixed(2)} A`);
    steps.push(`Potência: P = V × I = ${powerW.toFixed(1)} W`);
  } else if (currentA && resistanceOhm) {
    voltageV = currentA * resistanceOhm;
    powerW = voltageV * currentA;
    steps.push(`Com Corrente (I = ${currentA} A) e Resistência (R = ${resistanceOhm} Ω):`);
    steps.push(`Tensão: V = I × R = ${voltageV.toFixed(2)} V`);
    steps.push(`Potência: P = V × I = ${powerW.toFixed(1)} W`);
  } else if (powerW && currentA) {
    voltageV = powerW / currentA;
    resistanceOhm = voltageV / currentA;
    steps.push(`Com Potência (P = ${powerW} W) e Corrente (I = ${currentA} A):`);
    steps.push(`Tensão: V = P / I = ${voltageV.toFixed(2)} V`);
    steps.push(`Resistência: R = V / I = ${resistanceOhm.toFixed(2)} Ω`);
  } else if (powerW && resistanceOhm) {
    currentA = Math.sqrt(powerW / resistanceOhm);
    voltageV = currentA * resistanceOhm;
    steps.push(`Com Potência (P = ${powerW} W) e Resistência (R = ${resistanceOhm} Ω):`);
    steps.push(`Corrente: I = √(P / R) = ${currentA.toFixed(2)} A`);
    steps.push(`Tensão: V = I × R = ${voltageV.toFixed(2)} V`);
  } else {
    throw new Error("Informe pelo menos duas grandezas válidas maiores que zero.");
  }

  const monthlyKwh = ((powerW ?? 0) * hours * 30) / 1000;
  const monthlyCost = monthlyKwh * price;
  steps.push(`Consumo estimado (${hours}h/dia × 30 dias): ${monthlyKwh.toFixed(1)} kWh/mês`);

  return {
    voltageV: Number((voltageV ?? 0).toFixed(2)),
    currentA: Number((currentA ?? 0).toFixed(2)),
    resistanceOhm: Number((resistanceOhm ?? 0).toFixed(2)),
    powerW: Number((powerW ?? 0).toFixed(2)),
    monthlyKwh: Number(monthlyKwh.toFixed(2)),
    monthlyCost: Number(monthlyCost.toFixed(2)),
    steps,
  };
}

/**
 * Dimensionamento completo de circuito segundo critérios da ABNT NBR 5410:
 * 1. Corrente de projeto (Ib)
 * 2. Fatores de correção de temperatura (Ft) e agrupamento (Fc)
 * 3. Capacidade de condução (Tabela 36) + seção mínima (Tabela 47)
 * 4. Queda de tensão máxima 4% em circuito terminal (Item 6.2.7.1)
 * 5. Coordenação condutor x disjuntor (Ib <= In <= Iz_corrigida)
 */
export function dimensionCircuit(input: CircuitSizingInput): CircuitSizingResult {
  const powerW = Math.max(1, input.powerW);
  const voltageV = Math.max(12, input.voltageV);
  const lengthM = Math.max(1, input.lengthM);
  const fp = input.powerFactor ?? (input.circuitType === "motor" ? 0.85 : input.circuitType === "iluminacao" ? 0.92 : 1.0);

  const isThreePhase = input.supplyType === "trifasico";
  const designCurrentA = isThreePhase
    ? powerW / (Math.sqrt(3) * voltageV * fp)
    : powerW / (voltageV * fp);

  const tempFactor = getTemperatureFactor(input.ambientTempC);
  const groupingFactor = getGroupingFactor(input.groupedCircuits);
  const combinedFactor = tempFactor * groupingFactor;
  const requiredAmpacityA = designCurrentA / combinedFactor;

  const minSection = getMinimumSectionMm2(input.circuitType);
  const loadedIdx = isThreePhase ? 1 : 0; // 0 = 2 condutores, 1 = 3 condutores

  // Resistividade do cobre a 70°C (operação PVC): 0.0217 Ω·mm²/m
  const rhoCopper70 = 0.0217;
  const kFactor = isThreePhase ? Math.sqrt(3) : 2;
  const maxVoltageDropPct = 4.0;

  let chosenSection: number = STANDARD_SECTIONS[STANDARD_SECTIONS.length - 1];
  let baseAmpacity = 0;
  let correctedAmpacity = 0;
  let voltageDropV = 0;
  let voltageDropPct = 0;
  let upsizedForVoltageDrop = false;

  // Passo A: encontra seção por ampacidade + seção mínima
  let ampacitySection: number = STANDARD_SECTIONS[STANDARD_SECTIONS.length - 1];
  for (const sec of STANDARD_SECTIONS) {
    if (sec < minSection) continue;
    const base = AMPACITY_TABLE[input.installMethod][sec][loadedIdx];
    const corr = base * combinedFactor;
    if (corr >= designCurrentA) {
      ampacitySection = sec;
      break;
    }
  }

  // Passo B: verifica queda de tensão (<= 4%) e aumenta seção se necessário
  for (const sec of STANDARD_SECTIONS) {
    if (sec < ampacitySection) continue;
    const base = AMPACITY_TABLE[input.installMethod][sec][loadedIdx];
    const corr = base * combinedFactor;
    const dv = (kFactor * rhoCopper70 * lengthM * designCurrentA) / sec;
    const dvPct = (dv / voltageV) * 100;

    chosenSection = sec;
    baseAmpacity = base;
    correctedAmpacity = corr;
    voltageDropV = dv;
    voltageDropPct = dvPct;

    if (dvPct <= maxVoltageDropPct) {
      upsizedForVoltageDrop = sec > ampacitySection;
      break;
    }
  }

  // Passo C: coordenação com disjuntor (Ib <= In <= Iz_corrigida)
  let recommendedBreakerA =
    STANDARD_BREAKERS.find((b) => b >= designCurrentA * 1.05 && b <= correctedAmpacity) ??
    STANDARD_BREAKERS.find((b) => b >= designCurrentA && b <= correctedAmpacity);

  let coordinationOk = true;
  if (!recommendedBreakerA) {
    // Se não houver disjuntor entre Ib e Iz_corrigida, sobe a seção do cabo em 1 degrau
    const nextIdx = STANDARD_SECTIONS.findIndex((s) => s > chosenSection);
    if (nextIdx !== -1) {
      chosenSection = STANDARD_SECTIONS[nextIdx];
      baseAmpacity = AMPACITY_TABLE[input.installMethod][chosenSection][loadedIdx];
      correctedAmpacity = baseAmpacity * combinedFactor;
      voltageDropV = (kFactor * rhoCopper70 * lengthM * designCurrentA) / chosenSection;
      voltageDropPct = (voltageDropV / voltageV) * 100;
      recommendedBreakerA = STANDARD_BREAKERS.find(
        (b) => b >= designCurrentA && b <= correctedAmpacity
      );
    }
  }

  if (!recommendedBreakerA) {
    coordinationOk = false;
    recommendedBreakerA =
      STANDARD_BREAKERS.find((b) => b >= designCurrentA) ??
      STANDARD_BREAKERS[STANDARD_BREAKERS.length - 1];
  }

  const breakerCurve: "B" | "C" =
    input.circuitType === "iluminacao" ||
    input.equipmentName.toLowerCase().includes("chuveiro") ||
    input.equipmentName.toLowerCase().includes("torneira")
      ? "B"
      : "C";

  const breakerPoles: 1 | 2 | 3 =
    input.supplyType === "trifasico" ? 3 : input.supplyType === "bifasico" ? 2 : 1;

  const explanationSteps = [
    `1. Carga analisada: ${input.equipmentName || "Circuito"} de ${powerW} W em ${voltageV} V (${input.supplyType}), fator de potência ${fp.toFixed(2)}.`,
    `2. Corrente de projeto (Ib): ${designCurrentA.toFixed(2)} A.`,
    `3. Fatores de correção (NBR 5410): Temperatura (${input.ambientTempC}°C → Ft = ${tempFactor.toFixed(2)}) × Agrupamento (${input.groupedCircuits} circuito(s) → Fc = ${groupingFactor.toFixed(2)}) = ${combinedFactor.toFixed(2)}.`,
    `4. Seção mínima normativa (Tabela 47) para ${input.circuitType === "iluminacao" ? "iluminação" : "força/tomadas"}: ${minSection.toFixed(1)} mm².`,
    `5. Cabo candidato: ${chosenSection} mm² (cobre, PVC 70°C, método ${input.installMethod}) com capacidade corrigida de ${correctedAmpacity.toFixed(1)} A.`,
    `6. Queda de tensão estimada em ${lengthM} m: ${voltageDropV.toFixed(2)} V (${voltageDropPct.toFixed(2)}%) — ${voltageDropPct <= 4 ? "dentro do limite de 4% para circuito terminal" : "ACIMA de 4%, requer seção maior ou redução de percurso"}.`,
    `7. Proteção candidata: Disjuntor DIN ${breakerPoles === 1 ? "Monopolar" : breakerPoles === 2 ? "Bipolar" : "Tripolar"} ${recommendedBreakerA} A Curva ${breakerCurve} (Ib = ${designCurrentA.toFixed(1)} A ≤ In = ${recommendedBreakerA} A ≤ Iz = ${correctedAmpacity.toFixed(1)} A).`,
  ];

  const pendingConfirmations = [
    "Confirmar corrente de curto-circuito presumida no quadro (capacidade de interrupção kA do disjuntor).",
    "Confirmar se o percurso real possui trechos com maior agrupamento de circuitos ou fontes de calor.",
    "Verificar exigência de dispositivo DR (30 mA) para áreas molhadas, tomadas e circuitos externos (NBR 5410 item 5.1.3.2.2).",
    "Validar o dimensionamento final com profissional habilitado antes da execução definitiva.",
  ];

  const safetyWarnings = [
    "Nunca substitua um disjuntor por outro de maior amperagem sem redimensionar o cabo correspondente — risco real de superaquecimento e incêndio.",
    "Nenhuma combinação de fio e disjuntor é universal: temperatura, agrupamento e comprimento alteram o resultado.",
    "Antes de qualquer intervenção física, desenergize, bloqueie o circuito e confirme ausência de tensão (NR-10).",
  ];

  if (voltageDropPct > 4) {
    safetyWarnings.unshift(
      `Atenção: queda de tensão estimada (${voltageDropPct.toFixed(2)}%) ultrapassou o limite de 4% da NBR 5410.`
    );
  }

  return {
    designCurrentA: Number(designCurrentA.toFixed(2)),
    tempFactor,
    groupingFactor,
    requiredAmpacityA: Number(requiredAmpacityA.toFixed(2)),
    recommendedSectionMm2: chosenSection,
    cableBaseAmpacityA: baseAmpacity,
    cableCorrectedAmpacityA: Number(correctedAmpacity.toFixed(1)),
    voltageDropV: Number(voltageDropV.toFixed(2)),
    voltageDropPct: Number(voltageDropPct.toFixed(2)),
    upsizedForVoltageDrop,
    recommendedBreakerA,
    breakerCurve,
    breakerPoles,
    coordinationOk,
    explanationSteps,
    pendingConfirmations,
    safetyWarnings,
    normReference: "ABNT NBR 5410:2004 (Tabelas 36, 40, 42, 47 e itens 5.3.4 / 6.2.7.1)",
  };
}

/**
 * Taxa de ocupação de eletrodutos (NBR 5410 item 6.2.11.1.6)
 */
export interface ConduitInput {
  wireSectionMm2: number;
  wireCount: number;
}

export interface ConduitResult {
  totalWireAreaMm2: number;
  maxAllowedFillPct: number;
  recommendedDiameterMm: number;
  actualFillPct: number;
  explanation: string;
}

// Diâmetro externo aproximado de cabo flexível 750V PVC (mm) — NBR NM 247-3
const CABLE_OUTER_DIAMETER_MM: Record<number, number> = {
  1.5: 2.9,
  2.5: 3.5,
  4: 4.1,
  6: 4.8,
  10: 6.2,
  16: 7.4,
  25: 9.2,
  35: 10.6,
};

// Eletrodutos PVC rígido/corrugado — diâmetro nominal (mm) e área interna útil aproximada (mm²)
const CONDUIT_SIZES = [
  { nominalMm: 16, internalDiameterMm: 12.2 },
  { nominalMm: 20, internalDiameterMm: 15.6 },
  { nominalMm: 25, internalDiameterMm: 20.2 },
  { nominalMm: 32, internalDiameterMm: 26.8 },
  { nominalMm: 40, internalDiameterMm: 34.0 },
  { nominalMm: 50, internalDiameterMm: 43.0 },
];

export function calculateConduitOccupancy(input: ConduitInput): ConduitResult {
  const count = Math.max(1, Math.round(input.wireCount));
  const outerD = CABLE_OUTER_DIAMETER_MM[input.wireSectionMm2] ?? 4.8;
  const singleArea = Math.PI * Math.pow(outerD / 2, 2);
  const totalWireAreaMm2 = singleArea * count;

  // NBR 5410 item 6.2.11.1.6
  const maxAllowedFillPct = count === 1 ? 53 : count === 2 ? 31 : 40;

  let chosen = CONDUIT_SIZES[CONDUIT_SIZES.length - 1];
  let actualFillPct = 100;

  for (const conduit of CONDUIT_SIZES) {
    const internalArea = Math.PI * Math.pow(conduit.internalDiameterMm / 2, 2);
    const fillPct = (totalWireAreaMm2 / internalArea) * 100;
    chosen = conduit;
    actualFillPct = fillPct;
    if (fillPct <= maxAllowedFillPct) {
      break;
    }
  }

  return {
    totalWireAreaMm2: Number(totalWireAreaMm2.toFixed(1)),
    maxAllowedFillPct,
    recommendedDiameterMm: chosen.nominalMm,
    actualFillPct: Number(actualFillPct.toFixed(1)),
    explanation: `Para ${count} condutor(es) de ${input.wireSectionMm2} mm², o limite normativo de ocupação é ${maxAllowedFillPct}% (NBR 5410). O eletroduto de ${chosen.nominalMm} mm atinge ${actualFillPct.toFixed(1)}% de ocupação.`,
  };
}

/**
 * Cálculo de Demanda Residencial simplificado (NBR 5410 / critérios de concessionárias)
 */
export interface DemandInput {
  areaM2: number;
  roomsCount: number;
  tueLoadsW: number[];
}

export interface DemandResult {
  lightingVa: number;
  tugVa: number;
  tueW: number;
  totalInstalledW: number;
  demandFactor: number;
  estimatedDemandW: number;
  suggestedSupply: SupplySystem;
  suggestedCircuits: { name: string; category: CircuitCategory; powerW: number }[];
}

export function calculateResidentialDemand(input: DemandInput): DemandResult {
  const area = Math.max(10, input.areaM2);
  const rooms = Math.max(1, input.roomsCount);
  // NBR 5410 item 9.5.2.1: 100 VA primeiros 6 m² + 60 VA a cada 4 m² inteiros (estimativa global didática)
  const lightingVa = Math.max(100, 100 + Math.floor(Math.max(0, area - 6) / 4) * 60);
  // Estimativa didática de TUGs: ~300 VA por cômodo + 600 VA extras cozinha/serviço
  const tugVa = rooms * 300 + 1200;
  const tueW = input.tueLoadsW.reduce((acc, w) => acc + Math.max(0, w), 0);

  const totalInstalledW = Math.round(lightingVa * 0.92 + tugVa * 0.85 + tueW);
  const demandFactor = totalInstalledW <= 8000 ? 0.8 : totalInstalledW <= 15000 ? 0.68 : 0.58;
  const estimatedDemandW = Math.round(totalInstalledW * demandFactor);

  const suggestedSupply: SupplySystem =
    estimatedDemandW <= 10000 ? "monofasico" : estimatedDemandW <= 22000 ? "bifasico" : "trifasico";

  const suggestedCircuits: { name: string; category: CircuitCategory; powerW: number }[] = [
    { name: "Iluminação Social / Geral", category: "iluminacao", powerW: Math.round(lightingVa * 0.92) },
    { name: "Tomadas Uso Geral (Sala/Quartos)", category: "tug", powerW: Math.round(tugVa * 0.5) },
    { name: "Tomadas Cozinha / Área de Serviço", category: "tug", powerW: Math.round(tugVa * 0.5) },
  ];

  input.tueLoadsW.forEach((w, idx) => {
    if (w > 0) {
      suggestedCircuits.push({
        name: `Equipamento Dedicado (TUE ${idx + 1})`,
        category: "tue",
        powerW: w,
      });
    }
  });

  return {
    lightingVa,
    tugVa,
    tueW,
    totalInstalledW,
    demandFactor,
    estimatedDemandW,
    suggestedSupply,
    suggestedCircuits,
  };
}

/**
 * Gerador Técnico de Proposta de Quadro de Distribuição (QDC)
 */
export function proposeDistributionPanel(params: {
  propertyType: string;
  supplySystem: SupplySystem;
  voltageLabel: "127V" | "220V" | "127/220V" | "220/380V";
  circuits: CircuitSpec[];
  groupedCircuits?: number;
  ambientTempC?: number;
}): PanelProposal {
  const grouped = params.groupedCircuits ?? Math.min(4, Math.max(1, Math.ceil(params.circuits.length / 2)));
  const tempC = params.ambientTempC ?? 30;
  const phaseColors = ["#EF4444", "#F59E0B", "#A855F7"]; // Vermelho, Laranja/Marrom, Roxo (cores didáticas de fase)

  const proposals: PanelCircuitProposal[] = params.circuits.map((c, idx) => {
    const circuitSupply: SupplySystem =
      c.voltageV >= 220 && params.voltageLabel === "127/220V"
        ? "bifasico"
        : params.supplySystem === "trifasico" && c.voltageV >= 380
        ? "trifasico"
        : "monofasico";

    const sized = dimensionCircuit({
      equipmentName: c.name,
      powerW: c.powerW,
      voltageV: c.voltageV,
      supplyType: circuitSupply,
      lengthM: c.lengthM,
      installMethod: "B1",
      groupedCircuits: grouped,
      ambientTempC: tempC,
      circuitType: c.category,
      powerFactor: c.powerFactor,
    });

    return {
      id: c.id,
      code: `C${idx + 1}`,
      name: c.name,
      category: c.category,
      powerW: c.powerW,
      voltageV: c.voltageV,
      currentA: sized.designCurrentA,
      wireSectionMm2: sized.recommendedSectionMm2,
      breakerA: sized.recommendedBreakerA,
      breakerCurve: sized.breakerCurve,
      poles: sized.breakerPoles,
      protectedByDr: c.needsDr ?? true,
      phaseColor: phaseColors[idx % phaseColors.length],
    };
  });

  const totalInstalledW = proposals.reduce((sum, c) => sum + c.powerW, 0);
  const demandFactor = totalInstalledW <= 8000 ? 0.8 : totalInstalledW <= 18000 ? 0.65 : 0.55;
  const estimatedDemandW = Math.round(totalInstalledW * demandFactor);

  const lineVoltage =
    params.voltageLabel === "220/380V" ? 380 : params.voltageLabel === "127V" ? 127 : 220;

  const mainCurrentA =
    params.supplySystem === "trifasico"
      ? estimatedDemandW / (Math.sqrt(3) * lineVoltage * 0.92)
      : estimatedDemandW / (lineVoltage * 0.92);

  const mainBreakerPoles: 1 | 2 | 3 =
    params.supplySystem === "trifasico" ? 3 : params.supplySystem === "bifasico" ? 2 : 1;

  const mainBreakerA =
    STANDARD_BREAKERS.find((b) => b >= Math.max(32, mainCurrentA)) ?? 63;

  const mainCableMm2 =
    mainBreakerA <= 40 ? 6 : mainBreakerA <= 50 ? 10 : mainBreakerA <= 63 ? 16 : 25;

  const idrPoles: 2 | 4 = params.supplySystem === "trifasico" ? 4 : 2;
  const idrRatingA = mainBreakerA <= 40 ? 40 : mainBreakerA <= 63 ? 63 : 80;

  const dpsCount =
    params.supplySystem === "trifasico" ? 4 : params.supplySystem === "bifasico" ? 3 : 2;
  const dpsSpec =
    params.voltageLabel === "220/380V" || params.voltageLabel === "220V"
      ? "Classe II — 275V / 20kA~45kA"
      : "Classe II — 175V ou 275V / 20kA~45kA";

  const circuitModules = proposals.reduce((sum, c) => sum + c.poles, 0);
  const totalDinModules = mainBreakerPoles + idrPoles + dpsCount + circuitModules;
  // Reserva técnica recomendada pela NBR 5410 (mínimo ~20-30% de espaço livre)
  const withReserve = Math.ceil(totalDinModules * 1.3);
  const standardBoxes = [8, 12, 16, 18, 24, 36, 48];
  const recommendedBoxModules =
    standardBoxes.find((s) => s >= withReserve) ?? 48;

  const materials: PanelMaterialItem[] = [
    {
      name: `Quadro de Distribuição (QDC) ${recommendedBoxModules} módulos DIN`,
      spec: "Embutir ou sobrepor com barramento neutro e terra",
      qty: 1,
      unit: "un",
    },
    {
      name: `Disjuntor Geral DIN ${mainBreakerPoles === 1 ? "Monopolar" : mainBreakerPoles === 2 ? "Bipolar" : "Tripolar"} ${mainBreakerA}A Curva C`,
      spec: "NBR NM 60898 — capacidade mínima 3kA a 6kA",
      qty: 1,
      unit: "un",
    },
    {
      name: `Interruptor Diferencial Residual (IDR) ${idrPoles}P ${idrRatingA}A / 30mA`,
      spec: "Proteção contra choques elétricos e fugas de corrente",
      qty: 1,
      unit: "un",
    },
    {
      name: `Dispositivo de Proteção contra Surtos (DPS)`,
      spec: dpsSpec,
      qty: dpsCount,
      unit: "un",
    },
    {
      name: "Barramento de Neutro (Azul) + Barramento de Terra PE (Verde)",
      spec: "Isolado para quadro DIN",
      qty: 1,
      unit: "kit",
    },
    {
      name: `Barramento Pente (${mainBreakerPoles === 1 ? "Monofásico" : mainBreakerPoles === 2 ? "Bifásico" : "Trifásico"})`,
      spec: `Compatível com ${mainBreakerA}A+`,
      qty: 1,
      unit: "un",
    },
    {
      name: `Cabo Flexível ${mainCableMm2} mm² (Alimentação / Interligação QDC)`,
      spec: "Cores NBR 5410: Fase, Neutro (Azul-claro), Terra (Verde)",
      qty: 10,
      unit: "m",
    },
  ];

  // Agrupa disjuntores parciais iguais na lista de materiais
  const breakerGroups = new Map<string, number>();
  for (const c of proposals) {
    const key = `Disjuntor DIN ${c.poles}P ${c.breakerA}A Curva ${c.breakerCurve}`;
    breakerGroups.set(key, (breakerGroups.get(key) ?? 0) + 1);
  }
  for (const [label, qty] of breakerGroups.entries()) {
    materials.push({
      name: label,
      spec: "Proteção de circuito terminal",
      qty,
      unit: "un",
    });
  }

  // Agrupa cabos de circuitos por seção
  const cableSections = new Set(proposals.map((c) => c.wireSectionMm2));
  for (const sec of cableSections) {
    const totalM = proposals
      .filter((c) => c.wireSectionMm2 === sec)
      .reduce((acc, c) => acc + c.powerW * 0 + 30, 0);
    materials.push({
      name: `Cabo Flexível ${sec} mm² 750V (Fase, Neutro e Terra)`,
      spec: "Cobre, isolação PVC 70°C — NBR NM 247-3",
      qty: totalM,
      unit: "m",
    });
  }

  materials.push({
    name: "Terminais tubulares (ilhós) e anilhas identificadoras",
    spec: "Para acabamento seguro e identificação de todos os circuitos",
    qty: 1,
    unit: "kit",
  });

  const warnings = [
    "Proposta didática preliminar baseada na ABNT NBR 5410. Confirme o padrão de entrada da concessionária local.",
    "Sempre utilize cores padronizadas: Azul-claro para Neutro, Verde/Verde-amarelo para Terra (PE) e cores distintas para Fases.",
    "Mantenha reserva de espaço no quadro (mínimo 20% a 30%) para futuras ampliações e dissipação térmica.",
    "Montagem e energização real exigem procedimento NR-10 e validação por profissional qualificado.",
  ];

  return {
    propertyType: params.propertyType,
    supplySystem: params.supplySystem,
    voltageLabel: params.voltageLabel,
    totalInstalledW,
    demandFactor,
    estimatedDemandW,
    mainCurrentA: Number(mainCurrentA.toFixed(1)),
    mainBreakerA,
    mainBreakerPoles,
    mainCableMm2,
    idrRatingA,
    idrPoles,
    dpsCount,
    dpsSpec,
    totalDinModules,
    recommendedBoxModules,
    circuits: proposals,
    materials,
    warnings,
  };
}
