import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateScaledScore,
  gradeExamAttempt,
  calculateTrackProgress,
  calculateOverallStats,
  filterTracks,
  validateStudyNoteInput,
  makeLessonProgressId,
  formatDuration,
} from './lmsLogic';
import { CERTIFICATIONS } from '../data/certifications';
import type { CertificationTrack, PracticeQuestion } from '../types/lms';

const sampleQuestions: PracticeQuestion[] = [
  {
    id: 'q1',
    domainId: 'd1',
    prompt: 'Sample Q1',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 1,
    explanation: 'B is correct.',
    difficulty: 'Standard',
  },
  {
    id: 'q2',
    domainId: 'd2',
    prompt: 'Sample Q2',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 0,
    explanation: 'A is correct.',
    difficulty: 'Scenario',
  },
  {
    id: 'q3',
    domainId: 'd2',
    prompt: 'Sample Q3',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 2,
    explanation: 'C is correct.',
    difficulty: 'Standard',
  },
];

const sampleTrack: CertificationTrack = {
  code: 'AZ-900',
  title: 'Azure Fundamentals',
  officialCredential: 'Microsoft Certified: Azure Fundamentals',
  category: 'Fundamentals',
  level: 'Fundamental',
  passingScore: 700,
  examDurationMin: 45,
  totalQuestionsExam: 40,
  imagePath: '/src/assets/images/track_fundamentals_cloud_1797327131561.jpg',
  shortDescription: 'Core cloud concepts, Azure architecture, and governance.',
  domains: [
    { id: 'd1', name: 'Cloud Concepts', weightPercent: 30, summary: 'IaaS, PaaS, SaaS' },
    { id: 'd2', name: 'Architecture & Services', weightPercent: 70, summary: 'Compute, Networking, Governance' },
  ],
  modules: [
    {
      id: 'm1',
      order: 1,
      title: 'Cloud Models',
      description: 'Shared responsibility and cloud models',
      lessons: [
        {
          id: 'l1',
          title: 'Shared Responsibility',
          durationMin: 10,
          domainId: 'd1',
          summary: 'Understand security ownership.',
          keyConcepts: ['IaaS', 'PaaS', 'SaaS'],
          examTip: 'You always own data and identities.',
        },
        {
          id: 'l2',
          title: 'Regions & Zones',
          durationMin: 12,
          domainId: 'd2',
          summary: 'Resiliency boundaries.',
          keyConcepts: ['Availability Zones'],
          examTip: 'Zones protect against datacenter failure.',
        },
      ],
    },
  ],
  questions: sampleQuestions,
  flashcards: [
    { id: 'fc1', domainId: 'd1', front: 'CapEx vs OpEx', back: 'Upfront vs pay-as-you-go', reference: 'AZ-900' },
  ],
};

test('calculateScaledScore scales 0..1000 cleanly', () => {
  assert.equal(calculateScaledScore(0, 10), 0);
  assert.equal(calculateScaledScore(7, 10), 700);
  assert.equal(calculateScaledScore(10, 10), 1000);
  assert.equal(calculateScaledScore(0, 0), 0);
});

test('gradeExamAttempt computes score, pass status, and domain breakdown', () => {
  const graded = gradeExamAttempt({
    certId: 'AZ-900',
    mode: 'full',
    questions: sampleQuestions,
    answers: { q1: 1, q2: 0, q3: 0 }, // 2 out of 3 => 667 (fail)
    durationSec: 125,
    attemptId: 'test-attempt-1',
    nowIso: '2026-12-15T00:00:00.000Z',
  });

  assert.equal(graded.attempt.score, 667);
  assert.equal(graded.attempt.passed, false);
  assert.equal(graded.attempt.correctCount, 2);
  assert.equal(graded.attempt.totalCount, 3);
  assert.equal(graded.domainBreakdown.length, 2);
  const d1 = graded.domainBreakdown.find((d) => d.domainId === 'd1');
  const d2 = graded.domainBreakdown.find((d) => d.domainId === 'd2');
  assert.equal(d1?.percent, 100);
  assert.equal(d2?.percent, 50);
});

