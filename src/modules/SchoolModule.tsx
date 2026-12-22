import React, { useState } from "react";
import { GraduationCap, CheckCircle2, BookOpen, Award, ArrowLeft, HelpCircle, Wrench, PlayCircle, Sparkles } from "lucide-react";
import { SCHOOL_MODULES, type SchoolLesson } from "../data/schoolData";
import { ORIGINAL_COURSE_VIDEOS } from "../data/courseVideosData";
import { TechnicalLessonDiagram } from "../components/TechnicalDiagrams";
import { SafetyBanner } from "../components/SafetyBanner";
import type { LearningProgressMap } from "../types";

interface SchoolModuleProps {
  progress: LearningProgressMap;
  onCompleteLesson: (moduleId: string, lessonId: string, quizScore: number, xp: number) => void;
  onOpenCourseVideo?: (videoId: string) => void;
}

export const SchoolModule: React.FC<SchoolModuleProps> = ({ progress, onCompleteLesson, onOpenCourseVideo }) => {
  const [activeLesson, setActiveLesson] = useState<{ moduleId: string; moduleTitle: string; lesson: SchoolLesson } | null>(null);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [selectedExerciseIdx, setSelectedExerciseIdx] = useState<number | null>(null);

  const totalLessons = SCHOOL_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessons = Object.values(progress).filter((p) => p.completed).length;
  const totalXp = Object.values(progress).reduce((acc, p) => acc + p.xpEarned, 0);
  const pct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  if (activeLesson) {
    const { lesson, moduleId, moduleTitle } = activeLesson;
    const isDone = Boolean(progress[lesson.id]?.completed);
    const quizCorrect = selectedQuizOption === lesson.quiz.correctIndex;

    return (
      <div className="space-y-6 max-w-4xl">
        <button
          onClick={() => {
            setActiveLesson(null);
            setSelectedQuizOption(null);
            setSelectedExerciseIdx(null);
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-yellow-400 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para os Módulos da Escola
        </button>

        <div className="space-y-2">
          <span className="text-xs font-bold text-yellow-400 uppercase tracking-wider">{moduleTitle}</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{lesson.title}</h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            <span>⏱ {lesson.durationMin} min de leitura</span>
            <span>⚡ +{lesson.xp} XP</span>
            {isDone && (
              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Concluída
              </span>
            )}
          </div>
        </div>

        {/* 1. Explicação Simples */}
        <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-2">
          <h2 className="text-sm font-bold text-yellow-400 uppercase">1. Explicação Simples (Sem Complicação)</h2>
          <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">{lesson.simpleExplanation}</p>
        </div>

        {/* 2. Desenho Ilustrativo */}
        <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2">
          <h2 className="text-sm font-bold text-yellow-400 uppercase">2. Desenho Técnico Ilustrativo</h2>
          <TechnicalLessonDiagram type={lesson.diagramType} />
        </div>

        {/* Vídeo Prático da Aula */}
        {(() => {
          const lessonVideo = ORIGINAL_COURSE_VIDEOS.find((v) => v.lessonIds.includes(lesson.id));
          if (!lessonVideo) return null;
          return (
            <div className="rounded-2xl bg-gradient-to-r from-[#14181F] via-[#171C26] to-[#14181F] border border-yellow-400/35 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-yellow-400">
                  <Sparkles className="w-3.5 h-3.5" /> Vídeo-Aula 100% Autoral • {lessonVideo.number}
                </div>
                <h2 className="text-sm sm:text-base font-extrabold text-white">{lessonVideo.title}</h2>
                <p className="text-xs text-zinc-400">{lessonVideo.subtitle}</p>
              </div>
              <button
                onClick={() => onOpenCourseVideo?.(lessonVideo.id)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-extrabold shrink-0 cursor-pointer transition"
              >
                <PlayCircle className="w-4 h-4" /> Assistir Vídeo-Aula Autoral
              </button>
            </div>
          );
        })()}

        {/* 3 & 4. Exemplo Real e Quando Utilizar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-1.5">
            <h3 className="text-xs font-bold text-sky-400 uppercase">3. Exemplo de Aplicação Real</h3>
            <p className="text-sm text-zinc-300 leading-relaxed">{lesson.realExample}</p>
          </div>
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-1.5">
            <h3 className="text-xs font-bold text-emerald-400 uppercase">4. Quando você usa isso na prática?</h3>
            <p className="text-sm text-zinc-300 leading-relaxed">{lesson.whenUsed}</p>
          </div>
        </div>

        {/* Glossário Didático */}
        <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2.5">
          <h3 className="text-xs font-bold text-yellow-400 uppercase flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4" /> Glossário desta Aula (Termos Explicados)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {lesson.glossary.map((g) => (
              <div key={g.term} className="p-3 rounded-xl bg-[#0B0D10] border border-zinc-800">
                <p className="text-xs font-bold text-yellow-300">{g.term}</p>
                <p className="text-xs text-zinc-400 mt-1">{g.meaning}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 5 & 6. Erros Comuns + Segurança */}
        <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-2">
          <h3 className="text-xs font-bold text-red-400 uppercase">5. Erros Comuns de Iniciantes (Evite!)</h3>
          <ul className="list-disc pl-4 text-sm text-zinc-300 space-y-1">
            {lesson.commonErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>

        <SafetyBanner variant="critical" title="6. Cuidados de Segurança Elétrica">
          <ul className="list-disc pl-4 space-y-0.5">
            {lesson.safetyNotes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </SafetyBanner>

        {/* 7. Questionário Interativo */}
        <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-3">
          <h3 className="text-sm font-bold text-yellow-400 uppercase">7. Questionário de Fixação</h3>
          <p className="text-sm font-semibold text-white">{lesson.quiz.question}</p>
          <div className="space-y-2">
            {lesson.quiz.options.map((opt, idx) => {
              const isSelected = selectedQuizOption === idx;
              const isCorrect = idx === lesson.quiz.correctIndex;
              let cls = "bg-[#0B0D10] border-zinc-800 text-zinc-200 hover:border-yellow-400/50";
              if (selectedQuizOption !== null) {
                if (isCorrect) cls = "bg-emerald-950/60 border-emerald-500 text-emerald-200";
                else if (isSelected) cls = "bg-red-950/60 border-red-500 text-red-200";
              }
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedQuizOption(idx)}
                  className={`w-full text-left p-3 rounded-xl border text-sm transition cursor-pointer ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {selectedQuizOption !== null && (
            <div className={`p-3 rounded-xl text-xs sm:text-sm ${quizCorrect ? "bg-emerald-950/50 text-emerald-200" : "bg-amber-950/50 text-amber-200"}`}>
              <strong>{quizCorrect ? "Resposta Correta!" : "Quase lá!"}</strong> {lesson.quiz.explanation}
            </div>
          )}
        </div>

        {/* 8. Exercício Prático Simulado */}
        <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-3">
          <h3 className="text-sm font-bold text-sky-400 uppercase flex items-center gap-1.5">
            <Wrench className="w-4 h-4" /> 8. Exercício Prático Simulado
          </h3>
          <p className="text-sm text-zinc-300 bg-[#0B0D10] p-3 rounded-xl border border-zinc-800">
            <strong>Situação real:</strong> {lesson.practicalExercise.scenario}
          </p>
          <p className="text-sm font-semibold text-white">{lesson.practicalExercise.prompt}</p>
          <div className="space-y-2">
            {lesson.practicalExercise.choices.map((ch, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedExerciseIdx(idx)}
                className={`w-full text-left p-3 rounded-xl border text-sm transition cursor-pointer ${
                  selectedExerciseIdx === idx
                    ? ch.isCorrect
                      ? "bg-emerald-950/60 border-emerald-500 text-emerald-200"
                      : "bg-red-950/60 border-red-500 text-red-200"
                    : "bg-[#0B0D10] border-zinc-800 text-zinc-200 hover:border-sky-400/50"
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>
          {selectedExerciseIdx !== null && (
            <p className="text-xs sm:text-sm text-zinc-200 p-3 rounded-xl bg-zinc-900 border border-zinc-700">
              {lesson.practicalExercise.choices[selectedExerciseIdx].feedback}
            </p>
          )}
        </div>

        {/* Complete Button */}
        <div className="flex justify-end">
          <button
            onClick={() => {
              onCompleteLesson(moduleId, lesson.id, quizCorrect ? 100 : 70, lesson.xp);
              setActiveLesson(null);
              setSelectedQuizOption(null);
              setSelectedExerciseIdx(null);
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold text-sm transition cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            {isDone ? "Atualizar Conclusão e Voltar" : `Concluir Aula e Ganhar +${lesson.xp} XP`}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" /> Trilha Completa do Zero ao Avançado
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Escola de Elétrica</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Aulas didáticas com desenhos técnicos, glossário, quiz e simulações práticas.
          </p>
        </div>
        <div className="rounded-2xl bg-[#14181F] border border-zinc-800 px-4 py-3 flex items-center gap-4">
          <Award className="w-8 h-8 text-yellow-400 shrink-0" />
          <div>
            <p className="text-xs text-zinc-400">Seu Progresso ({completedLessons}/{totalLessons} aulas)</p>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-28 h-2 rounded-full bg-zinc-800 overflow-hidden">
                <div className="h-full bg-yellow-400 transition-all" style={{ width: `${pct}%` }} />
              </div>
              <span className="text-xs font-mono font-bold text-yellow-400">{pct}% • {totalXp} XP</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SCHOOL_MODULES.map((mod) => {
          const doneCount = mod.lessons.filter((l) => progress[l.id]?.completed).length;
          return (
            <div key={mod.id} className="rounded-2xl bg-[#14181F] border border-zinc-800 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-yellow-400">{mod.number}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-800 text-zinc-300">
                    {mod.level} • {doneCount}/{mod.lessons.length}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white">{mod.title}</h2>
                <p className="text-xs text-zinc-400">{mod.subtitle}</p>
              </div>

              <div className="space-y-2">
                {mod.lessons.map((lesson) => {
                  const done = Boolean(progress[lesson.id]?.completed);
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => setActiveLesson({ moduleId: mod.id, moduleTitle: `${mod.number} — ${mod.title}`, lesson })}
                      className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0B0D10] hover:bg-[#1C222D] border border-zinc-800 hover:border-yellow-400/50 text-left transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <BookOpen className="w-4 h-4 text-yellow-400 shrink-0" />
                        )}
                        <span className="text-xs sm:text-sm font-medium text-zinc-100 truncate">{lesson.title}</span>
                      </div>
                      <span className="text-[11px] font-mono text-zinc-500 shrink-0">+{lesson.xp} XP</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
