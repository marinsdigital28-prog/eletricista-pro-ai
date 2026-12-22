import React, { useMemo, useState } from "react";
import {
  Gamepad2,
  Zap,
  ShieldAlert,
  CheckCircle2,
  Volume2,
  VolumeX,
  Star,
  RotateCcw,
  Flame,
  Lightbulb,
  Power,
  Award,
} from "lucide-react";
import { playSound } from "../lib/sound";
import { loadGameProgress, saveHouseLevelResult } from "../lib/storage";
import type { GameProgressMap } from "../types";

interface HouseCircuitDef {
  id: string;
  code: string;
  name: string;
  roomId: string;
  roomLabel: string;
  category: "iluminacao" | "tug" | "tue" | "motor";
  powerW: number;
  voltageV: number;
  minCable: number;
  validBreakers: number[];
  idealCurve: "B" | "C";
  requiresDr: boolean;
  requiresGround: boolean;
  isTue: boolean;
  // Coordinates on SVG floor plan (viewBox 640x360)
  roomRect: { x: number; y: number; w: number; h: number };
  loadPos: { x: number; y: number };
}

interface HouseLevelDef {
  level: number;
  title: string;
  subtitle: string;
  supplyLabel: string;
  voltageV: number;
  requiredMainBreakerMin: number;
  requiredMainBreakerMax: number;
  circuits: HouseCircuitDef[];
}

const CABLE_AMPACITY_B1: Record<number, number> = {
  1.5: 17.5,
  2.5: 24,
  4: 32,
  6: 41,
  10: 57,
};

