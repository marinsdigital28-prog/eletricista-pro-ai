import React, { useMemo, useState } from "react";
import { Calculator, Zap, Gauge, Home, CircleDot, CheckCircle2, AlertTriangle } from "lucide-react";
import {
  calculateConduitOccupancy,
  calculateOhmAndPower,
  calculateResidentialDemand,
  dimensionCircuit,
} from "../lib/electrical";
import { SafetyBanner } from "../components/SafetyBanner";
import type { CircuitCategory, InstallMethod, SupplySystem } from "../types";

const DIDACTIC_EXAMPLES = [
  { label: "Chuveiro 5500W (220V Bi)", equipmentName: "Chuveiro Elétrico", powerW: 5500, voltageV: 220, supplyType: "bifasico" as SupplySystem, lengthM: 15, installMethod: "B1" as InstallMethod, groupedCircuits: 1, ambientTempC: 30, circuitType: "tue" as CircuitCategory },
  { label: "Chuveiro 5500W (127V Mono)", equipmentName: "Chuveiro Elétrico 127V", powerW: 5500, voltageV: 127, supplyType: "monofasico" as SupplySystem, lengthM: 15, installMethod: "B1" as InstallMethod, groupedCircuits: 1, ambientTempC: 30, circuitType: "tue" as CircuitCategory },
  { label: "Ar Split 12000 BTU (220V)", equipmentName: "Ar-Condicionado Split", powerW: 1300, voltageV: 220, supplyType: "bifasico" as SupplySystem, lengthM: 18, installMethod: "B1" as InstallMethod, groupedCircuits: 2, ambientTempC: 35, circuitType: "motor" as CircuitCategory },
  { label: "Tomadas Cozinha (127V)", equipmentName: "Tomadas Cozinha", powerW: 2000, voltageV: 127, supplyType: "monofasico" as SupplySystem, lengthM: 16, installMethod: "B1" as InstallMethod, groupedCircuits: 3, ambientTempC: 30, circuitType: "tug" as CircuitCategory },
  { label: "Bomba Poço 60m (127V)", equipmentName: "Bomba d'Água Longa Distância", powerW: 1500, voltageV: 127, supplyType: "monofasico" as SupplySystem, lengthM: 60, installMethod: "B1" as InstallMethod, groupedCircuits: 1, ambientTempC: 30, circuitType: "motor" as CircuitCategory },
];

