import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import type {
  CertCode,
  ExamAttemptRecord,
  FlashcardStatus,
  StudyNoteRecord,
} from '../types/lms';
import {
  MAX_NOTE_CONTENT_LENGTH,
  MAX_NOTE_TITLE_LENGTH,
  makeFlashcardStateId,
  makeLessonProgressId,
  sanitizeId,
} from '../utils/lmsLogic';
import { db, handleFirestoreError, OperationType } from './firebase';

const LOCAL_STORAGE_KEY = 'azure_neural_academy_state_v1';

export interface LocalLmsState {
  targetCertId: CertCode;
  completedLessonKeys: string[];
  examAttempts: ExamAttemptRecord[];
  studyNotes: StudyNoteRecord[];
  flashcardStates: Record<string, FlashcardStatus>;
}

const DEFAULT_SEED_STATE: LocalLmsState = {
  targetCertId: 'AI-103',
  completedLessonKeys: [],
  examAttempts: [],
  studyNotes: [
    {
      id: 'seed-note-ai103',
      certId: 'AI-103',
      title: 'Foundry Agent + MCP Checklist',
      content:
        '1. Use AIProjectClient for unified project endpoints.\n2. Attach McpTool with approval mode for mutating actions.\n3. Gate releases with ToolCallAccuracyEvaluator and GroundednessEvaluator.',
      createdAtIso: '2026-12-15T00:00:00.000Z',
      updatedAtIso: '2026-12-15T00:00:00.000Z',
    },
    {
      id: 'seed-note-dp800',
      certId: 'DP-800',
      title: 'DiskANN & VECTOR_DISTANCE Reminders',
      content:
        'Cosine distance sorts ascending (0 = identical). Create DiskANN vector index once table grows beyond ~50k rows and query via VECTOR_SEARCH().',
      createdAtIso: '2026-12-15T00:00:00.000Z',
      updatedAtIso: '2026-12-15T00:00:00.000Z',
    },
  ],
  flashcardStates: {},
};

export function loadLocalLmsState(): LocalLmsState {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_SEED_STATE;
    const parsed = JSON.parse(raw) as Partial<LocalLmsState>;
    return {
      targetCertId: parsed.targetCertId ?? 'AI-103',
      completedLessonKeys: Array.isArray(parsed.completedLessonKeys) ? parsed.completedLessonKeys : [],
      examAttempts: Array.isArray(parsed.examAttempts) ? parsed.examAttempts : [],
      studyNotes: Array.isArray(parsed.studyNotes) ? parsed.studyNotes : DEFAULT_SEED_STATE.studyNotes,
      flashcardStates:
        parsed.flashcardStates && typeof parsed.flashcardStates === 'object'
          ? parsed.flashcardStates
          : {},
    };
  } catch {
    return DEFAULT_SEED_STATE;
  }
}

export function saveLocalLmsState(state: LocalLmsState): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in restricted browsers
  }
}

