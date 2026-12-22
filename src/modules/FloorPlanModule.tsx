import React, { useState } from "react";
import { Map, Plus, Trash2, FileSpreadsheet } from "lucide-react";
import type { PanelMaterialItem } from "../types";

type PointType = "luz" | "interruptor" | "tug" | "tue";

interface PlanRoom {
  id: string;
  name: string;
  widthM: number;
  heightM: number;
  points: { id: string; type: PointType; xPct: number; yPct: number; circuit: string }[];
}

const INITIAL_ROOMS: PlanRoom[] = [
  {
    id: "r1",
    name: "Sala de Estar",
    widthM: 4.5,
    heightM: 3.5,
    points: [
      { id: "p1", type: "luz", xPct: 50, yPct: 50, circuit: "C1" },
      { id: "p2", type: "interruptor", xPct: 14, yPct: 82, circuit: "C1" },
      { id: "p3", type: "tug", xPct: 84, yPct: 22, circuit: "C2" },
      { id: "p4", type: "tug", xPct: 84, yPct: 78, circuit: "C2" },
    ],
  },
  {
    id: "r2",
    name: "Cozinha",
    widthM: 3.5,
    heightM: 3.0,
    points: [
      { id: "p5", type: "luz", xPct: 50, yPct: 50, circuit: "C1" },
      { id: "p6", type: "tug", xPct: 20, yPct: 20, circuit: "C3" },
      { id: "p7", type: "tue", xPct: 82, yPct: 25, circuit: "C4" },
    ],
  },
  {
    id: "r3",
    name: "Banheiro Social",
    widthM: 2.2,
    heightM: 2.5,
    points: [
      { id: "p8", type: "luz", xPct: 50, yPct: 48, circuit: "C1" },
      { id: "p9", type: "tue", xPct: 80, yPct: 20, circuit: "C5" },
      { id: "p10", type: "tug", xPct: 18, yPct: 76, circuit: "C2" },
    ],
  },
];

interface FloorPlanModuleProps {
  onSendToQuote: (title: string, items: PanelMaterialItem[]) => void;
}

