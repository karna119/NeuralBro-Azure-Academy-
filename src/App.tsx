import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowLeft } from 'lucide-react';
import { CERTIFICATIONS, CERTIFICATIONS_BY_CODE } from './data/certifications';
import { auth, googleProvider } from './lib/firebase';
import {
  deleteStudyNoteCloud,
  loadCloudLmsState,
  loadLocalLmsState,
  saveExamAttemptCloud,
  saveLocalLmsState,
  saveStudyNoteCloud,
  syncFlashcardStateCloud,
  syncLessonProgressCloud,
  type LocalLmsState,
} from './lib/lmsStorage';
import type {
  CertCode,
  ExamAttemptRecord,
  FlashcardStatus,
  StudyNoteRecord,
  WorkspaceTab,
} from './types/lms';
import {
  calculateOverallStats,
  calculateTrackProgress,
  makeFlashcardStateId,
  makeLessonProgressId,
} from './utils/lmsLogic';
import { TopBar, type TopNavSection } from './components/TopBar';
import { TrackSidebar } from './components/TrackSidebar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { CurriculumView } from './components/CurriculumView';
import { ExamSimulator } from './components/ExamSimulator';
import { FlashcardsDeck } from './components/FlashcardsDeck';
import { StudyNotesPanel } from './components/StudyNotesPanel';
import { ErrorBoundary } from './components/ErrorBoundary';

