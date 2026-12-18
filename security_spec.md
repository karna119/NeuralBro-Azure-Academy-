# Security Specification: Azure Certification LMS

## 1. Data Invariants
1. All learner state (`/users/{userId}`, `lessonProgress`, `examAttempts`, `studyNotes`, `flashcardStates`) is strictly private to the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. `ownerId` / `uid` in incoming payloads must always equal `request.auth.uid` and cannot be modified on update.
3. Document IDs must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
4. `certId` must strictly belong to the 7 supported Azure certification codes: `AZ-900`, `AI-901`, `DP-900`, `AI-200`, `AI-103`, `AI-300`, `DP-800`.
5. Timestamps (`createdAt`, `updatedAt`) must match `request.time`; `createdAt` is immutable after creation.
6. `examAttempts` are immutable once created (`update: false`).
7. Shadow/ghost fields are blocked on both `create` (`hasAll` + `hasOnly`) and `update` (`affectedKeys().hasOnly(...)`).

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read**: `GET /users/user1` with `auth = null`.
2. **Cross-user read**: `GET /users/user2/studyNotes/n1` signed in as `user1`.
3. **Unverified email write**: `CREATE /users/user1` with `email_verified = false`.
4. **Shadow field on create**: `CREATE /users/user1` including `{ ..., isAdmin: true }`.
5. **Identity spoofing**: `CREATE /users/user1/studyNotes/n1` with `ownerId: "user2"`.
6. **Invalid certId injection**: `CREATE /users/user1/lessonProgress/p1` with `certId: "FAKE-999"`.
7. **Oversized note content**: `CREATE /users/user1/studyNotes/n1` with `content` > 10,000 chars.
8. **Invalid document ID poisoning**: `CREATE /users/user1/studyNotes/bad$id!` (non-alphanumeric).
9. **Client timestamp forgery**: `CREATE /users/user1/examAttempts/a1` with `createdAt` != `request.time`.
10. **Exam attempt tampering**: `UPDATE /users/user1/examAttempts/a1` changing `score` from 500 to 950.
11. **Immutable ownerId change**: `UPDATE /users/user1/studyNotes/n1` changing `ownerId`.
12. **Out-of-bounds score**: `CREATE /users/user1/examAttempts/a1` with `score: 1500` or negative `durationSec`.