export const FloorPlanModule: React.FC<FloorPlanModuleProps> = ({ onSendToQuote }) => {
  const [rooms, setRooms] = useState<PlanRoom[]>(INITIAL_ROOMS);
  const [selectedRoomId, setSelectedRoomId] = useState<string>(INITIAL_ROOMS[0].id);
  const [activeTool, setActiveTool] = useState<PointType>("tug");
  const [newRoomName, setNewRoomName] = useState("");
  const [newW, setNewW] = useState(3.5);
  const [newH, setNewH] = useState(3.0);

  const activeRoom = rooms.find((r) => r.id === selectedRoomId) ?? rooms[0];

  const addRoom = () => {
    if (!newRoomName.trim()) return;
    const r: PlanRoom = {
      id: `room-${Date.now()}`,
      name: newRoomName.trim(),
      widthM: Math.max(1.5, newW),
      heightM: Math.max(1.5, newH),
      points: [{ id: `p-${Date.now()}`, type: "luz", xPct: 50, yPct: 50, circuit: "C1" }],
    };
    setRooms((prev) => [...prev, r]);
    setSelectedRoomId(r.id);
    setNewRoomName("");
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const yPct = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    const circuit = activeTool === "luz" || activeTool === "interruptor" ? "C1" : activeTool === "tug" ? "C2" : "C4";

    setRooms((prev) =>
      prev.map((r) =>
        r.id === activeRoom.id
          ? {
              ...r,
              points: [
                ...r.points,
                { id: `pt-${Date.now()}`, type: activeTool, xPct: Math.min(92, Math.max(8, xPct)), yPct: Math.min(92, Math.max(8, yPct)), circuit },
              ],
            }
          : r
      )
    );
  };

  const clearRoomPoints = () => {
    setRooms((prev) => prev.map((r) => (r.id === activeRoom.id ? { ...r, points: [] } : r)));
  };

  const allPoints = rooms.flatMap((r) => r.points);
  const countLuz = allPoints.filter((p) => p.type === "luz").length;
  const countInt = allPoints.filter((p) => p.type === "interruptor").length;
  const countTug = allPoints.filter((p) => p.type === "tug").length;
  const countTue = allPoints.filter((p) => p.type === "tue").length;

  const estimatedMaterials: PanelMaterialItem[] = [
    { name: "Ponto de Luz / Luminária LED", spec: "Cabo 1,5 mm² (C1)", qty: countLuz, unit: "un" },
    { name: "Interruptor Simples/Paralelo 10A", spec: "Conjunto 4x2", qty: Math.max(1, countInt), unit: "un" },
    { name: "Tomada 2P+T 10A (TUG)", spec: "NBR 14136 — Cabo 2,5 mm²", qty: countTug, unit: "un" },
    { name: "Ponto Dedicado 20A / TUE", spec: "Circuito exclusivo", qty: countTue, unit: "un" },
    { name: "Cabo Flexível 1,5 mm² (Iluminação)", spec: "Estimativa por pontos", qty: countLuz * 12, unit: "m" },
    { name: "Cabo Flexível 2,5 mm² (Tomadas)", spec: "Estimativa por pontos", qty: (countTug + countTue) * 14, unit: "m" },
  ];

  const area = activeRoom ? activeRoom.widthM * activeRoom.heightM : 0;
  const perimeter = activeRoom ? 2 * (activeRoom.widthM + activeRoom.heightM) : 0;
  // NBR 5410 item 9.5.2.2: salas/quartos 1 TUG a cada 5m de perímetro; cozinha/serviço 1 a cada 3,5m
  const minTugNbr = Math.max(1, Math.ceil(perimeter / (activeRoom?.name.toLowerCase().includes("cozinha") ? 3.5 : 5)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
            <Map className="w-4 h-4" /> Simbologia Técnica NBR
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Plantas Elétricas Residenciais</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Crie cômodos, clique na planta para posicionar pontos de luz, interruptores e tomadas, e gere a lista de materiais.
          </p>
        </div>
        <button
          onClick={() => onSendToQuote(`Planta Elétrica (${rooms.length} cômodos)`, estimatedMaterials)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-xs sm:text-sm font-bold cursor-pointer self-start"
        >
          <FileSpreadsheet className="w-4 h-4" /> Enviar Materiais para Orçamento
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Rooms list & Add Room */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <h2 className="text-sm font-bold text-yellow-400 uppercase">Cômodos ({rooms.length})</h2>
            <div className="space-y-2">
              {rooms.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelectedRoomId(r.id)}
                  className={`w-full p-3 rounded-xl border text-left transition cursor-pointer flex justify-between items-center ${
                    selectedRoomId === r.id ? "bg-yellow-400/15 border-yellow-400 text-white" : "bg-[#0B0D10] border-zinc-800 text-zinc-300"
                  }`}
                >
                  <div>
                    <p className="text-xs font-bold">{r.name}</p>
                    <p className="text-[11px] text-zinc-400">{r.widthM}m × {r.heightM}m ({(r.widthM * r.heightM).toFixed(1)} m²)</p>
                  </div>
                  <span className="text-xs font-mono text-yellow-400">{r.points.length} pts</span>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-zinc-800 space-y-2">
              <p className="text-xs font-semibold text-zinc-300">Novo Cômodo</p>
              <input value={newRoomName} onChange={(e) => setNewRoomName(e.target.value)} placeholder="Ex.: Quarto Casal" className="w-full px-3 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white" />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" step="0.5" value={newW} onChange={(e) => setNewW(Number(e.target.value))} className="px-2 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white font-mono" />
                <input type="number" step="0.5" value={newH} onChange={(e) => setNewH(Number(e.target.value))} className="px-2 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white font-mono" />
              </div>
              <button onClick={addRoom} className="w-full py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-yellow-400 flex items-center justify-center gap-1 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Adicionar Cômodo
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 text-xs space-y-1.5">
            <p className="font-bold text-yellow-400 uppercase">Critério NBR 5410 para {activeRoom?.name}</p>
            <p className="text-zinc-300">Área: <strong>{area.toFixed(1)} m²</strong> • Perímetro: <strong>{perimeter.toFixed(1)} m</strong></p>
            <p className="text-zinc-400">Mínimo sugerido de TUGs pela norma: <strong className="text-white">{minTugNbr} tomada(s)</strong>.</p>
          </div>
        </div>

        {/* Right: Interactive Floor Plan Canvas */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "luz", label: "☀ Ponto de Luz (C1)" },
                  { id: "interruptor", label: "🔘 Interruptor" },
                  { id: "tug", label: "▷ Tomada TUG 10A" },
                  { id: "tue", label: "▶ Tomada TUE 20A" },
                ].map((tool) => (
                  <button
                    key={tool.id}
                    onClick={() => setActiveTool(tool.id as PointType)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      activeTool === tool.id ? "bg-yellow-400 text-black" : "bg-[#0B0D10] text-zinc-300 border border-zinc-800"
                    }`}
                  >
                    {tool.label}
                  </button>
                ))}
              </div>
              <button onClick={clearRoomPoints} className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-red-400 cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" /> Limpar cômodo
              </button>
            </div>

            <p className="text-[11px] text-zinc-400">Clique em qualquer local dentro da planta abaixo para posicionar o símbolo selecionado:</p>

            <svg
              viewBox="0 0 500 320"
              onClick={handleSvgClick}
              className="w-full h-auto rounded-xl bg-[#0B0D10] border-2 border-zinc-700 cursor-crosshair select-none"
            >
              {/* Grid lines */}
              {[100, 200, 300, 400].map((x) => (
                <line key={x} x1={x} y1="20" x2={x} y2="300" stroke="#18181B" strokeDasharray="4 4" />
              ))}
              {[80, 160, 240].map((y) => (
                <line key={y} x1="20" y1={y} x2="480" y2={y} stroke="#18181B" strokeDasharray="4 4" />
              ))}

              {/* Room Walls */}
              <rect x="20" y="20" width="460" height="280" fill="none" stroke="#A1A1AA" strokeWidth="5" />
              <text x="250" y="42" fill="#71717A" fontSize="12" fontWeight="700" textAnchor="middle">
                {activeRoom?.name.toUpperCase()} — {activeRoom?.widthM}m × {activeRoom?.heightM}m
              </text>

              {/* Placed Symbols */}
              {activeRoom?.points.map((pt) => {
                const cx = (pt.xPct / 100) * 500;
                const cy = (pt.yPct / 100) * 320;
                return (
                  <g key={pt.id}>
                    {pt.type === "luz" && (
                      <>
                        <circle cx={cx} cy={cy} r="14" fill="#14181F" stroke="#FACC15" strokeWidth="2.5" />
                        <line x1={cx - 9} y1={cy - 9} x2={cx + 9} y2={cy + 9} stroke="#FACC15" strokeWidth="2" />
                        <line x1={cx + 9} y1={cy - 9} x2={cx - 9} y2={cy + 9} stroke="#FACC15" strokeWidth="2" />
                      </>
                    )}
                    {pt.type === "interruptor" && (
                      <circle cx={cx} cy={cy} r="8" fill="#0B0D10" stroke="#38BDF8" strokeWidth="2.5" />
                    )}
                    {pt.type === "tug" && (
                      <polygon points={`${cx},${cy - 10} ${cx + 12},${cy + 8} ${cx - 12},${cy + 8}`} fill="#14181F" stroke="#22C55E" strokeWidth="2.5" />
                    )}
                    {pt.type === "tue" && (
                      <polygon points={`${cx},${cy - 10} ${cx + 12},${cy + 8} ${cx - 12},${cy + 8}`} fill="#EF4444" stroke="#FCA5A5" strokeWidth="2" />
                    )}
                    <text x={cx} y={cy + 22} fill="#E4E4E7" fontSize="9.5" fontWeight="700" textAnchor="middle">
                      {pt.circuit}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-xs text-zinc-400 pt-1">
              <span><strong className="text-yellow-400">⊗</strong> Ponto de Luz ({countLuz})</span>
              <span><strong className="text-sky-400">○</strong> Interruptor ({countInt})</span>
              <span><strong className="text-emerald-400">△</strong> Tomada TUG 10A ({countTug})</span>
              <span><strong className="text-red-400">▲</strong> Tomada TUE 20A ({countTue})</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
