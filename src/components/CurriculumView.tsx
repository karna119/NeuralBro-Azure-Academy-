import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Circle, Copy, ChevronRight } from 'lucide-react';
import type { CertCode, CertificationTrack, Lesson } from '../types/lms';
import { getAllLessonsForTrack, makeLessonProgressId } from '../utils/lmsLogic';
import { InlineCodeText } from './InlineCodeText';

interface CurriculumViewProps {
  track: CertificationTrack;
  completedLessonKeys: Set<string>;
  onToggleLessonComplete: (certId: CertCode, lessonId: string) => void;
}

export function CurriculumView({
  track,
  completedLessonKeys,
  onToggleLessonComplete,
}: CurriculumViewProps) {
  const allLessons = getAllLessonsForTrack(track);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(allLessons[0]?.id ?? '');
  const [copiedLabId, setCopiedLabId] = useState<string | null>(null);

  useEffect(() => {
    const first = track.modules[0]?.lessons[0]?.id ?? '';
    setSelectedLessonId(first);
    setCopiedLabId(null);
  }, [track.code]);

  const activeLesson: Lesson | undefined =
    allLessons.find((l) => l.id === selectedLessonId) ?? allLessons[0];
  const activeIndex = activeLesson
    ? allLessons.findIndex((l) => l.id === activeLesson.id)
    : -1;
  const nextLesson =
    activeIndex >= 0 && activeIndex < allLessons.length - 1
      ? allLessons[activeIndex + 1]
      : null;

  const isLessonCompleted = activeLesson
    ? completedLessonKeys.has(makeLessonProgressId(track.code, activeLesson.id))
    : false;

  const activeDomain = activeLesson
    ? track.domains.find((d) => d.id === activeLesson.domainId)
    : undefined;

  const handleCopyCode = async (lessonId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedLabId(lessonId);
      window.setTimeout(() => setCopiedLabId(null), 1800);
    } catch {
      setCopiedLabId(lessonId);
      window.setTimeout(() => setCopiedLabId(null), 1800);
    }
  };

  return (
    <div className="space-y-8">
      {/* Exam Skills Measured & Domain Weights */}
      <section aria-labelledby="domains-heading" className="rounded-xl border border-white/8 bg-[#101520] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="domains-heading" className="font-display text-base font-semibold text-white">
            Exam Blueprint & Domain Weights
          </h2>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            Passing Score: {track.passingScore} / 1000 · {track.examDurationMin} min
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {track.domains.map((domain) => (
            <div
              key={domain.id}
              className="rounded-lg border border-white/6 bg-[#0C1018] p-4 space-y-2 md:last:odd:col-span-2"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-100">{domain.name}</span>
                <span className="font-mono text-xs font-semibold text-sky-400 tabular-nums shrink-0">
                  {domain.weightPercent}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                <div
                  className="h-full rounded-full bg-sky-500"
                  style={{ width: `${domain.weightPercent}%` }}
                />
              </div>
              <p className="text-xs leading-relaxed text-slate-400">{domain.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Two-Column Curriculum Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Module & Lesson Navigator */}
        <div className="space-y-4 lg:col-span-5">
          {track.modules.map((mod) => (
            <section
              key={mod.id}
              aria-label={`Module ${mod.order}: ${mod.title}`}
              className="rounded-xl border border-white/8 bg-[#101520] p-4 space-y-3"
            >
              <div className="space-y-1">
                <p className="font-mono text-xs text-sky-400 tabular-nums">
                  Module {String(mod.order).padStart(2, '0')}
                </p>
                <h3 className="font-display text-sm font-semibold text-white">
                  {mod.title}
                </h3>
                <p className="text-xs text-slate-400">{mod.description}</p>
              </div>

              <ul className="divide-y divide-white/6 border-t border-white/8 pt-1">
                {mod.lessons.map((lesson) => {
                  const key = makeLessonProgressId(track.code, lesson.id);
                  const done = completedLessonKeys.has(key);
                  const selected = activeLesson?.id === lesson.id;

                  return (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedLessonId(lesson.id)}
                        aria-current={selected ? 'step' : undefined}
                        className={`flex w-full items-start justify-between gap-3 rounded-lg px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                          selected
                            ? 'bg-[#172133] text-white'
                            : 'text-slate-300 hover:bg-white/4 hover:text-white'
                        }`}
                      >
                        <span className="flex items-start gap-2.5 min-w-0">
                          {done ? (
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                              aria-label="Completed"
                            />
                          ) : (
                            <Circle
                              className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                              aria-label="Incomplete"
                            />
                          )}
                          <span className="text-sm font-medium leading-snug">
                            {lesson.title}
                          </span>
                        </span>
                        <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0 pt-0.5">
                          {lesson.durationMin}m
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        {/* Active Lesson & Lab Stage */}
        {activeLesson ? (
          <article className="rounded-xl border border-white/8 bg-[#101520] p-6 sm:p-7 space-y-6 lg:col-span-7">
            <div className="flex flex-col gap-4 border-b border-white/8 pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400 tabular-nums">
                  <span className="text-sky-400">{track.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeDomain?.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLesson.durationMin} min</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-white">
                  {activeLesson.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onToggleLessonComplete(track.code, activeLesson.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isLessonCompleted
                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                    : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                }`}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isLessonCompleted ? 'Completed' : 'Mark Complete'}</span>
              </button>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-400">Lesson Brief</h4>
              <p className="text-sm sm:text-base leading-relaxed text-slate-200">
                <InlineCodeText text={activeLesson.summary} />
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-400">Core Exam Concepts</h4>
              <ul className="space-y-2.5">
                {activeLesson.keyConcepts.map((concept, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm leading-relaxed text-slate-300"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" aria-hidden="true" />
                    <span>
                      <InlineCodeText text={concept} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-sky-500/25 bg-[#0C121D] p-4 space-y-1.5">
              <p className="font-mono text-xs font-semibold text-sky-400">Exam Tip</p>
              <p className="text-sm leading-relaxed text-slate-200">
                <InlineCodeText text={activeLesson.examTip} />
              </p>
            </div>

            {activeLesson.lab ? (
              <div className="overflow-hidden rounded-lg border border-white/10 bg-[#090C12]">
                <div className="flex items-center justify-between border-b border-white/8 bg-[#0D131F] px-4 py-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-xs font-medium text-slate-200 truncate">
                      {activeLesson.lab.title}
                    </span>
                    <span className="font-mono text-xs text-slate-500 shrink-0">
                      ({activeLesson.lab.language})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(activeLesson.id, activeLesson.lab!.code)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-white/8 hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedLabId === activeLesson.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap break-words p-4 font-mono text-xs leading-relaxed text-sky-100">
                  <code>{activeLesson.lab.code}</code>
                </pre>
              </div>
            ) : null}

            {nextLesson ? (
              <div className="flex items-center justify-end border-t border-white/8 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedLessonId(nextLesson.id)}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#151D2E] px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-white/8 transition-colors whitespace-nowrap"
                >
                  <span>Next Lesson: {nextLesson.title}</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </article>
        ) : null}
      </div>
    </div>
  );
}