test('calculateTrackProgress and calculateOverallStats reflect completed lessons and passed exams', () => {
  const completed = new Set<string>([makeLessonProgressId('AZ-900', 'l1')]);
  const progressInProgress = calculateTrackProgress(sampleTrack, completed, [], {});
  assert.equal(progressInProgress.completedLessons, 1);
  assert.equal(progressInProgress.totalLessons, 2);
  assert.equal(progressInProgress.percentComplete, 50);
  assert.equal(progressInProgress.readinessLabel, 'In Progress');

  const passingAttempt = gradeExamAttempt({
    certId: 'AZ-900',
    mode: 'drill',
    questions: sampleQuestions,
    answers: { q1: 1, q2: 0, q3: 2 },
    durationSec: 60,
  }).attempt;

  const progressReady = calculateTrackProgress(sampleTrack, completed, [passingAttempt], {
    [makeLessonProgressId('AZ-900', 'fc1')]: 'mastered',
  });
  assert.equal(progressReady.readinessLabel, 'Exam Ready');
  assert.equal(progressReady.bestScore, 1000);
  assert.equal(progressReady.masteredFlashcards, 1);

  const overall = calculateOverallStats([sampleTrack], completed, [passingAttempt], {});
  assert.equal(overall.tracksReadyCount, 1);
  assert.equal(overall.averageExamScore, 1000);
});

test('filterTracks filters by category and search query', () => {
  assert.equal(filterTracks([sampleTrack], 'Fundamentals', '').length, 1);
  assert.equal(filterTracks([sampleTrack], 'AI & Agents', '').length, 0);
  assert.equal(filterTracks([sampleTrack], 'All', 'az-900').length, 1);
  assert.equal(filterTracks([sampleTrack], 'All', 'nonexistent').length, 0);
});

test('validateStudyNoteInput rejects empty title and oversized content', () => {
  assert.equal(validateStudyNoteInput('   ', 'Body').valid, false);
  assert.equal(validateStudyNoteInput('a'.repeat(141), 'Body').valid, false);
  assert.equal(validateStudyNoteInput('Valid', 'x'.repeat(10001)).valid, false);
  const ok = validateStudyNoteInput('  My Note  ', '  DiskANN notes  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.trimmedTitle, 'My Note');
  assert.equal(ok.trimmedContent, 'DiskANN notes');
});

test('formatDuration renders mm:ss', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(65), '01:05');
});

test('all 7 certification tracks align with official domain weights summing to 100% and full item mapping', () => {
  const expectedCodes = ['AZ-900', 'AI-901', 'DP-900', 'AI-200', 'AI-103', 'AI-300', 'DP-800'];
  assert.deepEqual(
    CERTIFICATIONS.map((t) => t.code).sort(),
    [...expectedCodes].sort()
  );

  for (const track of CERTIFICATIONS) {
    const weightSum = track.domains.reduce((sum, d) => sum + d.weightPercent, 0);
    assert.equal(weightSum, 100, `${track.code} domain weights must sum to 100`);

    const domainIds = new Set(track.domains.map((d) => d.id));
    const lessons = track.modules.flatMap((m) => m.lessons);

    for (const lesson of lessons) {
      assert.equal(domainIds.has(lesson.domainId), true, `${track.code} lesson ${lesson.id} has unknown domainId`);
    }
    for (const q of track.questions) {
      assert.equal(domainIds.has(q.domainId), true, `${track.code} question ${q.id} has unknown domainId`);
    }
    for (const fc of track.flashcards) {
      assert.equal(domainIds.has(fc.domainId), true, `${track.code} flashcard ${fc.id} has unknown domainId`);
    }

    for (const d of track.domains) {
      assert.equal(
        lessons.some((l) => l.domainId === d.id),
        true,
        `${track.code} domain ${d.id} needs at least one lesson`
      );
      assert.equal(
        track.questions.some((q) => q.domainId === d.id),
        true,
        `${track.code} domain ${d.id} needs at least one question`
      );
      assert.equal(
        track.flashcards.some((fc) => fc.domainId === d.id),
        true,
        `${track.code} domain ${d.id} needs at least one flashcard`
      );
    }
  }
});
