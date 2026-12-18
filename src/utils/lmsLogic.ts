import type {
  CertCategory,
  CertCode,
  CertificationTrack,
  ExamAttemptRecord,
  FlashcardStatus,
  OverallStatsSummary,
  PracticeQuestion,
  TrackProgressSummary,
} from '../types/lms';

export const PASSING_SCORE = 700;
export const MAX_NOTE_TITLE_LENGTH = 140;
export const MAX_NOTE_CONTENT_LENGTH = 10000;

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned.length > 0 ? cleaned : 'item';
}

export function makeLessonProgressId(certId: CertCode, lessonId: string): string {
  return sanitizeId(`${certId}__${lessonId}`);
}

export function makeFlashcardStateId(certId: CertCode, cardId: string): string {
  return sanitizeId(`${certId}__${cardId}`);
}

export function calculateScaledScore(correctCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  const boundedCorrect = Math.max(0, Math.min(correctCount, totalCount));
  return Math.round((boundedCorrect / totalCount) * 1000);
}

export interface GradedExamResult {
  attempt: ExamAttemptRecord;
  domainBreakdown: Array<{
    domainId: string;
    correct: number;
    total: number;
    percent: number;
  }>;
  questionResults: Array<{
    questionId: string;
    selectedIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
  }>;
}

export function gradeExamAttempt(params: {
  certId: CertCode;
  mode: 'full' | 'drill';
  questions: PracticeQuestion[];
  answers: Record<string, number>;
  durationSec: number;
  attemptId?: string;
  nowIso?: string;
}): GradedExamResult {
  const { certId, mode, questions, answers, durationSec } = params;
  const domainMap: Record<string, { correct: number; total: number }> = {};
  let correctCount = 0;

  const questionResults = questions.map((q) => {
    const selectedIndex = typeof answers[q.id] === 'number' ? answers[q.id] : null;
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) correctCount += 1;

    if (!domainMap[q.domainId]) {
      domainMap[q.domainId] = { correct: 0, total: 0 };
    }
    domainMap[q.domainId].total += 1;
    if (isCorrect) domainMap[q.domainId].correct += 1;

    return {
      questionId: q.id,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
    };
  });

  const totalCount = questions.length;
  const score = calculateScaledScore(correctCount, totalCount);
  const passed = score >= PASSING_SCORE;
  const nowIso = params.nowIso ?? new Date().toISOString();
  const attemptId = params.attemptId ?? sanitizeId(`att_${certId}_${Date.now()}`);

  const domainBreakdown = Object.entries(domainMap).map(([domainId, stats]) => ({
    domainId,
    correct: stats.correct,
    total: stats.total,
    percent: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
  }));

  return {
    attempt: {
      id: attemptId,
      certId,
      mode,
      score,
      correctCount,
      totalCount,
      passed,
      durationSec: Math.max(0, Math.min(14400, Math.round(durationSec))),
      createdAtIso: nowIso,
      domainScores: domainMap,
    },
    domainBreakdown,
    questionResults,
  };
}

export function getAllLessonsForTrack(track: CertificationTrack) {
  return track.modules.flatMap((m) => m.lessons);
}

export function calculateTrackProgress(
  track: CertificationTrack,
  completedLessonKeys: Set<string>,
  attempts: ExamAttemptRecord[],
  flashcardStates: Record<string, FlashcardStatus>
): TrackProgressSummary {
  const lessons = getAllLessonsForTrack(track);
  const totalLessons = lessons.length;
  const completedLessons = lessons.filter((l) =>
    completedLessonKeys.has(makeLessonProgressId(track.code, l.id))
  ).length;

  const percentComplete = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const certAttempts = attempts.filter((a) => a.certId === track.code);
  const bestScore =
    certAttempts.length > 0 ? Math.max(...certAttempts.map((a) => a.score)) : null;

  const totalFlashcards = track.flashcards.length;
  const masteredFlashcards = track.flashcards.filter(
    (card) => flashcardStates[makeFlashcardStateId(track.code, card.id)] === 'mastered'
  ).length;

  let readinessLabel: TrackProgressSummary['readinessLabel'] = 'Not Started';
  if ((bestScore !== null && bestScore >= PASSING_SCORE) || percentComplete >= 80) {
    readinessLabel = 'Exam Ready';
  } else if (completedLessons > 0 || certAttempts.length > 0 || masteredFlashcards > 0) {
    readinessLabel = 'In Progress';
  }

  return {
    completedLessons,
    totalLessons,
    percentComplete,
    bestScore,
    attemptsCount: certAttempts.length,
    masteredFlashcards,
    totalFlashcards,
    readinessLabel,
  };
}

export function calculateOverallStats(
  tracks: CertificationTrack[],
  completedLessonKeys: Set<string>,
  attempts: ExamAttemptRecord[],
  flashcardStates: Record<string, FlashcardStatus>
): OverallStatsSummary {
  let totalCompletedLessons = 0;
  let totalLessons = 0;
  let tracksReadyCount = 0;
  let masteredCardsCount = 0;
  let totalCardsCount = 0;

  for (const track of tracks) {
    const summary = calculateTrackProgress(track, completedLessonKeys, attempts, flashcardStates);
    totalCompletedLessons += summary.completedLessons;
    totalLessons += summary.totalLessons;
    masteredCardsCount += summary.masteredFlashcards;
    totalCardsCount += summary.totalFlashcards;
    if (summary.readinessLabel === 'Exam Ready') {
      tracksReadyCount += 1;
    }
  }

  const overallCompletionPct =
    totalLessons > 0 ? Math.round((totalCompletedLessons / totalLessons) * 100) : 0;

  const averageExamScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
      : null;

  return {
    totalCompletedLessons,
    totalLessons,
    overallCompletionPct,
    tracksReadyCount,
    averageExamScore,
    totalExamsTaken: attempts.length,
    masteredCardsCount,
    totalCardsCount,
  };
}

export function filterTracks(
  tracks: CertificationTrack[],
  category: 'All' | CertCategory,
  searchQuery: string
): CertificationTrack[] {
  const q = searchQuery.trim().toLowerCase();
  return tracks.filter((track) => {
    const matchesCategory = category === 'All' || track.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    return (
      track.code.toLowerCase().includes(q) ||
      track.title.toLowerCase().includes(q) ||
      track.shortDescription.toLowerCase().includes(q) ||
      track.domains.some((d) => d.name.toLowerCase().includes(q))
    );
  });
}

export interface NoteValidationResult {
  valid: boolean;
  error?: string;
  trimmedTitle: string;
  trimmedContent: string;
}

export function validateStudyNoteInput(title: string, content: string): NoteValidationResult {
  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();
  if (!trimmedTitle) {
    return {
      valid: false,
      error: 'Note title is required.',
      trimmedTitle,
      trimmedContent,
    };
  }
  if (trimmedTitle.length > MAX_NOTE_TITLE_LENGTH) {
    return {
      valid: false,
      error: `Note title must be at most ${MAX_NOTE_TITLE_LENGTH} characters.`,
      trimmedTitle,
      trimmedContent,
    };
  }
  if (trimmedContent.length > MAX_NOTE_CONTENT_LENGTH) {
    return {
      valid: false,
      error: `Note content must be at most ${MAX_NOTE_CONTENT_LENGTH} characters.`,
      trimmedTitle,
      trimmedContent,
    };
  }
  return {
    valid: true,
    trimmedTitle,
    trimmedContent,
  };
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
