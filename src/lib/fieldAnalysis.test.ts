import { describe, it, expect } from "vitest";
import {
  evaluateMeasurementPoint,
  analyzeFieldVisit,
  generateClientScript,
  type MeasurementPointInput,
} from "./fieldAnalysis";

describe("fieldAnalysis - Motor de Diagnóstico em Campo (NBR 5410 / PRODIST / NR-10)", () => {
  const baseOutlet: MeasurementPointInput = {
    id: "t1",
    label: "Tomada 1",
    room: "Quarto",
    kind: "outlet",
    nominalVoltageV: 127,
    circuitLimitA: 20,
  };

  it("retorna pendente quando nenhuma medição foi preenchida", () => {
    const res = evaluateMeasurementPoint(baseOutlet);
    expect(res.severity).toBe("pendente");
    expect(res.anomalies).toHaveLength(0);
  });

  it("retorna OK quando F-N, F-T, N-T e corrente estão dentro da norma", () => {
    const res = evaluateMeasurementPoint({
      ...baseOutlet,
      voltageFN: 127,
      voltageFT: 126,
      voltageNT: 1.2,
      currentA: 8,
    });
    expect(res.severity).toBe("ok");
    expect(res.anomalies).toHaveLength(0);
  });

  it("detecta circuito aberto quando F-N = 0V", () => {
    const res = evaluateMeasurementPoint({ ...baseOutlet, voltageFN: 0 });
    expect(res.severity).toBe("critico");
    expect(res.anomalies.some((a) => a.code === "OPEN_CIRCUIT")).toBe(true);
  });

  it("detecta subtensão em 127V (< 110V) e em 220V (< 198V)", () => {
    const r127 = evaluateMeasurementPoint({ ...baseOutlet, nominalVoltageV: 127, voltageFN: 102 });
    expect(r127.anomalies.some((a) => a.code === "UNDERVOLTAGE")).toBe(true);

    const r220 = evaluateMeasurementPoint({ ...baseOutlet, nominalVoltageV: 220, voltageFN: 190 });
    expect(r220.anomalies.some((a) => a.code === "UNDERVOLTAGE")).toBe(true);
  });

  it("detecta sobretensão crítica em 127V (> 135V) e em 220V (> 235V)", () => {
    const r127 = evaluateMeasurementPoint({ ...baseOutlet, nominalVoltageV: 127, voltageFN: 142 });
    expect(r127.severity).toBe("critico");
    expect(r127.anomalies.some((a) => a.code === "OVERVOLTAGE")).toBe(true);

    const r220 = evaluateMeasurementPoint({ ...baseOutlet, nominalVoltageV: 220, voltageFN: 245 });
    expect(r220.severity).toBe("critico");
    expect(r220.anomalies.some((a) => a.code === "OVERVOLTAGE")).toBe(true);
  });

  it("detecta ausência de aterramento quando F-N ok mas F-T = 0V (e crítico no chuveiro)", () => {
    const quarto = evaluateMeasurementPoint({ ...baseOutlet, voltageFN: 127, voltageFT: 0 });
    expect(quarto.severity).toBe("atencao");
    expect(quarto.anomalies.some((a) => a.code === "NO_GROUND")).toBe(true);

    const chuveiro = evaluateMeasurementPoint({
      ...baseOutlet,
      id: "ch1",
      label: "Chuveiro",
      room: "Banheiro",
      kind: "shower",
      nominalVoltageV: 220,
      circuitLimitA: 32,
      voltageFN: 220,
      voltageFT: 10,
    });
    expect(chuveiro.severity).toBe("critico");
    expect(chuveiro.anomalies.some((a) => a.code === "NO_GROUND")).toBe(true);
  });

  it("detecta tensão Neutro-Terra elevada (N-T > 5V)", () => {
    const res = evaluateMeasurementPoint({ ...baseOutlet, voltageFN: 127, voltageNT: 8.5 });
    expect(res.severity).toBe("atencao");
    expect(res.anomalies.some((a) => a.code === "HIGH_NT_VOLTAGE")).toBe(true);

    const resCrit = evaluateMeasurementPoint({ ...baseOutlet, voltageFN: 127, voltageNT: 22 });
    expect(resCrit.severity).toBe("critico");
  });

  it("detecta falha crítica quando o botão Teste T do IDR não desarma", () => {
    const res = evaluateMeasurementPoint({
      id: "qdc",
      label: "QDC Principal",
      room: "Corredor",
      kind: "qdc",
      nominalVoltageV: 127,
      circuitLimitA: 50,
      voltageFN: 127,
      idrTestPassed: false,
    });
    expect(res.severity).toBe("critico");
    expect(res.anomalies.some((a) => a.code === "IDR_FAILED")).toBe(true);
  });

  it("detecta sobrecarga severa quando corrente ultrapassa limite do circuito", () => {
    const res = evaluateMeasurementPoint({
      ...baseOutlet,
      voltageFN: 127,
      currentA: 26,
      circuitLimitA: 20,
    });
    expect(res.severity).toBe("critico");
    expect(res.anomalies.some((a) => a.code === "OVERLOAD")).toBe(true);
  });

  it("detecta emergência NR-10 quando há cheiro de queimado ou borne derretido", () => {
    const res = evaluateMeasurementPoint({
      ...baseOutlet,
      burnSmellOrMelted: true,
    });
    expect(res.severity).toBe("critico");
    expect(res.anomalies.some((a) => a.code === "BURN_EMERGENCY")).toBe(true);
  });

  it("agrega análise da visita completa e sugere materiais corretivos", () => {
    const summary = analyzeFieldVisit(
      [
        { ...baseOutlet, id: "t1", voltageFN: 127, voltageFT: 126, voltageNT: 1 },
        { ...baseOutlet, id: "t2", label: "Tomada 2", voltageFN: 0 },
        {
          id: "qdc",
          label: "QDC",
          room: "Corredor",
          kind: "qdc",
          nominalVoltageV: 127,
          circuitLimitA: 50,
          voltageFN: 127,
          idrTestPassed: false,
        },
      ],
      "tomada_sem_energia"
    );
    expect(summary.overallSeverity).toBe("critico");
    expect(summary.okCount).toBe(1);
    expect(summary.criticalCount).toBe(2);
    expect(summary.suggestedMaterials.some((m) => m.name.includes("IDR"))).toBe(true);
  });

  it("gera roteiro profissional personalizado para o cliente", () => {
    const script = generateClientScript("Carlos", "chuveiro_desarmando", "127_220v_bi");
    expect(script.opening).toContain("Carlos");
    expect(script.opening).toContain("Chuveiro desarmando");
    expect(script.nr10Notice).toContain("NR-10");
    expect(script.budgetAlignment).toContain("orçamento");
  });
});
