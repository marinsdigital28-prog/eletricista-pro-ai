import { describe, expect, it } from "vitest";
import {
  calculateConduitOccupancy,
  calculateOhmAndPower,
  calculateResidentialDemand,
  dimensionCircuit,
  proposeDistributionPanel,
} from "./electrical";

describe("Motor de Cálculos Elétricos — ABNT NBR 5410", () => {
  it("calcula Lei de Ohm e Potência corretamente a partir de V e P", () => {
    const res = calculateOhmAndPower({ voltageV: 220, powerW: 5500, hoursPerDay: 1, kwhPrice: 1.0 });
    expect(res.currentA).toBe(25);
    expect(res.resistanceOhm).toBe(8.8);
    expect(res.monthlyKwh).toBe(165);
    expect(res.monthlyCost).toBe(165);
  });

  it("respeita seção mínima de 1,5 mm² para iluminação e 2,5 mm² para tomadas", () => {
    const ilum = dimensionCircuit({
      equipmentName: "Iluminação Sala",
      powerW: 300,
      voltageV: 127,
      supplyType: "monofasico",
      lengthM: 12,
      installMethod: "B1",
      groupedCircuits: 1,
      ambientTempC: 30,
      circuitType: "iluminacao",
    });
    expect(ilum.recommendedSectionMm2).toBe(1.5);
    expect(ilum.recommendedBreakerA).toBe(10);

    const tug = dimensionCircuit({
      equipmentName: "Tomadas Quarto",
      powerW: 600,
      voltageV: 127,
      supplyType: "monofasico",
      lengthM: 12,
      installMethod: "B1",
      groupedCircuits: 1,
      ambientTempC: 30,
      circuitType: "tug",
    });
    expect(tug.recommendedSectionMm2).toBe(2.5);
  });

  it("dimensiona chuveiro 5500W em 220V bifásico com cabo 4mm² e disjuntor 32A em condição padrão", () => {
    const res = dimensionCircuit({
      equipmentName: "Chuveiro Elétrico",
      powerW: 5500,
      voltageV: 220,
      supplyType: "bifasico",
      lengthM: 15,
      installMethod: "B1",
      groupedCircuits: 1,
      ambientTempC: 30,
      circuitType: "tue",
    });
    expect(res.designCurrentA).toBe(25);
    expect(res.recommendedSectionMm2).toBe(4);
    expect(res.recommendedBreakerA).toBe(32);
    expect(res.breakerPoles).toBe(2);
    expect(res.breakerCurve).toBe("B");
    expect(res.voltageDropPct).toBeLessThanOrEqual(4);
  });

  it("aumenta a seção do cabo quando há agrupamento alto ou longa distância (queda de tensão > 4%)", () => {
    const longRun = dimensionCircuit({
      equipmentName: "Bomba de Poço",
      powerW: 2200,
      voltageV: 127,
      supplyType: "monofasico",
      lengthM: 60,
      installMethod: "B1",
      groupedCircuits: 1,
      ambientTempC: 30,
      circuitType: "motor",
    });
    expect(longRun.upsizedForVoltageDrop).toBe(true);
    expect(longRun.recommendedSectionMm2).toBeGreaterThanOrEqual(6);
    expect(longRun.voltageDropPct).toBeLessThanOrEqual(4);
  });

  it("calcula taxa de ocupação de eletroduto respeitando limite de 40% para 3+ condutores", () => {
    const res = calculateConduitOccupancy({ wireSectionMm2: 2.5, wireCount: 6 });
    expect(res.maxAllowedFillPct).toBe(40);
    expect(res.actualFillPct).toBeLessThanOrEqual(40);
    expect(res.recommendedDiameterMm).toBeGreaterThanOrEqual(20);
  });

  it("gera proposta completa de Quadro de Distribuição (QDC) com reserva de módulos DIN e lista de materiais", () => {
    const panel = proposeDistributionPanel({
      propertyType: "Residencial Médio",
      supplySystem: "bifasico",
      voltageLabel: "127/220V",
      circuits: [
        { id: "1", name: "Iluminação Geral", category: "iluminacao", powerW: 800, voltageV: 127, lengthM: 15 },
        { id: "2", name: "Tomadas TUG", category: "tug", powerW: 2000, voltageV: 127, lengthM: 18 },
        { id: "3", name: "Chuveiro Social", category: "tue", powerW: 5500, voltageV: 220, lengthM: 14 },
      ],
    });
    expect(panel.circuits.length).toBe(3);
    expect(panel.recommendedBoxModules).toBeGreaterThan(panel.totalDinModules);
    expect(panel.materials.length).toBeGreaterThan(5);
    expect(panel.idrPoles).toBe(2);
    expect(panel.dpsCount).toBe(3);
  });

  it("calcula demanda residencial com circuitos sugeridos", () => {
    const demand = calculateResidentialDemand({ areaM2: 75, roomsCount: 6, tueLoadsW: [5500, 1500] });
    expect(demand.totalInstalledW).toBeGreaterThan(8000);
    expect(demand.suggestedCircuits.length).toBe(5);
  });
});
