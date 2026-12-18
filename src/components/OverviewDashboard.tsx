import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Search, AlertTriangle } from 'lucide-react';
import type {
  CertCategory,
  CertCode,
  CertificationTrack,
  ExamAttemptRecord,
  FlashcardStatus,
  OverallStatsSummary,
} from '../types/lms';
import { calculateTrackProgress, filterTracks, formatDuration } from '../utils/lmsLogic';
import { ResilientImage } from './ResilientImage';

interface OverviewDashboardProps {
  tracks: CertificationTrack[];
  targetCertCode: CertCode;
  completedLessonKeys: Set<string>;
  examAttempts: ExamAttemptRecord[];
  flashcardStates: Record<string, FlashcardStatus>;
  overallStats: OverallStatsSummary;
  onOpenTrack: (code: CertCode, initialTab?: 'curriculum' | 'exam' | 'flashcards' | 'notes') => void;
}

const CATEGORIES: Array<'All' | CertCategory> = [
  'All',
  'Fundamentals',
  'AI & Agents',
  'Data & MLOps',
];

export function OverviewDashboard({
  tracks,
  targetCertCode,
  completedLessonKeys,
  examAttempts,
  flashcardStates,
  overallStats,
  onOpenTrack,
}: OverviewDashboardProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | CertCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTracks = useMemo(
    () => filterTracks(tracks, selectedCategory, searchQuery),
    [tracks, selectedCategory, searchQuery]
  );

  const activeTrack =
    tracks.find((t) => t.code === targetCertCode) ?? tracks[0];

  return (
    <div className="space-y-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-xl border border-white/8 bg-[#101520] p-6 sm:p-8 lg:col-span-7">
          <div className="space-y-4">
            <p className="font-mono text-xs font-medium text-sky-400">
              Microsoft Cloud & AI Certification Workspace
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
              Master Azure architecture, AI agents, MLOps, and SQL vector engineering.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-300">
              Structured exam-weighted curricula, executable CLI and Python/T-SQL labs, active-recall flashcards, and 1000-point practice exam simulations across all seven Azure certification tracks.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenTrack(activeTrack.code, 'curriculum')}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <span>Resume {activeTrack.code}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenTrack(activeTrack.code, 'exam')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#151D2E] px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:bg-white/8 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <span>Launch Practice Exam</span>
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-white/8 bg-[#101520] lg:col-span-5">
          <ResilientImage
            src="/src/assets/images/hero_azure_neural_workspace_1797327131588.jpg"
            alt="Isometric Azure cloud neural network architecture illustration"
            label="AZURE NEURAL ARCHITECTURE"
            className="h-56 w-full object-cover sm:h-64 lg:h-full"
          />
        </div>
      </section>

      {/* 4-Column Readiness KPI Strip */}
      <section aria-label="Study readiness summary" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-white/8 bg-[#101520] p-5">
          <p className="text-xs font-medium text-slate-400">Tracks Exam Ready</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {overallStats.tracksReadyCount} / {tracks.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">Score 700+ or 80% curriculum</p>
        </div>

        <div className="rounded-xl border border-white/8 bg-[#101520] p-5">
          <p className="text-xs font-medium text-slate-400">Lessons Completed</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {overallStats.totalCompletedLessons} / {overallStats.totalLessons}
          </p>
          <p className="mt-1 text-xs text-slate-400 tabular-nums">
            {overallStats.overallCompletionPct}% syllabus mastery
          </p>
        </div>

        <div className="rounded-xl border border-white/8 bg-[#101520] p-5">
          <p className="text-xs font-medium text-slate-400">Average Exam Score</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {overallStats.averageExamScore !== null
              ? `${overallStats.averageExamScore} / 1000`
              : '--'}
          </p>
          <p className="mt-1 text-xs text-slate-400 tabular-nums">
            {overallStats.totalExamsTaken} attempt{overallStats.totalExamsTaken === 1 ? '' : 's'} logged
          </p>
        </div>

        <div className="rounded-xl border border-white/8 bg-[#101520] p-5">
          <p className="text-xs font-medium text-slate-400">Flashcards Mastered</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {overallStats.masteredCardsCount} / {overallStats.totalCardsCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">Active recall deck status</p>
        </div>
      </section>

      {/* Certification Catalog */}
      <section aria-labelledby="catalog-heading" className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="catalog-heading" className="font-display text-xl font-semibold text-white">
              Azure Certification Tracks
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Select a certification track to access modules, labs, practice exams, and study notes.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Segmented Filter Control */}
            <div
              role="group"
              aria-label="Filter certification tracks by domain"
              className="flex items-center gap-1 rounded-lg border border-white/8 bg-[#101520] p-1 overflow-x-auto"
            >
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      active
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor="track-search" className="sr-only">
                Search certifications
              </label>
              <input
                id="track-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code or skill..."
                className="w-full sm:w-56 rounded-lg border border-white/10 bg-[#101520] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {filteredTracks.length === 0 ? (
          <div className="rounded-xl border border-white/8 bg-[#101520] p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-200">
              No certification tracks match "{searchQuery}".
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-sky-400 hover:bg-white/5 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredTracks.map((track) => {
              const progress = calculateTrackProgress(
                track,
                completedLessonKeys,
                examAttempts,
                flashcardStates
              );

              return (
                <article
                  key={track.code}
                  className="flex flex-col overflow-hidden rounded-xl border border-white/8 bg-[#101520] transition-colors hover:border-sky-500/35"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden border-b border-white/8 bg-[#0C1018]">
                    <ResilientImage
                      src={track.imagePath}
                      alt={`${track.code} ${track.title} visual`}
                      label={track.code}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 space-y-5">
                    <div className="space-y-2.5">
                      {/* Unboxed clean metadata line (zero pill clutter) */}
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400 tabular-nums">
                        <span className="font-semibold text-sky-400">{track.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{track.level}</span>
                        <span aria-hidden="true">·</span>
                        <span>{track.passingScore} passing</span>
                      </div>

                      <h3 className="font-display text-lg font-semibold text-white">
                        {track.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-slate-300 line-clamp-2">
                        {track.shortDescription}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                          <span>
                            {progress.completedLessons}/{progress.totalLessons} lessons
                          </span>
                          <span className="font-mono text-slate-200">
                            {progress.bestScore !== null
                              ? `Best ${progress.bestScore}/1000`
                              : progress.readinessLabel}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                          <div
                            className="h-full rounded-full bg-sky-500 transition-all duration-200"
                            style={{ width: `${progress.percentComplete}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onOpenTrack(track.code, 'curriculum')}
                          className="flex-1 rounded-lg bg-[#182235] px-4 py-2 text-xs font-semibold text-white border border-white/10 transition-colors hover:bg-sky-500 hover:text-slate-950 hover:border-sky-500 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400"
                        >
                          Open {track.code}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenTrack(track.code, 'exam')}
                          className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
                        >
                          Practice Exam
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Exam Attempts History */}
      <section aria-labelledby="history-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="history-heading" className="font-display text-lg font-semibold text-white">
            Recent Exam Simulations
          </h2>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {examAttempts.length} recorded
          </span>
        </div>

        {examAttempts.length === 0 ? (
          <div className="rounded-xl border border-white/8 bg-[#101520] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-200">
                No practice exam attempts logged yet.
              </p>
              <p className="text-xs text-slate-400">
                Complete a timed simulation or quick drill on any track to benchmark your 0–1000 Microsoft score.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenTrack(activeTrack.code, 'exam')}
              className="rounded-lg border border-white/12 bg-[#151D2E] px-4 py-2 text-xs font-semibold text-sky-300 hover:bg-white/8 whitespace-nowrap shrink-0"
            >
              Start {activeTrack.code} Exam
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/8 bg-[#101520]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/8 text-xs text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Exam</th>
                  <th className="px-4 py-3 font-medium">Mode</th>
                  <th className="px-4 py-3 font-medium text-right">Accuracy</th>
                  <th className="px-4 py-3 font-medium text-right">Scaled Score</th>
                  <th className="px-4 py-3 font-medium text-right">Duration</th>
                  <th className="px-4 py-3 font-medium">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {examAttempts.slice(0, 8).map((attempt) => (
                  <tr
                    key={attempt.id}
                    className="hover:bg-white/3 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-sky-400">
                      <button
                        type="button"
                        onClick={() => onOpenTrack(attempt.certId, 'exam')}
                        className="hover:underline focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
                      >
                        {attempt.certId}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-300 capitalize">
                      {attempt.mode === 'full' ? 'Full Simulation' : 'Quick Drill'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-slate-300 tabular-nums">
                      {attempt.correctCount}/{attempt.totalCount}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-white tabular-nums">
                      {attempt.score} / 1000
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-slate-400 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatDuration(attempt.durationSec)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {attempt.passed ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Passed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-medium text-amber-400">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          Needs Review
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
