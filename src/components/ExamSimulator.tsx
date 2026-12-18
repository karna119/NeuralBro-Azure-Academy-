import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  RotateCcw,
} from 'lucide-react';
import type { CertificationTrack, ExamAttemptRecord } from '../types/lms';
import {
  formatDuration,
  gradeExamAttempt,
  type GradedExamResult,
} from '../utils/lmsLogic';
import { InlineCodeText } from './InlineCodeText';

interface ExamSimulatorProps {
  track: CertificationTrack;
  trackAttempts: ExamAttemptRecord[];
  onSaveAttempt: (attempt: ExamAttemptRecord) => void;
}

type ExamPhase = 'setup' | 'running' | 'results';

export function ExamSimulator({
  track,
  trackAttempts,
  onSaveAttempt,
}: ExamSimulatorProps) {
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [mode, setMode] = useState<'full' | 'drill'>('full');
  const [activeQuestions, setActiveQuestions] = useState(track.questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(new Set());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [gradedResult, setGradedResult] = useState<GradedExamResult | null>(null);

  useEffect(() => {
    setPhase('setup');
    setActiveQuestions(track.questions);
    setCurrentIndex(0);
    setAnswers({});
    setFlaggedIds(new Set());
    setElapsedSec(0);
    setGradedResult(null);
  }, [track.code]);

  useEffect(() => {
    if (phase !== 'running') return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const startSession = (selectedMode: 'full' | 'drill') => {
    const subset =
      selectedMode === 'drill'
        ? track.questions.slice(0, Math.min(3, track.questions.length))
        : track.questions;
    setMode(selectedMode);
    setActiveQuestions(subset);
    setCurrentIndex(0);
    setAnswers({});
    setFlaggedIds(new Set());
    setElapsedSec(0);
    setGradedResult(null);
    setPhase('running');
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleToggleFlag = (questionId: string) => {
    setFlaggedIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  const handleSubmitExam = () => {
    const result = gradeExamAttempt({
      certId: track.code,
      mode,
      questions: activeQuestions,
      answers,
      durationSec: elapsedSec,
    });
    setGradedResult(result);
    setPhase('results');
    onSaveAttempt(result.attempt);
  };

  if (phase === 'setup') {
    const bestScore =
      trackAttempts.length > 0
        ? Math.max(...trackAttempts.map((a) => a.score))
        : null;

    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-white/8 bg-[#101520] p-6 sm:p-8 space-y-6 lg:col-span-8">
          <div className="space-y-2">
            <p className="font-mono text-xs font-medium text-sky-400">
              {track.code} Practice Exam Lab
            </p>
            <h2 className="font-display text-2xl font-semibold text-white">
              Benchmark your {track.title} readiness
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Evaluates responses on Microsoft’s 0–1000 scaled rubric with a passing threshold of{' '}
              <span className="font-mono text-white">700</span>, domain-level diagnostics, and full rationale review.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-white/10 bg-[#0C1018] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-white">
                  Full Track Simulation
                </h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  All {track.questions.length} scenario and concept questions spanning every weighted exam domain.
                </p>
              </div>
              <button
                type="button"
                onClick={() => startSession('full')}
                className="w-full rounded-lg bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                Start Full Simulation ({track.questions.length} Qs)
              </button>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#0C1018] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-white">
                  Quick 3-Question Drill
                </h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  Focused high-signal sprint for rapid knowledge calibration and score tracking.
                </p>
              </div>
              <button
                type="button"
                onClick={() => startSession('drill')}
                className="w-full rounded-lg border border-white/15 bg-[#151D2E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                Start Quick Drill (3 Qs)
              </button>
            </div>
          </div>
        </div>

        <aside className="rounded-xl border border-white/8 bg-[#101520] p-6 space-y-4 lg:col-span-4">
          <h3 className="font-display text-sm font-semibold text-white">
            Exam Specifications
          </h3>
          <dl className="divide-y divide-white/8 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-400">Passing Score</dt>
              <dd className="font-mono font-semibold text-white tabular-nums">700 / 1000</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-400">Official Exam Time</dt>
              <dd className="font-mono text-slate-200 tabular-nums">{track.examDurationMin} min</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-400">Best Recorded Score</dt>
              <dd className="font-mono font-semibold text-sky-400 tabular-nums">
                {bestScore !== null ? `${bestScore} / 1000` : '--'}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-400">Attempts Logged</dt>
              <dd className="font-mono text-slate-200 tabular-nums">{trackAttempts.length}</dd>
            </div>
          </dl>
        </aside>
      </div>
    );
  }

  if (phase === 'results' && gradedResult) {
    const { attempt, domainBreakdown, questionResults } = gradedResult;

    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-white/8 bg-[#101520] p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                {attempt.passed ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Passed Benchmark
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400">
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    Needs Review (Target 700+)
                  </span>
                )}
                <span className="text-slate-500">·</span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {formatDuration(attempt.durationSec)} elapsed
                </span>
              </div>

              <h2 className="font-display text-3xl font-semibold text-white tabular-nums">
                {attempt.score} <span className="text-lg font-normal text-slate-400">/ 1000</span>
              </h2>
              <p className="text-sm text-slate-300 tabular-nums">
                Answered {attempt.correctCount} of {attempt.totalCount} questions accurately.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => startSession(mode)}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retake Simulation</span>
              </button>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="rounded-lg border border-white/12 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/5 transition-colors whitespace-nowrap"
              >
                Back to Exam Lab
              </button>
            </div>
          </div>

          {/* Domain Breakdown */}
          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/8 pt-6 md:grid-cols-2">
            {domainBreakdown.map((d) => {
              const domainMeta = track.domains.find((dom) => dom.id === d.domainId);
              return (
                <div key={d.domainId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">
                      {domainMeta?.name ?? d.domainId}
                    </span>
                    <span className="font-mono text-slate-300 tabular-nums">
                      {d.correct}/{d.total} ({d.percent}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                    <div
                      className={`h-full rounded-full ${
                        d.percent >= 70 ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${d.percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Question-by-Question Review */}
        <div className="space-y-4">
          <h3 className="font-display text-lg font-semibold text-white">
            Answer Rationale Review
          </h3>
          {activeQuestions.map((question, idx) => {
            const qRes = questionResults[idx];
            return (
              <article
                key={question.id}
                className="rounded-xl border border-white/8 bg-[#101520] p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    Question {idx + 1} of {activeQuestions.length} · {question.difficulty}
                  </span>
                  {qRes.isCorrect ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      Incorrect
                    </span>
                  )}
                </div>

                <p className="text-sm sm:text-base font-medium leading-relaxed text-white">
                  <InlineCodeText text={question.prompt} />
                </p>

                <ul className="space-y-2">
                  {question.options.map((opt, optIdx) => {
                    const isCorrectOpt = optIdx === question.correctIndex;
                    const isSelectedOpt = optIdx === qRes.selectedIndex;

                    let style = 'border-white/8 bg-[#0C1018] text-slate-300';
                    if (isCorrectOpt) {
                      style = 'border-emerald-500/45 bg-emerald-500/12 text-emerald-200';
                    } else if (isSelectedOpt && !isCorrectOpt) {
                      style = 'border-rose-500/45 bg-rose-500/12 text-rose-200';
                    }

                    return (
                      <li
                        key={optIdx}
                        className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm ${style}`}
                      >
                        <span>
                          <InlineCodeText text={opt} />
                        </span>
                        {isCorrectOpt ? (
                          <span className="font-mono text-xs font-semibold text-emerald-400 shrink-0">
                            Correct Answer
                          </span>
                        ) : isSelectedOpt ? (
                          <span className="font-mono text-xs font-semibold text-rose-400 shrink-0">
                            Your Choice
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>

                <div className="rounded-lg border border-white/8 bg-[#0C1018] p-3.5 text-xs sm:text-sm leading-relaxed text-slate-300">
                  <span className="font-semibold text-sky-400">Explanation: </span>
                  <InlineCodeText text={question.explanation} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Running Phase
  const currentQ = activeQuestions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const isFlagged = currentQ ? flaggedIds.has(currentQ.id) : false;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      <div className="rounded-xl border border-white/8 bg-[#101520] p-6 sm:p-7 space-y-6 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/8 pb-4">
          <div className="font-mono text-xs text-slate-300 tabular-nums">
            Question {currentIndex + 1} of {activeQuestions.length} · {currentQ.difficulty}
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-400 tabular-nums">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDuration(elapsedSec)}
            </span>
            <button
              type="button"
              onClick={() => handleToggleFlag(currentQ.id)}
              aria-pressed={isFlagged}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                isFlagged
                  ? 'border-amber-500/45 bg-amber-500/15 text-amber-300'
                  : 'border-white/10 text-slate-300 hover:bg-white/5'
              }`}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isFlagged ? 'Flagged' : 'Flag'}</span>
            </button>
          </div>
        </div>

        <p className="text-base sm:text-lg font-medium leading-relaxed text-white">
          <InlineCodeText text={currentQ.prompt} />
        </p>

        <div role="radiogroup" aria-label="Answer choices" className="space-y-3">
          {currentQ.options.map((option, optIdx) => {
            const selected = answers[currentQ.id] === optIdx;
            return (
              <button
                key={optIdx}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => handleSelectOption(currentQ.id, optIdx)}
                className={`flex w-full items-start gap-3.5 rounded-lg border p-4 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  selected
                    ? 'border-sky-500 bg-sky-500/12 text-white'
                    : 'border-white/10 bg-[#0C1018] text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-xs ${
                    selected
                      ? 'border-sky-400 bg-sky-500 text-slate-950 font-semibold'
                      : 'border-slate-500 text-slate-400'
                  }`}
                >
                  {String.fromCharCode(65 + optIdx)}
                </span>
                <span className="leading-relaxed">
                  <InlineCodeText text={option} />
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-5">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/5 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-3">
            {currentIndex < activeQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((i) => Math.min(activeQuestions.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1A2538] border border-white/12 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <span>Next Question</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleSubmitExam}
              className="rounded-lg bg-sky-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
            >
              Submit Exam ({answeredCount}/{activeQuestions.length})
            </button>
          </div>
        </div>
      </div>

      {/* Question Palette */}
      <aside className="rounded-xl border border-white/8 bg-[#101520] p-5 space-y-4 lg:col-span-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-white">
            Question Navigator
          </h3>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {answeredCount}/{activeQuestions.length} answered
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {activeQuestions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = typeof answers[q.id] === 'number';
            const flagged = flaggedIds.has(q.id);

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Question ${idx + 1}${isAnswered ? ', answered' : ''}${flagged ? ', flagged' : ''}`}
                className={`relative flex h-10 items-center justify-center rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${
                  isCurrent
                    ? 'border-sky-400 bg-sky-500 text-slate-950'
                    : isAnswered
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/10 bg-[#0C1018] text-slate-300 hover:bg-white/5'
                }`}
              >
                {idx + 1}
                {flagged ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-amber-400"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
