export type CertCode =
  | 'AZ-900'
  | 'AI-901'
  | 'DP-900'
  | 'AI-200'
  | 'AI-103'
  | 'AI-300'
  | 'DP-800';

export type CertCategory = 'Fundamentals' | 'AI & Agents' | 'Data & MLOps';

export type CertLevel = 'Fundamental' | 'Associate';

export type WorkspaceTab = 'curriculum' | 'exam' | 'flashcards' | 'notes';

export type FlashcardStatus = 'new' | 'review' | 'mastered';

export interface ExamDomain {
  id: string;
  name: string;
  weightPercent: number;
  summary: string;
}

export interface LabSnippet {
  title: string;
  language: 'bash' | 'python' | 'sql' | 'yaml' | 'json';
  code: string;
}

export interface Lesson {
  id: string;
  title: string;
  durationMin: number;
  domainId: string;
  summary: string;
  keyConcepts: string[];
  examTip: string;
  lab?: LabSnippet;
}

export interface Module {
  id: string;
  order: number;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface PracticeQuestion {
  id: string;
  domainId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Standard' | 'Scenario';
}

export interface Flashcard {
  id: string;
  domainId: string;
  front: string;
  back: string;
  reference: string;
}

export interface CertificationTrack {
  code: CertCode;
  title: string;
  officialCredential: string;
  category: CertCategory;
  level: CertLevel;
  passingScore: number;
  examDurationMin: number;
  totalQuestionsExam: number;
  imagePath: string;
  shortDescription: string;
  domains: ExamDomain[];
  modules: Module[];
  questions: PracticeQuestion[];
  flashcards: Flashcard[];
}

export interface ExamAttemptRecord {
  id: string;
  certId: CertCode;
  mode: 'full' | 'drill';
  score: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  durationSec: number;
  createdAtIso: string;
  domainScores?: Record<string, { correct: number; total: number }>;
}

export interface StudyNoteRecord {
  id: string;
  certId: CertCode;
  title: string;
  content: string;
  updatedAtIso: string;
  createdAtIso: string;
}

export interface TrackProgressSummary {
  completedLessons: number;
  totalLessons: number;
  percentComplete: number;
  bestScore: number | null;
  attemptsCount: number;
  masteredFlashcards: number;
  totalFlashcards: number;
  readinessLabel: 'Not Started' | 'In Progress' | 'Exam Ready';
}

export interface OverallStatsSummary {
  totalCompletedLessons: number;
  totalLessons: number;
  overallCompletionPct: number;
  tracksReadyCount: number;
  averageExamScore: number | null;
  totalExamsTaken: number;
  masteredCardsCount: number;
  totalCardsCount: number;
}