function WorkspaceApp() {
  const [lmsState, setLmsState] = useState<LocalLmsState>(() => loadLocalLmsState());
  const [selectedCertCode, setSelectedCertCode] = useState<CertCode | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const certParam = params.get('cert') as CertCode | null;
    if (certParam && CERTIFICATIONS_BY_CODE[certParam]) {
      return certParam;
    }
    if (params.get('autostart') === '1') {
      return 'AI-103';
    }
    return null;
  });
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('curriculum');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // Persist local copy automatically
  useEffect(() => {
    saveLocalLmsState(lmsState);
  }, [lmsState]);

  // Subscribe to Firebase Auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const cloud = await loadCloudLmsState(nextUser, lmsState.targetCertId);
          setLmsState((prev) => ({
            targetCertId: prev.targetCertId,
            completedLessonKeys: Array.from(
              new Set([...prev.completedLessonKeys, ...cloud.completedLessonKeys])
            ),
            examAttempts:
              cloud.examAttempts.length > 0 ? cloud.examAttempts : prev.examAttempts,
            studyNotes:
              cloud.studyNotes.length > 0 ? cloud.studyNotes : prev.studyNotes,
            flashcardStates: {
              ...prev.flashcardStates,
              ...cloud.flashcardStates,
            },
          }));
        } catch {
          setSyncNotice('Cloud sync active in local fallback mode.');
        }
      }
    });
    return unsubscribe;
  }, []);

  const completedSet = useMemo(
    () => new Set(lmsState.completedLessonKeys),
    [lmsState.completedLessonKeys]
  );

  const overallStats = useMemo(
    () =>
      calculateOverallStats(
        CERTIFICATIONS,
        completedSet,
        lmsState.examAttempts,
        lmsState.flashcardStates
      ),
    [completedSet, lmsState.examAttempts, lmsState.flashcardStates]
  );

  const activeTrack = selectedCertCode ? CERTIFICATIONS_BY_CODE[selectedCertCode] : null;
  const activeTrackProgress = activeTrack
    ? calculateTrackProgress(
        activeTrack,
        completedSet,
        lmsState.examAttempts,
        lmsState.flashcardStates
      )
    : null;

  const activeTopSection: TopNavSection =
    selectedCertCode === null
      ? 'overview'
      : activeTab === 'exam'
        ? 'exam'
        : activeTab === 'notes'
          ? 'notes'
          : 'tracks';

  const handleSelectSection = (section: TopNavSection) => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (section === 'overview') {
      setSelectedCertCode(null);
      return;
    }
    const target = selectedCertCode ?? lmsState.targetCertId ?? 'AI-103';
    setSelectedCertCode(target);
    if (section === 'exam') setActiveTab('exam');
    else if (section === 'notes') setActiveTab('notes');
    else setActiveTab('curriculum');
  };

  const handleOpenTrack = (code: CertCode, initialTab: WorkspaceTab = 'curriculum') => {
    setSelectedCertCode(code);
    setActiveTab(initialTab);
    setMobileMenuOpen(false);
    setLmsState((prev) => ({ ...prev, targetCertId: code }));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleAuthAction = async () => {
    setSyncNotice(null);
    if (user) {
      await signOut(auth);
      return;
    }
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setSyncNotice('Sign-in was cancelled or blocked by popup policy. Local progress remains saved.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleToggleLessonComplete = (certId: CertCode, lessonId: string) => {
    const key = makeLessonProgressId(certId, lessonId);
    const nextCompleted = !completedSet.has(key);

    setLmsState((prev) => {
      const nextKeys = nextCompleted
        ? Array.from(new Set([...prev.completedLessonKeys, key]))
        : prev.completedLessonKeys.filter((k) => k !== key);
      return { ...prev, completedLessonKeys: nextKeys };
    });

    if (user) {
      void syncLessonProgressCloud(user, certId, lessonId, nextCompleted).catch(() => {
        setSyncNotice('Saved locally; cloud sync will retry.');
      });
    }
  };

  const handleSaveAttempt = (attempt: ExamAttemptRecord) => {
    setLmsState((prev) => ({
      ...prev,
      examAttempts: [attempt, ...prev.examAttempts],
    }));

    if (user) {
      void saveExamAttemptCloud(user, attempt).catch(() => {
        setSyncNotice('Exam score saved locally.');
      });
    }
  };

  const handleUpdateCardStatus = (
    certId: CertCode,
    cardId: string,
    status: FlashcardStatus
  ) => {
    const key = makeFlashcardStateId(certId, cardId);
    setLmsState((prev) => ({
      ...prev,
      flashcardStates: {
        ...prev.flashcardStates,
        [key]: status,
      },
    }));

    if (user) {
      void syncFlashcardStateCloud(user, certId, cardId, status).catch(() => {
        setSyncNotice('Flashcard status saved locally.');
      });
    }
  };

  const handleSaveNote = (note: StudyNoteRecord, isNew: boolean) => {
    setLmsState((prev) => {
      const filtered = prev.studyNotes.filter((n) => n.id !== note.id);
      return {
        ...prev,
        studyNotes: [note, ...filtered],
      };
    });

    if (user) {
      void saveStudyNoteCloud(user, note, isNew).catch(() => {
        setSyncNotice('Note saved locally.');
      });
    }
  };

  const handleDeleteNote = (noteId: string) => {
    setLmsState((prev) => ({
      ...prev,
      studyNotes: prev.studyNotes.filter((n) => n.id !== noteId),
    }));

    if (user) {
      void deleteStudyNoteCloud(user, noteId).catch(() => {
        setSyncNotice('Note deleted locally.');
      });
    }
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(lmsState, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `azure-neural-academy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: Array<{ id: WorkspaceTab; label: string }> = [
    { id: 'curriculum', label: 'Curriculum & Labs' },
    { id: 'exam', label: 'Practice Exam' },
    { id: 'flashcards', label: 'Flashcards' },
    { id: 'notes', label: 'Study Notes' },
  ];

  return (
    <div className="min-h-screen bg-[#090C12] text-[#F1F5F9]">
      <TopBar
        activeSection={activeTopSection}
        onSelectSection={handleSelectSection}
        user={user}
        authLoading={authLoading}
        onAuthAction={handleAuthAction}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((o) => !o)}
      />

      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block lg:w-64 lg:shrink-0">
          <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
            <TrackSidebar
              tracks={CERTIFICATIONS}
              selectedCertCode={selectedCertCode}
              onSelectOverview={() => setSelectedCertCode(null)}
              onSelectTrack={(code) => handleOpenTrack(code, activeTab)}
              completedLessonKeys={completedSet}
              examAttempts={lmsState.examAttempts}
              flashcardStates={lmsState.flashcardStates}
              onExportBackup={handleExportBackup}
              isSignedIn={Boolean(user)}
            />
          </div>
        </div>

        {/* Mobile Track Navigation Drawer */}
        {mobileMenuOpen ? (
          <div className="fixed inset-0 top-16 z-40 flex lg:hidden">
            <div className="w-72 max-w-[85vw] bg-[#0C1018] shadow-2xl overflow-y-auto">
              <TrackSidebar
                tracks={CERTIFICATIONS}
                selectedCertCode={selectedCertCode}
                onSelectOverview={() => {
                  setSelectedCertCode(null);
                  setMobileMenuOpen(false);
                }}
                onSelectTrack={(code) => handleOpenTrack(code, activeTab)}
                completedLessonKeys={completedSet}
                examAttempts={lmsState.examAttempts}
                flashcardStates={lmsState.flashcardStates}
                onExportBackup={handleExportBackup}
                isSignedIn={Boolean(user)}
              />
            </div>
            <button
              type="button"
              aria-label="Close track menu backdrop"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 bg-black/60"
            />
          </div>
        ) : null}

        {/* Main Workspace Viewport */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {syncNotice ? (
            <div
              role="status"
              className="mb-6 flex items-center justify-between rounded-lg border border-sky-500/30 bg-sky-500/10 px-4 py-2.5 text-xs text-sky-200"
            >
              <span>{syncNotice}</span>
              <button
                type="button"
                onClick={() => setSyncNotice(null)}
                className="font-semibold text-sky-300 hover:text-white ml-4"
              >
                Dismiss
              </button>
            </div>
          ) : null}

          {!activeTrack ? (
            <OverviewDashboard
              tracks={CERTIFICATIONS}
              targetCertCode={lmsState.targetCertId}
              completedLessonKeys={completedSet}
              examAttempts={lmsState.examAttempts}
              flashcardStates={lmsState.flashcardStates}
              overallStats={overallStats}
              onOpenTrack={handleOpenTrack}
            />
          ) : (
            <div className="space-y-6">
              {/* Track Header & Breadcrumb */}
              <div className="rounded-xl border border-white/8 bg-[#101520] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedCertCode(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>All Certifications</span>
                  </button>

                  <div className="font-mono text-xs text-slate-400 tabular-nums">
                    {activeTrackProgress?.completedLessons}/{activeTrackProgress?.totalLessons} lessons ·{' '}
                    {activeTrackProgress?.readinessLabel}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400">
                      <span className="font-semibold text-sky-400">{activeTrack.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeTrack.officialCredential}</span>
                    </div>
                    <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                      {activeTrack.title}
                    </h1>
                  </div>

                  {/* Segmented Track Workspace Tabs */}
                  <div
                    role="tablist"
                    aria-label="Certification workspace sections"
                    className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-white/8 bg-[#090C12] p-1"
                  >
                    {tabs.map((tab) => {
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveTab(tab.id)}
                          className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                            isActive
                              ? 'bg-sky-500 text-slate-950 font-semibold'
                              : 'text-slate-300 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {activeTab === 'curriculum' ? (
                <CurriculumView
                  track={activeTrack}
                  completedLessonKeys={completedSet}
                  onToggleLessonComplete={handleToggleLessonComplete}
                />
              ) : null}

              {activeTab === 'exam' ? (
                <ExamSimulator
                  track={activeTrack}
                  trackAttempts={lmsState.examAttempts.filter(
                    (a) => a.certId === activeTrack.code
                  )}
                  onSaveAttempt={handleSaveAttempt}
                />
              ) : null}

              {activeTab === 'flashcards' ? (
                <FlashcardsDeck
                  track={activeTrack}
                  flashcardStates={lmsState.flashcardStates}
                  onUpdateCardStatus={handleUpdateCardStatus}
                />
              ) : null}

              {activeTab === 'notes' ? (
                <StudyNotesPanel
                  track={activeTrack}
                  notes={lmsState.studyNotes}
                  onSaveNote={handleSaveNote}
                  onDeleteNote={handleDeleteNote}
                />
              ) : null}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WorkspaceApp />
    </ErrorBoundary>
  );
}