const HOUSE_LEVELS: HouseLevelDef[] = [
  {
    level: 1,
    title: "Nível 1 — Casa Compacta",
    subtitle: "127V Monofásica • 4 circuitos essenciais (Iluminação, TUG, Cozinha e Chuveiro)",
    supplyLabel: "127V Monofásica",
    voltageV: 127,
    requiredMainBreakerMin: 50,
    requiredMainBreakerMax: 63,
    circuits: [
      {
        id: "l1-c1", code: "C1", name: "Iluminação Geral", roomId: "sala", roomLabel: "Sala",
        category: "iluminacao", powerW: 400, voltageV: 127, minCable: 1.5, validBreakers: [10, 16], idealCurve: "B",
        requiresDr: false, requiresGround: false, isTue: false,
        roomRect: { x: 20, y: 20, w: 280, h: 160 }, loadPos: { x: 160, y: 95 },
      },
      {
        id: "l1-c2", code: "C2", name: "Tomadas Sala & Quarto", roomId: "quarto", roomLabel: "Quarto",
        category: "tug", powerW: 1200, voltageV: 127, minCable: 2.5, validBreakers: [16, 20], idealCurve: "C",
        requiresDr: true, requiresGround: true, isTue: false,
        roomRect: { x: 20, y: 180, w: 280, h: 160 }, loadPos: { x: 160, y: 265 },
      },
      {
        id: "l1-c3", code: "C3", name: "Tomadas Cozinha (Micro-ondas)", roomId: "cozinha", roomLabel: "Cozinha",
        category: "tug", powerW: 1800, voltageV: 127, minCable: 2.5, validBreakers: [20], idealCurve: "C",
        requiresDr: true, requiresGround: true, isTue: false,
        roomRect: { x: 300, y: 20, w: 320, h: 160 }, loadPos: { x: 460, y: 95 },
      },
      {
        id: "l1-c4", code: "C4", name: "Chuveiro Elétrico 4400W (127V)", roomId: "banheiro", roomLabel: "Banheiro",
        category: "tue", powerW: 4400, voltageV: 127, minCable: 6, validBreakers: [40], idealCurve: "B",
        requiresDr: true, requiresGround: true, isTue: true,
        roomRect: { x: 300, y: 180, w: 320, h: 160 }, loadPos: { x: 460, y: 265 },
      },
    ],
  },
  {
    level: 2,
    title: "Nível 2 — Residência Completa",
    subtitle: "127/220V Bifásica • 6 circuitos com Chuveiro 6800W (220V), Ar-Condicionado e Área de Serviço",
    supplyLabel: "127/220V Bifásica",
    voltageV: 220,
    requiredMainBreakerMin: 50,
    requiredMainBreakerMax: 63,
    circuits: [
      {
        id: "l2-c1", code: "C1", name: "Iluminação Social/Íntima", roomId: "sala", roomLabel: "Sala",
        category: "iluminacao", powerW: 700, voltageV: 127, minCable: 1.5, validBreakers: [10, 16], idealCurve: "B",
        requiresDr: false, requiresGround: false, isTue: false,
        roomRect: { x: 20, y: 20, w: 200, h: 160 }, loadPos: { x: 120, y: 95 },
      },
      {
        id: "l2-c2", code: "C2", name: "TUG Sala & Quarto 1", roomId: "q1", roomLabel: "Quarto 1",
        category: "tug", powerW: 1600, voltageV: 127, minCable: 2.5, validBreakers: [16, 20], idealCurve: "C",
        requiresDr: true, requiresGround: true, isTue: false,
        roomRect: { x: 20, y: 180, w: 200, h: 160 }, loadPos: { x: 120, y: 265 },
      },
      {
        id: "l2-c3", code: "C3", name: "Cozinha (TUG 20A)", roomId: "cozinha", roomLabel: "Cozinha",
        category: "tug", powerW: 2200, voltageV: 127, minCable: 2.5, validBreakers: [20], idealCurve: "C",
        requiresDr: true, requiresGround: true, isTue: false,
        roomRect: { x: 220, y: 20, w: 200, h: 160 }, loadPos: { x: 320, y: 95 },
      },
      {
        id: "l2-c4", code: "C4", name: "Área de Serviço (Lavadora)", roomId: "servico", roomLabel: "Lavanderia",
        category: "tug", powerW: 1500, voltageV: 127, minCable: 2.5, validBreakers: [16, 20], idealCurve: "C",
        requiresDr: true, requiresGround: true, isTue: false,
        roomRect: { x: 420, y: 20, w: 200, h: 160 }, loadPos: { x: 520, y: 95 },
      },
      {
        id: "l2-c5", code: "C5", name: "Chuveiro 6800W (220V Bi)", roomId: "banheiro", roomLabel: "Banheiro",
        category: "tue", powerW: 6800, voltageV: 220, minCable: 6, validBreakers: [32, 40], idealCurve: "B",
        requiresDr: true, requiresGround: true, isTue: true,
        roomRect: { x: 220, y: 180, w: 200, h: 160 }, loadPos: { x: 320, y: 265 },
      },
      {
        id: "l2-c6", code: "C6", name: "Ar-Condicionado Split (220V)", roomId: "q2", roomLabel: "Suíte",
        category: "motor", powerW: 1500, voltageV: 220, minCable: 2.5, validBreakers: [16, 20], idealCurve: "C",
        requiresDr: true, requiresGround: true, isTue: true,
        roomRect: { x: 420, y: 180, w: 200, h: 160 }, loadPos: { x: 520, y: 265 },
      },
    ],
  },
  {
    level: 3,
    title: "Nível 3 — Sobrado Moderno",
    subtitle: "220/380V Trifásico • 8 circuitos com Forno 3200W, Chuveiro 7500W, Ar 24k BTU e Bomba Externa",
    supplyLabel: "220/380V Trifásico",
    voltageV: 380,
    requiredMainBreakerMin: 63,
    requiredMainBreakerMax: 80,
    circuits: [
      {
        id: "l3-c1", code: "C1", name: "Iluminação + Paralelo Escada", roomId: "sala", roomLabel: "Sala / Escada",
        category: "iluminacao", powerW: 900, voltageV: 220, minCable: 1.5, validBreakers: [10, 16], idealCurve: "B",
        requiresDr: false, requiresGround: false, isTue: false,
        roomRect: { x: 20, y: 20, w: 150, h: 160 }, loadPos: { x: 95, y: 95 },
      },
      {
        id: "l3-c2", code: "C2", name: "TUG Social / Escritório", roomId: "escritorio", roomLabel: "Escritório",
        category: "tug", powerW: 2000, voltageV: 220, minCable: 2.5, validBreakers: [16, 20], idealCurve: "C",
        requiresDr: true, requiresGround: true, isTue: false,
        roomRect: { x: 20, y: 180, w: 150, h: 160 }, loadPos: { x: 95, y: 265 },
      },
      {
        id: "l3-c3", code: "C3", name: "Cozinha Gourmet (TUG)", roomId: "cozinha", roomLabel: "Cozinha",
        category: "tug", powerW: 2800, voltageV: 220, minCable: 2.5, validBreakers: [16, 20], idealCurve: "C",
        requiresDr: true, requiresGround: true, isTue: false,
        roomRect: { x: 170, y: 20, w: 150, h: 160 }, loadPos: { x: 245, y: 95 },
      },
      {
        id: "l3-c4", code: "C4", name: "Forno Elétrico 3200W", roomId: "forno", roomLabel: "Gourmet",
        category: "tue", powerW: 3200, voltageV: 220, minCable: 2.5, validBreakers: [20], idealCurve: "B",
        requiresDr: true, requiresGround: true, isTue: true,
        roomRect: { x: 320, y: 20, w: 150, h: 160 }, loadPos: { x: 395, y: 95 },
      },
      {
        id: "l3-c5", code: "C5", name: "Lavanderia Completa", roomId: "lav", roomLabel: "Lavanderia",
        category: "tug", powerW: 2200, voltageV: 220, minCable: 2.5, validBreakers: [16, 20], idealCurve: "C",
        requiresDr: true, requiresGround: true, isTue: false,
        roomRect: { x: 470, y: 20, w: 150, h: 160 }, loadPos: { x: 545, y: 95 },
      },
      {
        id: "l3-c6", code: "C6", name: "Chuveiro Suíte 7500W", roomId: "suite", roomLabel: "Banho Suíte",
        category: "tue", powerW: 7500, voltageV: 220, minCable: 6, validBreakers: [40], idealCurve: "B",
        requiresDr: true, requiresGround: true, isTue: true,
        roomRect: { x: 170, y: 180, w: 150, h: 160 }, loadPos: { x: 245, y: 265 },
      },
      {
        id: "l3-c7", code: "C7", name: "Ar-Condicionado 24k BTU", roomId: "ar", roomLabel: "Suíte Master",
        category: "motor", powerW: 2400, voltageV: 220, minCable: 2.5, validBreakers: [16, 20], idealCurve: "C",
        requiresDr: true, requiresGround: true, isTue: true,
        roomRect: { x: 320, y: 180, w: 150, h: 160 }, loadPos: { x: 395, y: 265 },
      },
      {
        id: "l3-c8", code: "C8", name: "Bomba Piscina / Área Externa", roomId: "externa", roomLabel: "Área Externa",
        category: "motor", powerW: 1500, voltageV: 220, minCable: 2.5, validBreakers: [16, 20], idealCurve: "C",
        requiresDr: true, requiresGround: true, isTue: true,
        roomRect: { x: 470, y: 180, w: 150, h: 160 }, loadPos: { x: 545, y: 265 },
      },
    ],
  },
];