export const CalculatorsModule: React.FC = () => {
  const [tab, setTab] = useState<"sizing" | "ohm" | "demand" | "conduit">("sizing");

  // Sizing state
  const [equipmentName, setEquipmentName] = useState("Chuveiro Elétrico");
  const [powerW, setPowerW] = useState(5500);
  const [voltageV, setVoltageV] = useState(220);
  const [supplyType, setSupplyType] = useState<SupplySystem>("bifasico");
  const [lengthM, setLengthM] = useState(15);
  const [installMethod, setInstallMethod] = useState<InstallMethod>("B1");
  const [groupedCircuits, setGroupedCircuits] = useState(1);
  const [ambientTempC, setAmbientTempC] = useState(30);
  const [circuitType, setCircuitType] = useState<CircuitCategory>("tue");

  // Ohm state
  const [ohmV, setOhmV] = useState<string>("220");
  const [ohmP, setOhmP] = useState<string>("5500");
  const [ohmI, setOhmI] = useState<string>("");
  const [ohmR, setOhmR] = useState<string>("");
  const [ohmHours, setOhmHours] = useState(1);
  const [kwhPrice, setKwhPrice] = useState(0.95);

  // Demand state
  const [areaM2, setAreaM2] = useState(70);
  const [roomsCount, setRoomsCount] = useState(6);
  const [tueListText, setTueListText] = useState("5500, 1400, 1500");

  // Conduit state
  const [wireSec, setWireSec] = useState(2.5);
  const [wireCount, setWireCount] = useState(6);

  const sizingResult = useMemo(
    () =>
      dimensionCircuit({
        equipmentName,
        powerW,
        voltageV,
        supplyType,
        lengthM,
        installMethod,
        groupedCircuits,
        ambientTempC,
        circuitType,
      }),
    [equipmentName, powerW, voltageV, supplyType, lengthM, installMethod, groupedCircuits, ambientTempC, circuitType]
  );

  const ohmResult = useMemo(() => {
    try {
      return calculateOhmAndPower({
        voltageV: ohmV ? Number(ohmV) : undefined,
        powerW: ohmP ? Number(ohmP) : undefined,
        currentA: ohmI ? Number(ohmI) : undefined,
        resistanceOhm: ohmR ? Number(ohmR) : undefined,
        hoursPerDay: ohmHours,
        kwhPrice,
      });
    } catch {
      return null;
    }
  }, [ohmV, ohmP, ohmI, ohmR, ohmHours, kwhPrice]);

  const demandResult = useMemo(() => {
    const tues = tueListText
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n > 0);
    return calculateResidentialDemand({ areaM2, roomsCount, tueLoadsW: tues });
  }, [areaM2, roomsCount, tueListText]);

  const conduitResult = useMemo(
    () => calculateConduitOccupancy({ wireSectionMm2: wireSec, wireCount }),
    [wireSec, wireCount]
  );

  const loadExample = (ex: (typeof DIDACTIC_EXAMPLES)[number]) => {
    setEquipmentName(ex.equipmentName);
    setPowerW(ex.powerW);
    setVoltageV(ex.voltageV);
    setSupplyType(ex.supplyType);
    setLengthM(ex.lengthM);
    setInstallMethod(ex.installMethod);
    setGroupedCircuits(ex.groupedCircuits);
    setAmbientTempC(ex.ambientTempC);
    setCircuitType(ex.circuitType);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
          <Calculator className="w-4 h-4" /> Engenharia Técnica • ABNT NBR 5410
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          Qual Fio e Qual Disjuntor Utilizar?
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Cálculos determinísticos com justificativa passo a passo, fatores de correção de temperatura, agrupamento e queda de tensão.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "sizing", label: "Cabos & Disjuntores (NBR 5410)", icon: Zap },
          { id: "ohm", label: "Lei de Ohm & Consumo", icon: Gauge },
          { id: "demand", label: "Demanda Residencial", icon: Home },
          { id: "conduit", label: "Ocupação de Eletrodutos", icon: CircleDot },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                tab === t.id
                  ? "bg-yellow-400 text-black border-yellow-400"
                  : "bg-[#14181F] text-zinc-300 border-zinc-800 hover:border-zinc-600"
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === "sizing" && (
        <div className="space-y-5">
          {/* Didactic Examples */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-400 font-medium">Exemplos didáticos:</span>
            {DIDACTIC_EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                onClick={() => loadExample(ex)}
                className="px-2.5 py-1 rounded-lg bg-[#14181F] hover:bg-[#1C222D] border border-zinc-800 hover:border-yellow-400/50 text-xs text-zinc-200 transition cursor-pointer"
              >
                {ex.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Inputs */}
            <div className="lg:col-span-5 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
              <h2 className="text-sm font-bold text-yellow-400 uppercase tracking-wider">Parâmetros do Circuito</h2>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Equipamento / Circuito</label>
                <input
                  value={equipmentName}
                  onChange={(e) => setEquipmentName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Potência (Watts)</label>
                  <input
                    type="number"
                    min={10}
                    value={powerW}
                    onChange={(e) => setPowerW(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Tensão (Volts)</label>
                  <select
                    value={voltageV}
                    onChange={(e) => setVoltageV(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono"
                  >
                    <option value={127}>127 V</option>
                    <option value={220}>220 V</option>
                    <option value={380}>380 V</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Alimentação</label>
                  <select
                    value={supplyType}
                    onChange={(e) => setSupplyType(e.target.value as SupplySystem)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white"
                  >
                    <option value="monofasico">Monofásico (F+N)</option>
                    <option value="bifasico">Bifásico (F+F)</option>
                    <option value="trifasico">Trifásico (3F)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Tipo de Circuito</label>
                  <select
                    value={circuitType}
                    onChange={(e) => setCircuitType(e.target.value as CircuitCategory)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white"
                  >
                    <option value="iluminacao">Iluminação (mín. 1,5mm²)</option>
                    <option value="tug">Tomadas TUG (mín. 2,5mm²)</option>
                    <option value="tue">Uso Específico TUE</option>
                    <option value="motor">Motor / Ar-Condicionado</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Comprimento (metros)</label>
                  <input
                    type="number"
                    min={1}
                    max={250}
                    value={lengthM}
                    onChange={(e) => setLengthM(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Método de Instalação</label>
                  <select
                    value={installMethod}
                    onChange={(e) => setInstallMethod(e.target.value as InstallMethod)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white"
                  >
                    <option value="B1">B1 — Eletroduto embutido</option>
                    <option value="B2">B2 — Cabo multipolar em duto</option>
                    <option value="C">C — Sobre parede / aparente</option>
                    <option value="D">D — Eletroduto enterrado</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Circuitos agrupados: <strong className="text-white">{groupedCircuits}</strong></label>
                  <input
                    type="range"
                    min={1}
                    max={9}
                    value={groupedCircuits}
                    onChange={(e) => setGroupedCircuits(Number(e.target.value))}
                    className="w-full accent-yellow-400"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Temp. ambiente: <strong className="text-white">{ambientTempC}°C</strong></label>
                  <input
                    type="range"
                    min={20}
                    max={50}
                    step={5}
                    value={ambientTempC}
                    onChange={(e) => setAmbientTempC(Number(e.target.value))}
                    className="w-full accent-yellow-400"
                  />
                </div>
              </div>
            </div>

            {/* Results */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-3.5">
                  <p className="text-[11px] text-zinc-400">Corrente de Projeto (Ib)</p>
                  <p className="text-xl font-extrabold text-sky-400 font-mono mt-1">{sizingResult.designCurrentA} A</p>
                </div>
                <div className="rounded-2xl bg-[#14181F] border border-yellow-400/50 p-3.5">
                  <p className="text-[11px] text-zinc-400">Cabo Candidato</p>
                  <p className="text-xl font-extrabold text-yellow-400 font-mono mt-1">{sizingResult.recommendedSectionMm2} mm²</p>
                  <p className="text-[10px] text-zinc-400">Iz corr.: {sizingResult.cableCorrectedAmpacityA} A</p>
                </div>
                <div className="rounded-2xl bg-[#14181F] border border-emerald-500/40 p-3.5">
                  <p className="text-[11px] text-zinc-400">Disjuntor Candidato</p>
                  <p className="text-xl font-extrabold text-emerald-400 font-mono mt-1">
                    {sizingResult.recommendedBreakerA} A
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    {sizingResult.breakerPoles}P • Curva {sizingResult.breakerCurve}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-3.5">
                  <p className="text-[11px] text-zinc-400">Queda de Tensão</p>
                  <p className={`text-xl font-extrabold font-mono mt-1 ${sizingResult.voltageDropPct <= 4 ? "text-emerald-400" : "text-red-400"}`}>
                    {sizingResult.voltageDropPct}%
                  </p>
                  <p className="text-[10px] text-zinc-400">{sizingResult.voltageDropV} V (máx. 4%)</p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Como chegamos a este resultado (Passo a Passo)</h3>
                  <span className="text-[11px] font-mono text-yellow-400">{sizingResult.normReference}</span>
                </div>
                <div className="space-y-1.5">
                  {sizingResult.explanationSteps.map((step, i) => (
                    <p key={i} className="text-xs sm:text-sm text-zinc-300 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </p>
                  ))}
                </div>
                {sizingResult.upsizedForVoltageDrop && (
                  <div className="p-2.5 rounded-xl bg-sky-950/50 border border-sky-500/40 text-xs text-sky-200">
                    Nota didática: A seção do cabo foi aumentada automaticamente acima do mínimo por ampacidade para manter a queda de tensão abaixo de 4% em {lengthM} metros!
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2">
                <h3 className="text-xs font-bold text-zinc-400 uppercase">Dados que ainda precisam ser confirmados em campo</h3>
                <ul className="list-disc pl-4 text-xs text-zinc-300 space-y-1">
                  {sizingResult.pendingConfirmations.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>

              <SafetyBanner variant="warning" title="Avisos de Segurança Obrigatórios">
                <ul className="list-disc pl-4 space-y-0.5">
                  {sizingResult.safetyWarnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </SafetyBanner>
            </div>
          </div>
        </div>
      )}

      {tab === "ohm" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <h2 className="text-sm font-bold text-yellow-400 uppercase">Informe 2 grandezas (deixe as outras vazias)</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Tensão (V)</label>
                <input value={ohmV} onChange={(e) => setOhmV(e.target.value)} placeholder="Ex: 220" className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono" />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Potência (W)</label>
                <input value={ohmP} onChange={(e) => setOhmP(e.target.value)} placeholder="Ex: 5500" className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono" />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Corrente (A)</label>
                <input value={ohmI} onChange={(e) => setOhmI(e.target.value)} placeholder="Opcional" className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono" />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Resistência (Ω)</label>
                <input value={ohmR} onChange={(e) => setOhmR(e.target.value)} placeholder="Opcional" className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Uso por dia (horas)</label>
                <input type="number" step="0.5" min={0} value={ohmHours} onChange={(e) => setOhmHours(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono" />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Tarifa kWh (R$)</label>
                <input type="number" step="0.05" min={0} value={kwhPrice} onChange={(e) => setKwhPrice(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-4">
            {ohmResult ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                    <p className="text-[11px] text-zinc-400">Tensão</p>
                    <p className="text-lg font-extrabold text-white font-mono">{ohmResult.voltageV} V</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                    <p className="text-[11px] text-zinc-400">Corrente</p>
                    <p className="text-lg font-extrabold text-sky-400 font-mono">{ohmResult.currentA} A</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                    <p className="text-[11px] text-zinc-400">Resistência</p>
                    <p className="text-lg font-extrabold text-amber-400 font-mono">{ohmResult.resistanceOhm} Ω</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                    <p className="text-[11px] text-zinc-400">Potência</p>
                    <p className="text-lg font-extrabold text-yellow-400 font-mono">{ohmResult.powerW} W</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-500/35 flex flex-wrap justify-between gap-2">
                  <span className="text-xs text-emerald-200">Consumo estimado mensal ({ohmHours}h/dia × 30 dias):</span>
                  <span className="text-sm font-extrabold font-mono text-emerald-400">
                    {ohmResult.monthlyKwh} kWh/mês ≈ R$ {ohmResult.monthlyCost.toFixed(2)}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {ohmResult.steps.map((s, i) => (
                    <p key={i} className="text-xs sm:text-sm text-zinc-300 font-mono">{s}</p>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 text-amber-300 text-sm">
                <AlertTriangle className="w-4 h-4" /> Informe pelo menos duas grandezas válidas maiores que zero.
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "demand" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <h2 className="text-sm font-bold text-yellow-400 uppercase">Estimativa de Carga Residencial</h2>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Área total aproximada (m²)</label>
              <input type="number" min={15} value={areaM2} onChange={(e) => setAreaM2(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Quantidade de cômodos</label>
              <input type="number" min={1} value={roomsCount} onChange={(e) => setRoomsCount(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Equipamentos dedicados TUE em Watts (separados por vírgula)</label>
              <input value={tueListText} onChange={(e) => setTueListText(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono" />
              <p className="text-[11px] text-zinc-500 mt-1">Ex.: 5500 (chuveiro), 1400 (ar-condicionado), 1500 (micro-ondas)</p>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-[11px] text-zinc-400">Potência Instalada</p>
                <p className="text-lg font-extrabold text-white font-mono">{(demandResult.totalInstalledW / 1000).toFixed(2)} kW</p>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-[11px] text-zinc-400">Demanda Estimada (FD {demandResult.demandFactor})</p>
                <p className="text-lg font-extrabold text-yellow-400 font-mono">{(demandResult.estimatedDemandW / 1000).toFixed(2)} kW</p>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-[11px] text-zinc-400">Padrão Sugerido</p>
                <p className="text-lg font-extrabold text-emerald-400 uppercase">{demandResult.suggestedSupply}</p>
              </div>
            </div>
            <div>
              <h3 className="text-xs font-bold text-zinc-400 uppercase mb-2">Divisão Sugerida de Circuitos</h3>
              <div className="space-y-1.5">
                {demandResult.suggestedCircuits.map((c, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-xs">
                    <span className="font-semibold text-white">C{i + 1} — {c.name}</span>
                    <span className="font-mono text-yellow-400">{c.powerW} W ({c.category.toUpperCase()})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "conduit" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <h2 className="text-sm font-bold text-yellow-400 uppercase">Taxa de Ocupação de Eletrodutos (NBR 5410)</h2>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Seção dos condutores (mm²)</label>
              <select value={wireSec} onChange={(e) => setWireSec(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono">
                {[1.5, 2.5, 4, 6, 10, 16, 25].map((s) => (
                  <option key={s} value={s}>{s} mm²</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Quantidade total de fios no eletroduto (incluindo neutro e terra)</label>
              <input type="number" min={1} max={30} value={wireCount} onChange={(e) => setWireCount(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-mono" />
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-[11px] text-zinc-400">Eletroduto Recomendado</p>
                <p className="text-xl font-extrabold text-yellow-400 font-mono">Ø {conduitResult.recommendedDiameterMm} mm</p>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-[11px] text-zinc-400">Ocupação Real</p>
                <p className="text-xl font-extrabold text-emerald-400 font-mono">{conduitResult.actualFillPct}%</p>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-[11px] text-zinc-400">Limite NBR 5410</p>
                <p className="text-xl font-extrabold text-sky-400 font-mono">≤ {conduitResult.maxAllowedFillPct}%</p>
              </div>
            </div>
            <p className="text-sm text-zinc-300">{conduitResult.explanation}</p>
            <p className="text-xs text-zinc-500">
              Regra NBR 5410 (item 6.2.11.1.6): 1 condutor = máx. 53% • 2 condutores = máx. 31% • 3 ou mais condutores = máx. 40% da área interna livre.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
