import React from 'react';
import { Download, LayoutGrid } from 'lucide-react';
import type {
  CertCode,
  CertificationTrack,
  ExamAttemptRecord,
  FlashcardStatus,
} from '../types/lms';
import { calculateTrackProgress } from '../utils/lmsLogic';

interface TrackSidebarProps {
  tracks: CertificationTrack[];
  selectedCertCode: CertCode | null;
  onSelectOverview: () => void;
  onSelectTrack: (code: CertCode) => void;
  completedLessonKeys: Set<string>;
  examAttempts: ExamAttemptRecord[];
  flashcardStates: Record<string, FlashcardStatus>;
  onExportBackup: () => void;
  isSignedIn: boolean;
}

export function TrackSidebar({
  tracks,
  selectedCertCode,
  onSelectOverview,
  onSelectTrack,
  completedLessonKeys,
  examAttempts,
  flashcardStates,
  onExportBackup,
  isSignedIn,
}: TrackSidebarProps) {
  return (
    <aside
      aria-label="Certification tracks"
      className="flex h-full flex-col justify-between border-r border-white/8 bg-[#0C1018] p-4"
    >
      <div className="space-y-6">
        <div>
          <p className="px-2.5 text-xs font-medium text-slate-400">Workspace</p>
          <button
            type="button"
            onClick={onSelectOverview}
            className={`mt-2 flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
              selectedCertCode === null
                ? 'bg-sky-500/12 text-sky-300 border border-sky-500/25'
                : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Academy Overview</span>
          </button>
        </div>

        <div>
          <div className="flex items-center justify-between px-2.5">
            <p className="text-xs font-medium text-slate-400">Azure Tracks</p>
            <span className="font-mono text-xs text-slate-500 tabular-nums">7</span>
          </div>
          <ul className="mt-2 space-y-1">
            {tracks.map((track) => {
              const progress = calculateTrackProgress(
                track,
                completedLessonKeys,
                examAttempts,
                flashcardStates
              );
              const isSelected = selectedCertCode === track.code;

              return (
                <li key={track.code}>
                  <button
                    type="button"
                    onClick={() => onSelectTrack(track.code)}
                    aria-current={isSelected ? 'page' : undefined}
                    className={`group flex w-full flex-col gap-1.5 rounded-lg px-2.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      isSelected
                        ? 'bg-[#151D2E] text-white border border-sky-500/35'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-sky-400 tabular-nums">
                        {track.code}
                      </span>
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {progress.percentComplete}%
                      </span>
                    </div>
                    <span className="truncate text-xs font-medium text-slate-200 group-hover:text-white">
                      {track.title}
                    </span>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/8">
                      <div
                        className="h-full rounded-full bg-sky-500 transition-all duration-200"
                        style={{ width: `${progress.percentComplete}%` }}
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-6 border-t border-white/8 pt-4 space-y-3">
        <div className="px-2 text-xs text-slate-400">
          Storage: <span className="text-slate-200 font-medium">{isSignedIn ? 'Cloud + Local' : 'Local Browser'}</span>
        </div>
        <button
          type="button"
          onClick={onExportBackup}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#111723] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="whitespace-nowrap">Export Study Backup</span>
        </button>
      </div>
    </aside>
  );
}
