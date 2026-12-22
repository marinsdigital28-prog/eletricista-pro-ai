import React, { useMemo, useState } from "react";
import {
  PlayCircle,
  Search,
  CheckCircle2,
  ExternalLink,
  Plus,
  Trash2,
  Award,
  Youtube,
} from "lucide-react";
import {
  extractYoutubeId,
  VERIFIED_VIDEOS,
  VIDEO_CATEGORIES,
  type TechnicalVideo,
  type VideoCategory,
} from "../data/videosData";
import {
  loadCustomVideos,
  loadWatchedVideos,
  saveCustomVideos,
  toggleWatchedVideo,
} from "../lib/storage";
import type { CustomVideoItem } from "../types";

export const VideosModule: React.FC = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<VideoCategory | "Todas">("Todas");
  const [watched, setWatched] = useState<Record<string, boolean>>(loadWatchedVideos());
  const [customVideos, setCustomVideos] = useState<CustomVideoItem[]>(loadCustomVideos());
  const [activeVideo, setActiveVideo] = useState<{
    youtubeId: string;
    title: string;
    channel: string;
    category: string;
    takeaways?: string[];
  }>(VERIFIED_VIDEOS[0]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [customUrl, setCustomUrl] = useState("");
  const [customTitle, setCustomTitle] = useState("");
  const [customCat, setCustomCat] = useState<VideoCategory>("Quadros (QDC)");
  const [urlError, setUrlError] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return VERIFIED_VIDEOS.filter((v) => {
      const catOk = category === "Todas" || v.category === category;
      const textOk =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.channel.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [search, category]);

  const watchedCount = Object.values(watched).filter(Boolean).length;
  const videoXp = watchedCount * 60;

  const handleToggleWatched = async (ytId: string) => {
    const next = await toggleWatchedVideo(ytId);
    setWatched(next);
  };

  const handleAddCustom = () => {
    const ytId = extractYoutubeId(customUrl);
    if (!ytId) {
      setUrlError("Link do YouTube inválido. Cole uma URL watch, youtu.be ou shorts.");
      return;
    }
    const item: CustomVideoItem = {
      id: crypto.randomUUID(),
      youtubeId: ytId,
      title: customTitle.trim() || "Vídeo Técnico Personalizado",
      channel: "Salvo pelo usuário",
      category: customCat,
      addedAt: new Date().toLocaleDateString("pt-BR"),
    };
    const next = [item, ...customVideos];
    setCustomVideos(next);
    saveCustomVideos(next);
    setActiveVideo({
      youtubeId: item.youtubeId,
      title: item.title,
      channel: item.channel,
      category: item.category,
    });
    setCustomUrl("");
    setCustomTitle("");
    setUrlError("");
    setShowAddForm(false);
  };

  const removeCustom = (id: string) => {
    const next = customVideos.filter((v) => v.id !== id);
    setCustomVideos(next);
    saveCustomVideos(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
            <Youtube className="w-4 h-4" /> Vídeos Práticos em Português (Verificados)
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Videoteca Técnica</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Aulas práticas selecionadas dos principais canais brasileiros de elétrica + espaço para salvar seus próprios vídeos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl bg-[#14181F] border border-zinc-800 px-3.5 py-2 flex items-center gap-2.5">
            <Award className="w-5 h-5 text-yellow-400" />
            <div className="text-xs">
              <p className="text-zinc-400">Assistidos: <strong className="text-white">{watchedCount}/{VERIFIED_VIDEOS.length}</strong></p>
              <p className="text-yellow-400 font-mono font-bold">+{videoXp} XP</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-extrabold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Adicionar Vídeo
          </button>
        </div>
      </div>

      {/* Add Custom YouTube Video Form */}
      {showAddForm && (
        <div className="rounded-2xl bg-[#14181F] border border-yellow-400/50 p-4 space-y-3">
          <h2 className="text-sm font-bold text-yellow-400">Adicionar Vídeo Personalizado do YouTube</h2>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="Cole o link do YouTube (ex: https://youtu.be/...)"
              className="sm:col-span-5 px-3 py-2 rounded-xl bg-[#0B0D10] border border-zinc-700 text-xs text-white"
            />
            <input
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Título da aula"
              className="sm:col-span-4 px-3 py-2 rounded-xl bg-[#0B0D10] border border-zinc-700 text-xs text-white"
            />
            <select
              value={customCat}
              onChange={(e) => setCustomCat(e.target.value as VideoCategory)}
              className="sm:col-span-3 px-3 py-2 rounded-xl bg-[#0B0D10] border border-zinc-700 text-xs text-white"
            >
              {VIDEO_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          {urlError && <p className="text-xs text-red-400">{urlError}</p>}
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowAddForm(false)} className="px-3 py-1.5 rounded-lg bg-zinc-800 text-xs text-zinc-300 cursor-pointer">Cancelar</button>
            <button onClick={handleAddCustom} className="px-4 py-1.5 rounded-lg bg-yellow-400 text-black text-xs font-bold cursor-pointer">Salvar na Minha Videoteca</button>
          </div>
        </div>
      )}

      {/* Main Active Video Player */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl bg-[#14181F] border border-zinc-800 overflow-hidden">
          <div className="aspect-video bg-black w-full">
            <iframe
              key={activeVideo.youtubeId}
              src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0`}
              title={activeVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>
          <div className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase text-yellow-400">{activeVideo.category} • {activeVideo.channel}</span>
                <h2 className="text-base sm:text-lg font-extrabold text-white mt-0.5">{activeVideo.title}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleToggleWatched(activeVideo.youtubeId)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    watched[activeVideo.youtubeId]
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50"
                      : "bg-yellow-400 hover:bg-yellow-300 text-black"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {watched[activeVideo.youtubeId] ? "Assistido (+60 XP)" : "Marcar como Assistido (+60 XP)"}
                </button>
                <a
                  href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> YouTube
                </a>
              </div>
            </div>

            {activeVideo.takeaways && activeVideo.takeaways.length > 0 && (
              <div className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800 space-y-1">
                <p className="text-[11px] font-bold uppercase text-sky-400">O que você aprende neste vídeo:</p>
                <ul className="list-disc pl-4 text-xs text-zinc-300 space-y-0.5">
                  {activeVideo.takeaways.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Side Playlist / Custom Videos */}
        <div className="lg:col-span-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar vídeo ou canal..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#14181F] border border-zinc-800 text-xs text-white focus:border-yellow-400 outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setCategory("Todas")}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${category === "Todas" ? "bg-yellow-400 text-black" : "bg-[#14181F] text-zinc-400 border border-zinc-800"}`}
            >
              Todas ({VERIFIED_VIDEOS.length})
            </button>
            {VIDEO_CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${category === c ? "bg-yellow-400 text-black" : "bg-[#14181F] text-zinc-400 border border-zinc-800 hover:text-white"}`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {customVideos.map((cv) => (
              <div
                key={cv.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition ${
                  activeVideo.youtubeId === cv.youtubeId ? "bg-yellow-400/15 border-yellow-400" : "bg-[#14181F] border-zinc-800"
                }`}
              >
                <button
                  onClick={() => setActiveVideo({ youtubeId: cv.youtubeId, title: cv.title, channel: cv.channel, category: cv.category })}
                  className="text-left flex-1 min-w-0 cursor-pointer"
                >
                  <p className="text-xs font-bold text-white truncate">{cv.title}</p>
                  <p className="text-[10px] text-sky-400">{cv.category} • Meu Vídeo</p>
                </button>
                <button onClick={() => removeCustom(cv.id)} className="text-zinc-500 hover:text-red-400 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {filtered.map((v: TechnicalVideo) => {
              const isSelected = activeVideo.youtubeId === v.youtubeId;
              const isWatched = Boolean(watched[v.youtubeId]);
              return (
                <button
                  key={v.youtubeId}
                  onClick={() => setActiveVideo(v)}
                  className={`w-full p-3 rounded-xl border text-left transition flex items-start gap-2.5 cursor-pointer ${
                    isSelected
                      ? "bg-yellow-400/15 border-yellow-400"
                      : "bg-[#14181F] border-zinc-800 hover:border-zinc-600"
                  }`}
                >
                  {isWatched ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <PlayCircle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white leading-snug line-clamp-2">{v.title}</p>
                    <p className="text-[10px] text-zinc-400 mt-1">
                      {v.channel} • <span className="text-yellow-400/90">{v.level}</span>
                    </p>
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