interface PlayerCircuitState {
  breakerA: number;
  curve: "B" | "C";
  cableMm2: number;
  dedicated: boolean;
}

export const HouseGameModule: React.FC = () => {
  const [levelIdx, setLevelIdx] = useState(0);
  const [phase, setPhase] = useState<1 | 2 | 3 | 4>(1);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState<GameProgressMap>(loadGameProgress());

  const levelDef = HOUSE_LEVELS[levelIdx];

  // Phase 1: QDC State
  const [mainBreakerA, setMainBreakerA] = useState(50);
  const [hasDps, setHasDps] = useState(true);
  const [hasIdr, setHasIdr] = useState(true);
  const [hasBusbars, setHasBusbars] = useState(true);

  // Per-circuit player configuration
  const [circuitConfigs, setCircuitConfigs] = useState<Record<string, PlayerCircuitState>>(() =>
    buildDefaultConfigs(HOUSE_LEVELS[0])
  );
  const [selectedCircuitId, setSelectedCircuitId] = useState<string>(HOUSE_LEVELS[0].circuits[0].id);

  // Phase 3: Device Wiring Rules
  const [switchOnPhase, setSwitchOnPhase] = useState(true);
  const [nbrColorsOk, setNbrColorsOk] = useState(true);
  const [groundConnected, setGroundConnected] = useState(true);

  // Phase 4: Live Simulation State
  const [energized, setEnergized] = useState(false);
  const [activeLoads, setActiveLoads] = useState<Record<string, boolean>>({});
  const [trippedBreakers, setTrippedBreakers] = useState<Record<string, string>>({});

  function buildDefaultConfigs(lvl: HouseLevelDef): Record<string, PlayerCircuitState> {
    const map: Record<string, PlayerCircuitState> = {};
    lvl.circuits.forEach((c) => {
      // Intencionalmente começa com valores genéricos para o jogador dimensionar corretamente!
      map[c.id] = {
        breakerA: 16,
        curve: "C",
        cableMm2: 1.5,
        dedicated: !c.isTue,
      };
    });
    return map;
  }

  const switchLevel = (idx: number) => {
    const nextLvl = HOUSE_LEVELS[idx];
    setLevelIdx(idx);
    setPhase(1);
    setEnergized(false);
    setActiveLoads({});
    setTrippedBreakers({});
    setMainBreakerA(nextLvl.level === 3 ? 40 : 32);
    setHasDps(false);
    setHasIdr(false);
    setHasBusbars(true);
    setCircuitConfigs(buildDefaultConfigs(nextLvl));
    setSelectedCircuitId(nextLvl.circuits[0].id);
    setSwitchOnPhase(true);
    setNbrColorsOk(true);
    setGroundConnected(false);
    playSound("click", muted);
  };

  const updateCircuit = (id: string, patch: Partial<PlayerCircuitState>) => {
    playSound("click", muted);
    setCircuitConfigs((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  // Full NBR 5410 Real-Time Engineering Evaluation
  const inspection = useMemo(() => {
    const issues: { severity: "critical" | "warning"; circuitCode?: string; text: string }[] = [];

    if (mainBreakerA < levelDef.requiredMainBreakerMin || mainBreakerA > levelDef.requiredMainBreakerMax) {
      issues.push({
        severity: "warning",
        text: `Disjuntor Geral (${mainBreakerA}A) fora da faixa ideal (${levelDef.requiredMainBreakerMin}A–${levelDef.requiredMainBreakerMax}A) para este imóvel.`,
      });
    }
    if (!hasDps) {
      issues.push({ severity: "warning", text: "DPS Classe II ausente no QDC: equipamentos ficam vulneráveis a surtos e raios." });
    }
    if (!hasIdr) {
      issues.push({ severity: "critical", text: "IDR (DR 30mA) ausente! Obrigatório pela NBR 5410 em banheiro, cozinha, lavanderia e áreas externas." });
    }
    if (!hasBusbars) {
      issues.push({ severity: "warning", text: "Barramentos de Neutro e Terra ausentes: emendas soltas no quadro geram mau contato." });
    }
    if (!switchOnPhase) {
      issues.push({ severity: "critical", text: "PERIGO: Interruptores ligados no NEUTRO! Lâmpadas LED piscam apagadas e há risco de choque ao trocar lâmpadas." });
    }
    if (!groundConnected) {
      issues.push({ severity: "critical", text: "Condutor Terra (PE) desconectado nas tomadas e chuveiro! Risco de choque em carcaças metálicas." });
    }
    if (!nbrColorsOk) {
      issues.push({ severity: "warning", text: "Cores dos condutores fora da NBR 5410 (Neutro deve ser azul-claro e Terra verde/verde-amarelo)." });
    }

    const circuitIssues: Record<string, { overheat: boolean; overload: boolean; coordBad: boolean; msg: string }> = {};

    for (const c of levelDef.circuits) {
      const cfg = circuitConfigs[c.id];
      if (!cfg) continue;
      const ib = c.powerW / c.voltageV;
      const iz = CABLE_AMPACITY_B1[cfg.cableMm2] ?? 17.5;
      let overheat = false;
      let overload = false;
      let coordBad = false;
      let msg = "";

      if (cfg.cableMm2 < c.minCable || ib > iz) {
        overheat = true;
        msg = `Cabo ${cfg.cableMm2}mm² subdimensionado para ${c.name} (Ib=${ib.toFixed(1)}A > Iz=${iz}A) — risco de superaquecimento!`;
        issues.push({ severity: "critical", circuitCode: c.code, text: `${c.code}: ${msg}` });
      }
      if (cfg.breakerA < ib) {
        overload = true;
        msg = `Disjuntor ${cfg.breakerA}A menor que a corrente da carga (${ib.toFixed(1)}A) — vai desarmar ao ligar!`;
        issues.push({ severity: "critical", circuitCode: c.code, text: `${c.code}: ${msg}` });
      }
      if (cfg.breakerA > iz) {
        coordBad = true;
        msg = `Disjuntor ${cfg.breakerA}A maior que a capacidade do cabo ${cfg.cableMm2}mm² (${iz}A) — NÃO protege o fio contra incêndio!`;
        issues.push({ severity: "critical", circuitCode: c.code, text: `${c.code}: ${msg}` });
      }
      if (c.isTue && !cfg.dedicated) {
        overload = true;
        msg = `${c.name} é carga TUE e foi compartilhado com outro circuito — desarme por sobrecarga!`;
        issues.push({ severity: "critical", circuitCode: c.code, text: `${c.code}: ${msg}` });
      }
      circuitIssues[c.id] = { overheat, overload, coordBad, msg };
    }

    const criticals = issues.filter((i) => i.severity === "critical").length;
    const warnings = issues.filter((i) => i.severity === "warning").length;
    const score = Math.max(0, 100 - criticals * 18 - warnings * 7);
    const stars = criticals === 0 && score >= 95 ? 3 : criticals === 0 && score >= 80 ? 2 : criticals <= 1 && score >= 60 ? 1 : 0;

    return { issues, circuitIssues, criticals, warnings, score, stars };
  }, [levelDef, mainBreakerA, hasDps, hasIdr, hasBusbars, switchOnPhase, groundConnected, nbrColorsOk, circuitConfigs]);

  const handleEnergizeHouse = async () => {
    setEnergized(true);
    const nextLoads: Record<string, boolean> = {};
    const nextTrips: Record<string, string> = {};

    for (const c of levelDef.circuits) {
      const ci = inspection.circuitIssues[c.id];
      if (ci?.overload) {
        nextLoads[c.id] = false;
        nextTrips[c.id] = ci.msg;
      } else {
        nextLoads[c.id] = true;
      }
    }
    setActiveLoads(nextLoads);
    setTrippedBreakers(nextTrips);

    if (inspection.criticals === 0) {
      playSound("victory", muted);
      const updated = await saveHouseLevelResult(levelDef.level, Math.max(1, inspection.stars), inspection.score);
      setProgress(updated);
    } else {
      playSound("trip", muted);
    }
  };

  const toggleAppliance = (c: HouseCircuitDef) => {
    if (!energized) return;
    const ci = inspection.circuitIssues[c.id];
    const turningOn = !activeLoads[c.id];

    if (turningOn && ci?.overload) {
      playSound("trip", muted);
      setTrippedBreakers((prev) => ({ ...prev, [c.id]: ci.msg }));
      return;
    }

    playSound("breaker", muted);
    setTrippedBreakers((prev) => {
      const copy = { ...prev };
      delete copy[c.id];
      return copy;
    });
    setActiveLoads((prev) => ({ ...prev, [c.id]: turningOn }));
  };

  // Live Load Calculation in Phase 4
  const liveStats = useMemo(() => {
    let watts = 0;
    let amps = 0;
    if (energized) {
      for (const c of levelDef.circuits) {
        if (activeLoads[c.id] && !trippedBreakers[c.id]) {
          watts += c.powerW;
          amps += c.powerW / c.voltageV;
        }
      }
    }
    return { watts, amps: Number(amps.toFixed(1)) };
  }, [energized, levelDef, activeLoads, trippedBreakers]);

  const selectedCircuit = levelDef.circuits.find((c) => c.id === selectedCircuitId) ?? levelDef.circuits[0];
  const selectedCfg = circuitConfigs[selectedCircuit.id];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
            <Gamepad2 className="w-4 h-4" /> Jogo Interativo de Engenharia • NBR 5410
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Jogo: Instalação da Casa Toda
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Monte o QDC, passe cabos em cada cômodo, conecte os dispositivos e energize a residência inteira em tempo real!
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <button
            onClick={() => setMuted((m) => !m)}
            className="p-2.5 rounded-xl bg-[#14181F] border border-zinc-800 text-zinc-300 hover:text-yellow-400 cursor-pointer"
            title={muted ? "Ativar sons" : "Silenciar sons"}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => switchLevel(levelIdx)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reiniciar Nível
          </button>
        </div>
      </div>

      {/* Level Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {HOUSE_LEVELS.map((lvl, idx) => {
          const saved = progress.houseLevels[lvl.level];
          const active = levelIdx === idx;
          return (
            <button
              key={lvl.level}
              onClick={() => switchLevel(idx)}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                active
                  ? "bg-yellow-400/15 border-yellow-400 text-white"
                  : "bg-[#14181F] border-zinc-800 text-zinc-300 hover:border-zinc-600"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-yellow-400">{lvl.title}</span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${(saved?.stars ?? 0) >= s ? "text-yellow-400 fill-yellow-400" : "text-zinc-700"}`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">{lvl.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* 4 Phase Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: 1, label: "1. Montar QDC" },
          { id: 2, label: "2. Cabos & Planta" },
          { id: 3, label: "3. Dispositivos" },
          { id: 4, label: "4. ⚡ Energizar Casa" },
        ].map((p) => (
          <button
            key={p.id}
            onClick={() => {
              playSound("click", muted);
              setPhase(p.id as 1 | 2 | 3 | 4);
            }}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
              phase === p.id
                ? "bg-yellow-400 text-black border-yellow-400"
                : "bg-[#14181F] text-zinc-300 border-zinc-800 hover:border-zinc-600"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* PHASE 1: MONTAGEM DO QDC */}
      {phase === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-4">
            <h2 className="text-sm font-bold text-yellow-400 uppercase">Proteção Principal do QDC ({levelDef.supplyLabel})</h2>
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Disjuntor Geral DIN</label>
              <div className="grid grid-cols-5 gap-1.5">
                {[32, 40, 50, 63, 80].map((a) => (
                  <button
                    key={a}
                    onClick={() => {
                      playSound("breaker", muted);
                      setMainBreakerA(a);
                    }}
                    className={`py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                      mainBreakerA === a ? "bg-yellow-400 text-black border-yellow-400" : "bg-[#0B0D10] text-zinc-300 border-zinc-800"
                    }`}
                  >
                    {a}A
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 cursor-pointer">
                <span className="text-xs font-semibold text-zinc-200">Instalar DPS Classe II (Contra Raios/Surtos)</span>
                <input type="checkbox" checked={hasDps} onChange={(e) => { playSound("click", muted); setHasDps(e.target.checked); }} className="w-4 h-4 accent-yellow-400" />
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 cursor-pointer">
                <span className="text-xs font-semibold text-zinc-200">Instalar IDR / DR 30mA (Contra Choques)</span>
                <input type="checkbox" checked={hasIdr} onChange={(e) => { playSound("click", muted); setHasIdr(e.target.checked); }} className="w-4 h-4 accent-yellow-400" />
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 cursor-pointer">
                <span className="text-xs font-semibold text-zinc-200">Instalar Barramentos de Neutro e Terra PE</span>
                <input type="checkbox" checked={hasBusbars} onChange={(e) => { playSound("click", muted); setHasBusbars(e.target.checked); }} className="w-4 h-4 accent-yellow-400" />
              </label>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <h2 className="text-sm font-bold text-yellow-400 uppercase">Disjuntores dos Circuitos Parciais</h2>
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {levelDef.circuits.map((c) => {
                const cfg = circuitConfigs[c.id];
                const ib = (c.powerW / c.voltageV).toFixed(1);
                return (
                  <div key={c.id} className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                      <p className="text-xs font-bold text-white">
                        <span className="text-yellow-400 font-mono mr-1.5">{c.code}</span>
                        {c.name}
                      </p>
                      <p className="text-[11px] text-zinc-400 font-mono">
                        {c.powerW}W • {c.voltageV}V • Corrente Ib ≈ <strong className="text-sky-400">{ib} A</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {[10, 16, 20, 32, 40].map((amp) => (
                        <button
                          key={amp}
                          onClick={() => updateCircuit(c.id, { breakerA: amp })}
                          className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                            cfg?.breakerA === amp ? "bg-yellow-400 text-black border-yellow-400" : "bg-zinc-900 text-zinc-300 border-zinc-800"
                          }`}
                        >
                          {amp}A
                        </button>
                      ))}
                      <button
                        onClick={() => updateCircuit(c.id, { curve: cfg?.curve === "B" ? "C" : "B" })}
                        className="px-2 py-1 rounded-lg text-xs font-mono font-bold bg-zinc-800 text-sky-300 border border-zinc-700 cursor-pointer"
                        title="Alternar Curva B/C"
                      >
                        Curva {cfg?.curve}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end pt-2">
              <button onClick={() => setPhase(2)} className="px-5 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-extrabold cursor-pointer">
                Próxima Fase: Passar Cabos na Planta →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHASE 2: PLANTA INTERATIVA & PASSAGEM DE CABOS */}
      {phase === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-yellow-400 uppercase">Planta Baixa — Toque em um Cômodo para Cabeamento</h2>
            <svg viewBox="0 0 640 360" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
              {levelDef.circuits.map((c) => {
                const cfg = circuitConfigs[c.id];
                const isSel = selectedCircuitId === c.id;
                return (
                  <g key={c.id} onClick={() => { playSound("click", muted); setSelectedCircuitId(c.id); }} className="cursor-pointer">
                    <rect
                      x={c.roomRect.x}
                      y={c.roomRect.y}
                      width={c.roomRect.w}
                      height={c.roomRect.h}
                      fill={isSel ? "#1E2533" : "#12161E"}
                      stroke={isSel ? "#FACC15" : "#3F3F46"}
                      strokeWidth={isSel ? 3 : 1.5}
                    />
                    {/* Conduit line from QDC center (320, 180) */}
                    <line
                      x1="320"
                      y1="180"
                      x2={c.loadPos.x}
                      y2={c.loadPos.y}
                      stroke={isSel ? "#FACC15" : "#38BDF8"}
                      strokeWidth={isSel ? 3 : 1.8}
                      strokeDasharray="6 4"
                      opacity="0.7"
                    />
                    <text x={c.roomRect.x + 10} y={c.roomRect.y + 22} fill="#FACC15" fontSize="11" fontWeight="800">
                      {c.code} • {c.roomLabel}
                    </text>
                    <circle cx={c.loadPos.x} cy={c.loadPos.y} r="18" fill="#0B0D10" stroke={isSel ? "#FACC15" : "#52525B"} strokeWidth="2" />
                    <text x={c.loadPos.x} y={c.loadPos.y + 4} fill="#FFFFFF" fontSize="10" fontWeight="800" textAnchor="middle">
                      {cfg?.cableMm2}mm²
                    </text>
                    <text x={c.loadPos.x} y={c.loadPos.y + 32} fill="#A1A1AA" fontSize="9.5" textAnchor="middle">
                      {c.powerW}W ({c.voltageV}V) • Disj {cfg?.breakerA}A
                    </text>
                  </g>
                );
              })}
              {/* QDC Center Box */}
              <rect x="292" y="162" width="56" height="36" rx="6" fill="#FACC15" stroke="#0B0D10" strokeWidth="2" />
              <text x="320" y="184" fill="#000" fontSize="11" fontWeight="900" textAnchor="middle">QDC</text>
            </svg>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#14181F] border border-yellow-400/50 p-4 space-y-4">
            <div>
              <span className="text-xs font-mono font-bold text-yellow-400">{selectedCircuit.code} — {selectedCircuit.roomLabel}</span>
              <h3 className="text-base font-extrabold text-white">{selectedCircuit.name}</h3>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">
                Carga: {selectedCircuit.powerW}W em {selectedCircuit.voltageV}V → Ib = {(selectedCircuit.powerW / selectedCircuit.voltageV).toFixed(1)} A | Disjuntor: {selectedCfg.breakerA}A
              </p>
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Escolha a Bitola do Cabo de Cobre (PVC 70°C)</label>
              <div className="grid grid-cols-3 gap-2">
                {[1.5, 2.5, 4, 6, 10].map((mm) => (
                  <button
                    key={mm}
                    onClick={() => updateCircuit(selectedCircuit.id, { cableMm2: mm })}
                    className={`py-2.5 rounded-xl text-xs font-mono font-bold border cursor-pointer ${
                      selectedCfg.cableMm2 === mm ? "bg-yellow-400 text-black border-yellow-400" : "bg-[#0B0D10] text-zinc-200 border-zinc-800"
                    }`}
                  >
                    {mm} mm²
                    <span className="block text-[9px] opacity-75">Iz {CABLE_AMPACITY_B1[mm]}A</span>
                  </button>
                ))}
              </div>
            </div>

            {selectedCircuit.isTue && (
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-white block">Circuito Exclusivo (TUE) direto do QDC</span>
                  <span className="text-[11px] text-zinc-400">Não compartilhar com tomadas/iluminação</span>
                </div>
                <input
                  type="checkbox"
                  checked={selectedCfg.dedicated}
                  onChange={(e) => updateCircuit(selectedCircuit.id, { dedicated: e.target.checked })}
                  className="w-4 h-4 accent-yellow-400"
                />
              </label>
            )}

            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-zinc-800">
              {levelDef.circuits.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCircuitId(c.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                    selectedCircuitId === c.id ? "bg-yellow-400 text-black" : "bg-zinc-900 text-zinc-400"
                  }`}
                >
                  {c.code}
                </button>
              ))}
            </div>

            <button onClick={() => setPhase(3)} className="w-full py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-extrabold cursor-pointer">
              Próxima Fase: Ligação dos Dispositivos →
            </button>
          </div>
        </div>
      )}

      {/* PHASE 3: LIGAÇÃO DOS DISPOSITIVOS */}
      {phase === 3 && (
        <div className="max-w-3xl rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-4">
          <h2 className="text-base font-bold text-yellow-400 uppercase">Fase 3 — Conexões Finais de Segurança (NBR 5410)</h2>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-[#0B0D10] border border-zinc-800 space-y-2">
              <p className="text-xs font-bold text-white">1. Qual condutor os interruptores de iluminação estão interrompendo?</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { playSound("click", muted); setSwitchOnPhase(true); }}
                  className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${switchOnPhase ? "bg-emerald-500/20 border-emerald-400 text-emerald-300" : "bg-zinc-900 border-zinc-800 text-zinc-400"}`}
                >
                  Condutor FASE (Correto)
                </button>
                <button
                  onClick={() => { playSound("click", muted); setSwitchOnPhase(false); }}
                  className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${!switchOnPhase ? "bg-red-500/20 border-red-400 text-red-300" : "bg-zinc-900 border-zinc-800 text-zinc-400"}`}
                >
                  Condutor NEUTRO
                </button>
              </div>
            </div>

            <label className="flex items-center justify-between p-4 rounded-xl bg-[#0B0D10] border border-zinc-800 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-white">2. Conectar fio Terra (PE — Verde) em todas as tomadas, chuveiro e ar-condicionado</p>
                <p className="text-[11px] text-zinc-400">Obrigatório para proteção contra choques em carcaças metálicas.</p>
              </div>
              <input type="checkbox" checked={groundConnected} onChange={(e) => { playSound("click", muted); setGroundConnected(e.target.checked); }} className="w-5 h-5 accent-yellow-400" />
            </label>

            <label className="flex items-center justify-between p-4 rounded-xl bg-[#0B0D10] border border-zinc-800 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-white">3. Respeitar padrão de cores NBR 5410 (Azul-claro Neutro / Verde Terra / Fase distinta)</p>
                <p className="text-[11px] text-zinc-400">Evita inversões perigosas durante manutenções futuras.</p>
              </div>
              <input type="checkbox" checked={nbrColorsOk} onChange={(e) => { playSound("click", muted); setNbrColorsOk(e.target.checked); }} className="w-5 h-5 accent-yellow-400" />
            </label>
          </div>

          <button
            onClick={() => {
              setPhase(4);
              void handleEnergizeHouse();
            }}
            className="w-full py-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-yellow-400/20 cursor-pointer"
          >
            <Zap className="w-5 h-5 fill-black" /> ENERGIZAR A CASA TODA AGORA!
          </button>
        </div>
      )}

      {/* PHASE 4: SIMULAÇÃO FÍSICA EM TEMPO REAL */}
      {phase === 4 && (
        <div className="space-y-5">
          {/* Top Live Meters + Energize Button */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-3.5">
              <p className="text-[11px] text-zinc-400">Status da Casa</p>
              <p className={`text-base font-extrabold mt-0.5 ${energized ? "text-emerald-400" : "text-zinc-400"}`}>
                {energized ? "⚡ ENERGIZADA" : "DESLIGADA"}
              </p>
            </div>
            <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-3.5">
              <p className="text-[11px] text-zinc-400">Carga Ativa Agora</p>
              <p className="text-base font-extrabold text-yellow-400 font-mono mt-0.5">
                {liveStats.watts} W • {liveStats.amps} A
              </p>
            </div>
            <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-3.5">
              <p className="text-[11px] text-zinc-400">Nota NBR 5410</p>
              <p className={`text-base font-extrabold font-mono mt-0.5 ${inspection.score >= 80 ? "text-emerald-400" : "text-red-400"}`}>
                {inspection.score}/100
              </p>
            </div>
            <button
              onClick={handleEnergizeHouse}
              className="rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Power className="w-4 h-4" /> {energized ? "Retestar Casa Toda" : "⚡ Energizar Casa"}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Animated Live House Blueprint */}
            <div className="lg:col-span-7 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-yellow-400" /> Simulação Física em Tempo Real (Clique nos interruptores abaixo)
              </h2>

              <svg viewBox="0 0 640 360" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
                {levelDef.circuits.map((c) => {
                  const isOn = energized && Boolean(activeLoads[c.id]) && !trippedBreakers[c.id];
                  const isTripped = Boolean(trippedBreakers[c.id]);
                  const ci = inspection.circuitIssues[c.id];
                  const isOverheating = isOn && (ci?.overheat || ci?.coordBad);
                  const flickerNeutral = energized && !isOn && c.category === "iluminacao" && !switchOnPhase;

                  return (
                    <g key={c.id}>
                      <rect
                        x={c.roomRect.x}
                        y={c.roomRect.y}
                        width={c.roomRect.w}
                        height={c.roomRect.h}
                        fill={
                          isOverheating
                            ? "#3F1215"
                            : isOn
                            ? "#2B2611"
                            : flickerNeutral
                            ? "#1E1C14"
                            : "#11151C"
                        }
                        stroke={isOverheating || isTripped ? "#EF4444" : isOn ? "#FACC15" : "#27272A"}
                        strokeWidth={isOn || isTripped ? 2.5 : 1.5}
                      />
                      {/* Animated wire conduit from QDC */}
                      <line
                        x1="320"
                        y1="180"
                        x2={c.loadPos.x}
                        y2={c.loadPos.y}
                        stroke={isOverheating ? "#EF4444" : isTripped ? "#71717A" : isOn ? "#FACC15" : "#27272A"}
                        strokeWidth={isOverheating ? 4.5 : isOn ? 3 : 1.5}
                        strokeDasharray={isOn ? "8 5" : undefined}
                      />
                      <text x={c.roomRect.x + 10} y={c.roomRect.y + 22} fill={isOn ? "#FACC15" : "#A1A1AA"} fontSize="11" fontWeight="800">
                        {c.code} • {c.roomLabel}
                      </text>
                      <circle
                        cx={c.loadPos.x}
                        cy={c.loadPos.y}
                        r={isOn ? 22 : 16}
                        fill={isOverheating ? "#EF4444" : isOn ? "#FACC15" : "#18181B"}
                        fillOpacity={isOn ? 0.25 : 1}
                        stroke={isOverheating ? "#EF4444" : isOn ? "#FACC15" : "#52525B"}
                        strokeWidth="2"
                      />
                      <text x={c.loadPos.x} y={c.loadPos.y + 4} fill="#FFFFFF" fontSize="10" fontWeight="800" textAnchor="middle">
                        {isTripped ? "DESARM." : isOverheating ? "🔥 QUENTE" : isOn ? "LIGADO" : flickerNeutral ? "PISCANDO" : "OFF"}
                      </text>
                    </g>
                  );
                })}
                <rect x="292" y="162" width="56" height="36" rx="6" fill={energized ? "#FACC15" : "#27272A"} stroke="#0B0D10" strokeWidth="2" />
                <text x="320" y="184" fill={energized ? "#000" : "#A1A1AA"} fontSize="11" fontWeight="900" textAnchor="middle">QDC</text>
              </svg>

              {/* Interactive Room Switches */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {levelDef.circuits.map((c) => {
                  const isOn = energized && Boolean(activeLoads[c.id]) && !trippedBreakers[c.id];
                  const isTripped = Boolean(trippedBreakers[c.id]);
                  return (
                    <button
                      key={c.id}
                      onClick={() => toggleAppliance(c)}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        isTripped
                          ? "bg-red-950/60 border-red-500 text-red-200"
                          : isOn
                          ? "bg-yellow-400/15 border-yellow-400 text-white"
                          : "bg-[#0B0D10] border-zinc-800 text-zinc-400"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span>{c.code} • {c.roomLabel}</span>
                        <span>{isTripped ? "⚡ TRIP" : isOn ? "ON" : "OFF"}</span>
                      </div>
                      <p className="text-[10px] truncate opacity-80 mt-0.5">{c.name}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Certification Report & Fault Diagnostics */}
            <div className="lg:col-span-5 space-y-4">
              {inspection.criticals === 0 ? (
                <div className="rounded-2xl bg-emerald-950/45 border border-emerald-500/50 p-5 space-y-3">
                  <div className="flex items-center gap-2.5 text-emerald-300">
                    <Award className="w-7 h-7 text-yellow-400" />
                    <div>
                      <p className="text-base font-extrabold text-white">CASA CERTIFICADA NBR 5410!</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star key={s} className={`w-4 h-4 ${inspection.stars >= s ? "text-yellow-400 fill-yellow-400" : "text-zinc-600"}`} />
                        ))}
                        <span className="text-xs font-mono text-yellow-300 ml-1">+{inspection.stars * 100} XP</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-emerald-100 leading-relaxed">
                    Excelente! Todos os cabos, disjuntores, proteções DR/DPS, aterramento e interruptores passaram na vistoria elétrica sem riscos críticos!
                  </p>
                  {levelIdx < HOUSE_LEVELS.length - 1 && (
                    <button
                      onClick={() => switchLevel(levelIdx + 1)}
                      className="w-full py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold text-xs cursor-pointer"
                    >
                      Avançar para o Próximo Nível →
                    </button>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl bg-red-950/45 border border-red-500/50 p-4 space-y-2.5">
                  <p className="text-sm font-extrabold text-red-300 flex items-center gap-2">
                    <Flame className="w-5 h-5 text-red-400" /> Falhas Críticas Detectadas ({inspection.criticals})
                  </p>
                  <p className="text-xs text-red-100">
                    Corrija os erros nas fases 1, 2 ou 3 e clique novamente em "Retestar Casa Toda" para obter certificação!
                  </p>
                </div>
              )}

              <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2 max-h-80 overflow-y-auto">
                <h3 className="text-xs font-bold text-zinc-400 uppercase">Laudo Técnico da Inspeção</h3>
                {inspection.issues.length === 0 ? (
                  <p className="text-xs text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Zero não-conformidades! Instalação impecável.
                  </p>
                ) : (
                  inspection.issues.map((iss, i) => (
                    <div
                      key={i}
                      className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
                        iss.severity === "critical"
                          ? "bg-red-950/40 border-red-500/40 text-red-200"
                          : "bg-amber-950/40 border-yellow-500/40 text-amber-200"
                      }`}
                    >
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{iss.text}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