export async function ensureCloudUserProfile(user: User, targetCertId: CertCode): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    const displayName = (user.displayName || user.email || 'Azure Learner').slice(0, 120);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        targetCertId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        targetCertId,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function loadCloudLmsState(
  user: User,
  fallbackTargetCert: CertCode
): Promise<LocalLmsState> {
  await ensureCloudUserProfile(user, fallbackTargetCert);

  const uid = user.uid;
  const completedLessonKeys: string[] = [];
  const examAttempts: ExamAttemptRecord[] = [];
  const studyNotes: StudyNoteRecord[] = [];
  const flashcardStates: Record<string, FlashcardStatus> = {};

  const progressPath = `users/${uid}/lessonProgress`;
  try {
    const q = query(collection(db, progressPath), limit(200));
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.completed === true && typeof data.certId === 'string' && typeof data.lessonId === 'string') {
        completedLessonKeys.push(makeLessonProgressId(data.certId as CertCode, data.lessonId));
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, progressPath);
  }

  const attemptsPath = `users/${uid}/examAttempts`;
  try {
    const q = query(collection(db, attemptsPath), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const createdAtIso =
        d.createdAt && typeof d.createdAt.toDate === 'function'
          ? d.createdAt.toDate().toISOString()
          : new Date().toISOString();
      examAttempts.push({
        id: docSnap.id,
        certId: d.certId as CertCode,
        mode: d.mode === 'drill' ? 'drill' : 'full',
        score: Number(d.score ?? 0),
        correctCount: Number(d.correctCount ?? 0),
        totalCount: Number(d.totalCount ?? 1),
        passed: Boolean(d.passed),
        durationSec: Number(d.durationSec ?? 0),
        createdAtIso,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, attemptsPath);
  }

  const notesPath = `users/${uid}/studyNotes`;
  try {
    const q = query(collection(db, notesPath), orderBy('updatedAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const createdAtIso =
        d.createdAt && typeof d.createdAt.toDate === 'function'
          ? d.createdAt.toDate().toISOString()
          : new Date().toISOString();
      const updatedAtIso =
        d.updatedAt && typeof d.updatedAt.toDate === 'function'
          ? d.updatedAt.toDate().toISOString()
          : createdAtIso;
      studyNotes.push({
        id: docSnap.id,
        certId: d.certId as CertCode,
        title: String(d.title ?? ''),
        content: String(d.content ?? ''),
        createdAtIso,
        updatedAtIso,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, notesPath);
  }

  const cardsPath = `users/${uid}/flashcardStates`;
  try {
    const q = query(collection(db, cardsPath), limit(200));
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (typeof d.certId === 'string' && typeof d.cardId === 'string') {
        const key = makeFlashcardStateId(d.certId as CertCode, d.cardId);
        if (d.status === 'new' || d.status === 'review' || d.status === 'mastered') {
          flashcardStates[key] = d.status;
        }
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, cardsPath);
  }

  return {
    targetCertId: fallbackTargetCert,
    completedLessonKeys,
    examAttempts,
    studyNotes,
    flashcardStates,
  };
}

export async function syncLessonProgressCloud(
  user: User,
  certId: CertCode,
  lessonId: string,
  completed: boolean
): Promise<void> {
  const progressId = makeLessonProgressId(certId, lessonId);
  const path = `users/${user.uid}/lessonProgress/${progressId}`;
  const docRef = doc(db, 'users', user.uid, 'lessonProgress', progressId);
  try {
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, {
        ownerId: user.uid,
        certId,
        lessonId: sanitizeId(lessonId).slice(0, 64),
        completed,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        completed,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveExamAttemptCloud(
  user: User,
  attempt: ExamAttemptRecord
): Promise<void> {
  const attemptId = sanitizeId(attempt.id);
  const path = `users/${user.uid}/examAttempts/${attemptId}`;
  const docRef = doc(db, 'users', user.uid, 'examAttempts', attemptId);
  try {
    await setDoc(docRef, {
      ownerId: user.uid,
      certId: attempt.certId,
      mode: attempt.mode,
      score: attempt.score,
      correctCount: attempt.correctCount,
      totalCount: attempt.totalCount,
      passed: attempt.score >= 700,
      durationSec: attempt.durationSec,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveStudyNoteCloud(
  user: User,
  note: StudyNoteRecord,
  isNew: boolean
): Promise<void> {
  const noteId = sanitizeId(note.id);
  const path = `users/${user.uid}/studyNotes/${noteId}`;
  const docRef = doc(db, 'users', user.uid, 'studyNotes', noteId);
  const safeTitle = note.title.trim().slice(0, MAX_NOTE_TITLE_LENGTH);
  const safeContent = note.content.trim().slice(0, MAX_NOTE_CONTENT_LENGTH);
  try {
    if (isNew) {
      await setDoc(docRef, {
        ownerId: user.uid,
        certId: note.certId,
        title: safeTitle,
        content: safeContent,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        title: safeTitle,
        content: safeContent,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteStudyNoteCloud(user: User, noteId: string): Promise<void> {
  const safeId = sanitizeId(noteId);
  const path = `users/${user.uid}/studyNotes/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'studyNotes', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncFlashcardStateCloud(
  user: User,
  certId: CertCode,
  cardId: string,
  status: FlashcardStatus
): Promise<void> {
  const stateId = makeFlashcardStateId(certId, cardId);
  const path = `users/${user.uid}/flashcardStates/${stateId}`;
  const docRef = doc(db, 'users', user.uid, 'flashcardStates', stateId);
  try {
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, {
        ownerId: user.uid,
        certId,
        cardId: sanitizeId(cardId).slice(0, 64),
        status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
