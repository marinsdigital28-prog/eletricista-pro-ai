import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Subtitles,
  Maximize,
  CheckCircle2,
  Award,
  Film,
  Sparkles,
  SkipForward,
  SkipBack,
} from "lucide-react";
import {
  ORIGINAL_COURSE_VIDEOS,
  type CinemaVisualType,
  type OriginalCourseVideo,
} from "../data/courseVideosData";
import { loadCompletedCourseVideos, toggleCourseVideoCompleted } from "../lib/storage";

interface CourseVideoModuleProps {
  initialVideoId?: string | null;
}

const CinemaStageVisual: React.FC<{ visual: CinemaVisualType; playing: boolean }> = ({ visual, playing }) => {
  const flowCls = playing ? "animate-flow" : "";

  if (visual.startsWith("ohm")) {
    return (
      <svg viewBox="0 0 800 360" className="w-full h-full">
        <defs>
          <radialGradient id="glowY" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FACC15" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0B0D10" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="400" cy="180" r="220" fill="url(#glowY)" />
        {/* Closed animated circuit loop */}
        <rect x="110" y="70" width="580" height="210" rx="22" fill="none" stroke="#27272A" strokeWidth="10" />
        <rect x="110" y="70" width="580" height="210" rx="22" fill="none" stroke="#FACC15" strokeWidth="5" className={flowCls} />

        {/* Voltage Source */}
        <rect x="65" y="130" width="105" height="90" rx="12" fill="#14181F" stroke="#FACC15" strokeWidth="2.5" />
        <text x="117" y="168" fill="#FACC15" fontSize="15" fontWeight="900" textAnchor="middle">FONTE (V)</text>
        <text x="117" y="196" fill="#FFFFFF" fontSize="18" fontWeight="800" textAnchor="middle">
          {visual === "ohm-shower" ? "220V vs 127V" : "127V / 220V"}
        </text>

        {/* Center Formula / Comparison */}
        <rect x="245" y="110" width="310" height="130" rx="16" fill="#0B0D10" stroke="#38BDF8" strokeWidth="2" />
        {visual === "ohm-shower" ? (
          <>
            <text x="400" y="146" fill="#FACC15" fontSize="15" fontWeight="900" textAnchor="middle">CHUVEIRO 5.500 W</text>
            <text x="400" y="180" fill="#4ADE80" fontSize="17" fontWeight="800" textAnchor="middle">220V → 25,0 A (Cabo 4mm²)</text>
            <text x="400" y="212" fill="#FCA5A5" fontSize="17" fontWeight="800" textAnchor="middle">127V → 43,3 A (Cabo 10mm²)</text>
          </>
        ) : (
          <>
            <text x="400" y="148" fill="#38BDF8" fontSize="15" fontWeight="800" textAnchor="middle">LEI DE OHM & POTÊNCIA</text>
            <text x="400" y="184" fill="#FFFFFF" fontSize="22" fontWeight="900" textAnchor="middle">V = R × I  |  I = P ÷ V</text>
            <text x="400" y="214" fill="#A1A1AA" fontSize="12" textAnchor="middle">Volts (pressão) • Amperes (fluxo) • Ohms (oposição)</text>
          </>
        )}

        {/* Load */}
        <rect x="630" y="130" width="110" height="90" rx="12" fill="#14181F" stroke="#22C55E" strokeWidth="2.5" />
        <text x="685" y="168" fill="#86EFAC" fontSize="14" fontWeight="900" textAnchor="middle">CARGA (W)</text>
        <text x="685" y="196" fill="#FFFFFF" fontSize="14" fontWeight="700" textAnchor="middle">Consumo</text>
      </svg>
    );
  }

  if (visual.startsWith("wire")) {
    return (
      <svg viewBox="0 0 800 360" className="w-full h-full">
        <text x="400" y="42" fill="#FACC15" fontSize="16" fontWeight="900" textAnchor="middle">
          {visual === "wire-strip-bad" ? "ERRO GRAVE: FILAMENTOS CORTADOS COM ESTILETE!" : "PADRÃO ABNT NBR 5410 — CONDUTORES & DECAPAGEM 10mm"}
        </text>
        {/* 3 Realistic Cables */}
        {[
          { y: 110, label: "FASE (L) — Preto / Vermelho", color: "#EF4444", sub: "Energizado" },
          { y: 185, label: "NEUTRO (N) — Azul-Claro Obrigatório", color: "#38BDF8", sub: "Retorno" },
          { y: 260, label: "TERRA (PE) — Verde / Amarelo Obrigatório", color: "#22C55E", sub: "Proteção" },
        ].map((w, i) => (
          <g key={w.label}>
            <line x1="80" y1={w.y} x2="360" y2={w.y} stroke={w.color} strokeWidth="22" strokeLinecap="round" />
            {i === 2 && <line x1="80" y1={w.y} x2="360" y2={w.y} stroke="#FACC15" strokeWidth="8" strokeDasharray="18 18" />}
            {/* Stripped copper 10mm */}
            <rect x="360" y={w.y - 7} width={visual === "wire-strip-bad" ? 18 : 42} height="14" rx="3" fill="#F97316" />
            {visual === "wire-strip-bad" && (
              <text x="390" y={w.y - 16} fill="#EF4444" fontSize="12" fontWeight="900">✕ Fio ferido → Aquece!</text>
            )}
            <text x="425" y={w.y - 4} fill="#FFFFFF" fontSize="15" fontWeight="800">{w.label}</text>
            <text x="425" y={w.y + 16} fill="#A1A1AA" fontSize="12">
              {visual === "wire-gauges"
                ? i === 0 ? "Iluminação: mín. 1,5 mm²" : i === 1 ? "Tomadas TUG: mín. 2,5 mm²" : "Chuveiros: 4 a 10 mm²"
                : w.sub}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (visual.startsWith("conduit")) {
    return (
      <svg viewBox="0 0 800 360" className="w-full h-full">
        <path d="M 150 280 L 150 130 Q 150 95, 185 95 L 640 95" fill="none" stroke="#92400E" strokeWidth="38" strokeLinecap="round" />
        <path d="M 150 280 L 150 130 Q 150 95, 185 95 L 640 95" fill="none" stroke="#F59E0B" strokeWidth="32" strokeDasharray="8 8" opacity="0.4" />
        <path d="M 150 280 L 150 130 Q 150 95, 185 95 L 640 95" fill="none" stroke="#FACC15" strokeWidth="6" className={flowCls} />
        <rect x="100" y="245" width="100" height="80" rx="10" fill="#14181F" stroke="#FACC15" strokeWidth="2.5" />
        <text x="150" y="290" fill="#FFFFFF" fontSize="13" fontWeight="800" textAnchor="middle">CAIXA 4x2</text>
        <rect x="615" y="55" width="110" height="84" rx="10" fill="#14181F" stroke="#38BDF8" strokeWidth="2.5" />
        <text x="670" y="102" fill="#38BDF8" fontSize="15" fontWeight="900" textAnchor="middle">QDC</text>
        <rect x="260" y="165" width="320" height="105" rx="14" fill="#14181F" stroke="#27272A" />
        <text x="420" y="200" fill="#FACC15" fontSize="15" fontWeight="900" textAnchor="middle">TÉCNICA DA ESCADINHA + 40% NBR 5410</text>
        <text x="420" y="228" fill="#D4D4D8" fontSize="13" textAnchor="middle">Desencontre pontas de 3 em 3 cm + Fita cônica</text>
        <text x="420" y="252" fill="#86EFAC" fontSize="13" fontWeight="700" textAnchor="middle">Deixe sempre 15 cm de sobra técnica!</text>
      </svg>
    );
  }

  if (visual.startsWith("outlet")) {
    return (
      <svg viewBox="0 0 800 360" className="w-full h-full">
        <rect x="230" y="45" width="340" height="255" rx="20" fill="#14181F" stroke="#52525B" strokeWidth="3" />
        <polygon points="340,85 460,85 490,130 460,175 340,175 310,130" fill="#0B0D10" stroke="#FACC15" strokeWidth="3" />
        <circle cx="355" cy="130" r="12" fill="#38BDF8" />
        <circle cx="400" cy="148" r="12" fill="#22C55E" />
        <circle cx="445" cy="130" r="12" fill="#EF4444" />
        <text x="275" y="230" fill="#7DD3FC" fontSize="15" fontWeight="900" textAnchor="middle">N (ESQUERDA)</text>
        <text x="400" y="268" fill="#86EFAC" fontSize="15" fontWeight="900" textAnchor="middle">⏚ TERRA (CENTRO)</text>
        <text x="525" y="230" fill="#FCA5A5" fontSize="15" fontWeight="900" textAnchor="middle">F (DIREITA)</text>
        <line x1="275" y1="242" x2="275" y2="335" stroke="#38BDF8" strokeWidth="8" className={flowCls} />
        <line x1="400" y1="280" x2="400" y2="335" stroke="#22C55E" strokeWidth="8" />
        <line x1="525" y1="242" x2="525" y2="335" stroke="#EF4444" strokeWidth="8" className={flowCls} />
      </svg>
    );
  }

  if (visual.startsWith("switch")) {
    const isDanger = visual === "switch-danger-neutral";
    return (
      <svg viewBox="0 0 800 360" className="w-full h-full">
        <rect x="85" y="125" width="170" height="110" rx="14" fill="#14181F" stroke={isDanger ? "#EF4444" : "#FACC15"} strokeWidth="2.5" />
        <text x="170" y="172" fill="#FFFFFF" fontSize="15" fontWeight="900" textAnchor="middle">
          {visual === "switch-threeway" ? "PARALELO 1" : "INTERRUPTOR"}
        </text>
        <text x="170" y="198" fill={isDanger ? "#FCA5A5" : "#FACC15"} fontSize="12" fontWeight="700" textAnchor="middle">
          {isDanger ? "CORTANDO NEUTRO (ERRO!)" : "SECCIONA A FASE ✓"}
        </text>

        <path d="M 255 180 L 535 180" stroke={isDanger ? "#38BDF8" : "#FACC15"} strokeWidth="6" className={flowCls} />
        <path d="M 85 72 L 620 72 L 620 120" fill="none" stroke={isDanger ? "#EF4444" : "#38BDF8"} strokeWidth="6" className={flowCls} />

        <circle cx="620" cy="180" r="64" fill={isDanger ? "#EF4444" : "#FACC15"} fillOpacity="0.2" stroke={isDanger ? "#EF4444" : "#FACC15"} strokeWidth="3" />
        <text x="620" y="176" fill="#FFFFFF" fontSize="15" fontWeight="900" textAnchor="middle">LÂMPADA</text>
        <text x="620" y="200" fill={isDanger ? "#FCA5A5" : "#86EFAC"} fontSize="11.5" fontWeight="700" textAnchor="middle">
          {isDanger ? "⚡ RISCO DE CHOQUE!" : "Fundo=Retorno | Rosca=N"}
        </text>
      </svg>
    );
  }

  if (visual.startsWith("qdc")) {
    return (
      <svg viewBox="0 0 800 360" className="w-full h-full">
        <rect x="65" y="40" width="670" height="270" rx="18" fill="#14181F" stroke="#52525B" strokeWidth="3" />
        <rect x="95" y="65" width="280" height="32" rx="6" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2" />
        <text x="235" y="86" fill="#E0F2FE" fontSize="12" fontWeight="800" textAnchor="middle">NEUTRO PÓS-IDR (AZUL)</text>
        <rect x="425" y="65" width="280" height="32" rx="6" fill="#14532D" stroke="#22C55E" strokeWidth="2" />
        <text x="565" y="86" fill="#DCFCE7" fontSize="12" fontWeight="800" textAnchor="middle">TERRA PE (VERDE)</text>
        {[
          { x: 105, w: 115, title: "GERAL", sub: "50A", color: "#FACC15" },
          { x: 240, w: 95, title: "DPS II", sub: "→ PE", color: "#EF4444" },
          { x: 355, w: 135, title: "IDR 30mA", sub: "Botão T", color: "#38BDF8" },
          { x: 510, w: 190, title: "CIRCUITOS", sub: "C1 10A | C2 20A | C3 32A", color: "#22C55E" },
        ].map((b) => (
          <g key={b.title}>
            <rect x={b.x} y="135" width={b.w} height="135" rx="10" fill="#0B0D10" stroke={b.color} strokeWidth="2.5" />
            <text x={b.x + b.w / 2} y="185" fill={b.color} fontSize="15" fontWeight="900" textAnchor="middle">{b.title}</text>
            <text x={b.x + b.w / 2} y="216" fill="#FFFFFF" fontSize="12" fontWeight="700" textAnchor="middle">{b.sub}</text>
          </g>
        ))}
        <line x1="220" y1="200" x2="510" y2="200" stroke="#FACC15" strokeWidth="4" className={flowCls} />
      </svg>
    );
  }

  // Multimeter & NR-10
  return (
    <svg viewBox="0 0 800 360" className="w-full h-full">
      <rect x="260" y="36" width="280" height="284" rx="28" fill="#1C222D" stroke={visual === "multi-ohm-danger" ? "#EF4444" : "#FACC15"} strokeWidth="4" />
      <rect x="292" y="72" width="216" height="84" rx="12" fill={visual === "multi-ohm-danger" ? "#450A0A" : "#10281B"} stroke="#3F3F46" strokeWidth="2" />
      <text x="400" y="124" fill={visual === "multi-ohm-danger" ? "#FCA5A5" : "#4ADE80"} fontSize="24" fontWeight="900" textAnchor="middle">
        {visual === "multi-ohm-danger" ? "PERIGO! Ω VIVO" : visual === "nr10-steps" ? "0.00 V~ (NR-10)" : visual === "nr10-epi" ? "EPI + 1000V OK" : "127.4 V~"}
      </text>
      <circle cx="400" cy="232" r="52" fill="#0B0D10" stroke="#FACC15" strokeWidth="3" />
      <text x="400" y="238" fill="#FACC15" fontSize="16" fontWeight="900" textAnchor="middle">
        {visual.startsWith("nr10") ? "NR-10" : "V~ / Ω"}
      </text>
    </svg>
  );
};

export const CourseVideoModule: React.FC<CourseVideoModuleProps> = ({ initialVideoId }) => {
  const [activeLessonId, setActiveLessonId] = useState<string>(initialVideoId || ORIGINAL_COURSE_VIDEOS[0].id);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(loadCompletedCourseVideos());

  const [playing, setPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [speed, setSpeed] = useState<0.75 | 1 | 1.25 | 1.5>(1);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const playerRef = useRef<HTMLDivElement | null>(null);
  const lastSpokenSceneRef = useRef<string | null>(null);

  useEffect(() => {
    if (initialVideoId) {
      setActiveLessonId(initialVideoId);
      setCurrentSec(0);
      setPlaying(false);
      lastSpokenSceneRef.current = null;
    }
  }, [initialVideoId]);

  const lesson: OriginalCourseVideo =
    ORIGINAL_COURSE_VIDEOS.find((v) => v.id === activeLessonId) ?? ORIGINAL_COURSE_VIDEOS[0];

  const timeline = useMemo(() => {
    let acc = 0;
    const ranges = lesson.scenes.map((sc) => {
      const start = acc;
      acc += sc.durationSec;
      return { scene: sc, start, end: acc };
    });
    return { ranges, totalSec: acc };
  }, [lesson]);

  const currentRange =
    timeline.ranges.find((r) => currentSec >= r.start && currentSec < r.end) ??
    timeline.ranges[timeline.ranges.length - 1];

  // Timer loop for smooth playback
  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev + 0.25 * speed;
        if (next >= timeline.totalSec) {
          setPlaying(false);
          return timeline.totalSec;
        }
        return next;
      });
    }, 250);
    return () => clearInterval(interval);
  }, [playing, speed, timeline.totalSec]);

  // Portuguese Voice Narration via Web Speech API
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;

    if (!playing || voiceMuted) {
      synth.cancel();
      if (!playing) lastSpokenSceneRef.current = null;
      return;
    }

    const sceneKey = `${lesson.id}:${currentRange.scene.id}`;
    if (lastSpokenSceneRef.current === sceneKey) return;
    lastSpokenSceneRef.current = sceneKey;

    synth.cancel();
    const utter = new SpeechSynthesisUtterance(currentRange.scene.narration);
    utter.lang = "pt-BR";
    utter.rate = speed;
    const voices = synth.getVoices();
    const ptVoice = voices.find((v) => v.lang.toLowerCase().includes("pt-br")) || voices.find((v) => v.lang.toLowerCase().startsWith("pt"));
    if (ptVoice) utter.voice = ptVoice;
    synth.speak(utter);
  }, [playing, voiceMuted, currentRange.scene.id, currentRange.scene.narration, lesson.id, speed]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const switchLesson = (id: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setActiveLessonId(id);
    setCurrentSec(0);
    setPlaying(false);
    lastSpokenSceneRef.current = null;
  };

  const seekTo = (sec: number) => {
    setCurrentSec(Math.max(0, Math.min(timeline.totalSec - 0.1, sec)));
    lastSpokenSceneRef.current = null;
  };

  const toggleFullscreen = () => {
    if (!playerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      playerRef.current.requestFullscreen?.().catch(() => {});
    }
  };

  const handleComplete = async () => {
    const next = await toggleCourseVideoCompleted(lesson.id);
    setCompletedMap(next);
  };

  const completedCount = Object.values(completedMap).filter(Boolean).length;
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-yellow-400/15 border border-yellow-400/35 text-yellow-400 text-[11px] font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Conteúdo 100% Autoral — ELETRICISTA PRO AI
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5">Curso em Vídeo 100% Autoral</h1>
          <p className="text-sm text-zinc-400 mt-1">
            8 vídeo-aulas animadas com narração em português, legendas sincronizadas, capítulos e funcionamento offline.
          </p>
        </div>

        <div className="rounded-xl bg-[#14181F] border border-zinc-800 px-4 py-2.5 flex items-center gap-3 self-start">
          <Award className="w-6 h-6 text-yellow-400" />
          <div className="text-xs">
            <p className="text-zinc-400">Concluídas: <strong className="text-white">{completedCount}/{ORIGINAL_COURSE_VIDEOS.length}</strong></p>
            <p className="text-yellow-400 font-mono font-bold">+{completedCount * 80} XP</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: 16:9 Cinema Video Player */}
        <div className="lg:col-span-8 space-y-4">
          <div ref={playerRef} className="rounded-2xl bg-[#0B0D10] border border-zinc-800 overflow-hidden shadow-2xl">
            {/* 16:9 Cinema Stage */}
            <div className="aspect-video relative bg-gradient-to-br from-[#0F131B] via-[#0B0D10] to-[#11151E] flex flex-col justify-between p-3 sm:p-5 select-none">
              {/* Top Overlay */}
              <div className="flex items-center justify-between gap-2 z-10">
                <span className="px-2.5 py-1 rounded-lg bg-black/70 border border-yellow-400/40 text-[10px] sm:text-xs font-extrabold text-yellow-400">
                  {lesson.number} • {currentRange.scene.chapterTitle}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-black/70 border border-zinc-700 text-[10px] sm:text-xs font-semibold text-zinc-200">
                  {currentRange.scene.calloutBadge}
                </span>
              </div>

              {/* Center Animated SVG Stage */}
              <div className="flex-1 min-h-0 flex items-center justify-center my-1">
                <CinemaStageVisual visual={currentRange.scene.visual} playing={playing} />
              </div>

              {/* Headline + Live Captions */}
              <div className="space-y-1.5 z-10">
                <p className="text-center text-xs sm:text-base font-extrabold text-white drop-shadow">
                  {currentRange.scene.headline}
                </p>
                {showCaptions && (
                  <div className="mx-auto max-w-2xl px-3.5 py-1.5 rounded-lg bg-black/85 border border-zinc-800 text-center text-[11px] sm:text-xs text-yellow-200 font-medium">
                    {currentRange.scene.caption}
                  </div>
                )}
              </div>

              {/* Big Center Play Overlay when paused at 0 */}
              {!playing && currentSec === 0 && (
                <button
                  onClick={() => setPlaying(true)}
                  className="absolute inset-0 flex items-center justify-center bg-black/35 hover:bg-black/25 transition cursor-pointer z-20"
                  aria-label="Reproduzir aula"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-yellow-400 text-black flex items-center justify-center shadow-2xl shadow-yellow-400/30 hover:scale-105 transition">
                    <Play className="w-8 h-8 fill-black ml-1" />
                  </div>
                </button>
              )}
            </div>

            {/* Player Controls */}
            <div className="p-3 sm:p-4 bg-[#14181F] border-t border-zinc-800 space-y-3">
              {/* Scrubber */}
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono text-zinc-400 w-10">{formatTime(currentSec)}</span>
                <input
                  type="range"
                  min={0}
                  max={timeline.totalSec}
                  step={0.5}
                  value={currentSec}
                  onChange={(e) => seekTo(Number(e.target.value))}
                  className="flex-1 accent-yellow-400 cursor-pointer"
                />
                <span className="text-[11px] font-mono text-zinc-400 w-10 text-right">{formatTime(timeline.totalSec)}</span>
              </div>

              {/* Buttons Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      const idx = timeline.ranges.indexOf(currentRange);
                      if (idx > 0) seekTo(timeline.ranges[idx - 1].start);
                    }}
                    className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
                    title="Cena anterior"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (currentSec >= timeline.totalSec) setCurrentSec(0);
                      setPlaying((p) => !p);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold text-xs cursor-pointer"
                  >
                    {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-black" />}
                    {playing ? "Pausar" : "Assistir"}
                  </button>
                  <button
                    onClick={() => {
                      const idx = timeline.ranges.indexOf(currentRange);
                      if (idx < timeline.ranges.length - 1) seekTo(timeline.ranges[idx + 1].start);
                    }}
                    className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
                    title="Próxima cena"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value) as 0.75 | 1 | 1.25 | 1.5)}
                    className="px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-mono text-white"
                  >
                    <option value={0.75}>0.75x</option>
                    <option value={1}>1.0x</option>
                    <option value={1.25}>1.25x</option>
                    <option value={1.5}>1.5x</option>
                  </select>
                  <button
                    onClick={() => setVoiceMuted((v) => !v)}
                    className={`p-2 rounded-lg border cursor-pointer ${voiceMuted ? "bg-zinc-900 border-zinc-700 text-zinc-500" : "bg-zinc-800 border-zinc-700 text-yellow-400"}`}
                    title={voiceMuted ? "Ativar narração em português" : "Silenciar narração"}
                  >
                    {voiceMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setShowCaptions((c) => !c)}
                    className={`p-2 rounded-lg border cursor-pointer ${showCaptions ? "bg-zinc-800 border-yellow-400/50 text-yellow-400" : "bg-zinc-900 border-zinc-700 text-zinc-500"}`}
                    title="Legendas"
                  >
                    <Subtitles className="w-4 h-4" />
                  </button>
                  <button
                    onClick={toggleFullscreen}
                    className="p-2 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 cursor-pointer"
                    title="Tela cheia"
                  >
                    <Maximize className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Lesson Details + Scene Chapters + Complete Button */}
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-yellow-400 uppercase">{lesson.number} • {lesson.category} • {lesson.level}</span>
                <h2 className="text-lg font-extrabold text-white mt-0.5">{lesson.title}</h2>
                <p className="text-xs text-zinc-400 mt-1">{lesson.subtitle}</p>
              </div>
              <button
                onClick={handleComplete}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                  completedMap[lesson.id]
                    ? "bg-emerald-500/20 border border-emerald-500/50 text-emerald-300"
                    : "bg-yellow-400 hover:bg-yellow-300 text-black"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {completedMap[lesson.id] ? "Aula Concluída (+80 XP)" : "Concluir Aula (+80 XP)"}
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase text-zinc-400">Capítulos desta Vídeo-Aula:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {timeline.ranges.map((r) => {
                  const isActive = r.scene.id === currentRange.scene.id;
                  return (
                    <button
                      key={r.scene.id}
                      onClick={() => {
                        seekTo(r.start);
                        setPlaying(true);
                      }}
                      className={`p-2.5 rounded-xl border text-left text-xs flex items-center justify-between gap-2 cursor-pointer ${
                        isActive ? "bg-yellow-400/15 border-yellow-400 text-white font-bold" : "bg-[#0B0D10] border-zinc-800 text-zinc-300 hover:border-zinc-600"
                      }`}
                    >
                      <span className="truncate">{r.scene.chapterTitle}</span>
                      <span className="font-mono text-[10px] text-zinc-500 shrink-0">{formatTime(r.start)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Course Playlist (8 Original Video Lessons) */}
        <div className="lg:col-span-4 rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
          <h3 className="text-xs font-bold text-yellow-400 uppercase flex items-center gap-1.5">
            <Film className="w-4 h-4" /> Grade do Curso (8 Aulas Autorais)
          </h3>
          <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
            {ORIGINAL_COURSE_VIDEOS.map((v) => {
              const isSelected = v.id === lesson.id;
              const isDone = Boolean(completedMap[v.id]);
              return (
                <button
                  key={v.id}
                  onClick={() => switchLesson(v.id)}
                  className={`w-full p-3 rounded-xl border text-left transition flex items-start gap-2.5 cursor-pointer ${
                    isSelected
                      ? "bg-yellow-400/15 border-yellow-400"
                      : "bg-[#0B0D10] border-zinc-800 hover:border-zinc-600"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Play className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono font-bold text-yellow-400">{v.number} • {v.category}</span>
                    <p className="text-xs font-bold text-white leading-snug mt-0.5">{v.title}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
