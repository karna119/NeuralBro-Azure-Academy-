import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import type { CertCode, CertificationTrack, StudyNoteRecord } from '../types/lms';
import {
  MAX_NOTE_CONTENT_LENGTH,
  MAX_NOTE_TITLE_LENGTH,
  sanitizeId,
  validateStudyNoteInput,
} from '../utils/lmsLogic';

interface StudyNotesPanelProps {
  track: CertificationTrack;
  notes: StudyNoteRecord[];
  onSaveNote: (note: StudyNoteRecord, isNew: boolean) => void;
  onDeleteNote: (noteId: string) => void;
}

export function StudyNotesPanel({
  track,
  notes,
  onSaveNote,
  onDeleteNote,
}: StudyNotesPanelProps) {
  const trackNotes = notes.filter((n) => n.certId === track.code);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(
    trackNotes[0]?.id ?? null
  );
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    const first = notes.find((n) => n.certId === track.code) ?? null;
    setSelectedNoteId(first?.id ?? null);
    setTitle(first?.title ?? '');
    setContent(first?.content ?? '');
    setErrorMsg(null);
    setSavedNotice(null);
  }, [track.code]);

  const handleSelectNote = (note: StudyNoteRecord) => {
    setSelectedNoteId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setErrorMsg(null);
    setSavedNotice(null);
  };

  const handleCreateNew = () => {
    setSelectedNoteId(null);
    setTitle('');
    setContent('');
    setErrorMsg(null);
    setSavedNotice(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateStudyNoteInput(title, content);
    if (!validation.valid) {
      setErrorMsg(validation.error ?? 'Invalid study note.');
      setSavedNotice(null);
      return;
    }

    const nowIso = new Date().toISOString();
    const existing = trackNotes.find((n) => n.id === selectedNoteId);
    const isNew = !existing;
    const record: StudyNoteRecord = {
      id: existing ? existing.id : sanitizeId(`note_${track.code}_${Date.now()}`),
      certId: track.code,
      title: validation.trimmedTitle,
      content: validation.trimmedContent,
      createdAtIso: existing ? existing.createdAtIso : nowIso,
      updatedAtIso: nowIso,
    };

    onSaveNote(record, isNew);
    setSelectedNoteId(record.id);
    setTitle(record.title);
    setContent(record.content);
    setErrorMsg(null);
    setSavedNotice('Note saved.');
    window.setTimeout(() => setSavedNotice(null), 2000);
  };

  const handleDelete = (noteId: string) => {
    onDeleteNote(noteId);
    if (selectedNoteId === noteId) {
      const remaining = trackNotes.filter((n) => n.id !== noteId);
      const next = remaining[0] ?? null;
      setSelectedNoteId(next?.id ?? null);
      setTitle(next?.title ?? '');
      setContent(next?.content ?? '');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      <div className="rounded-xl border border-white/8 bg-[#101520] p-4 space-y-4 lg:col-span-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-white">
            {track.code} Notes ({trackNotes.length})
          </h2>
          <button
            type="button"
            onClick={handleCreateNew}
            className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Note</span>
          </button>
        </div>

        {trackNotes.length === 0 ? (
          <p className="rounded-lg border border-white/6 bg-[#0C1018] p-4 text-xs text-slate-400">
            No study notes saved for {track.code} yet. Create your first note on the right.
          </p>
        ) : (
          <ul className="space-y-2">
            {trackNotes.map((note) => {
              const active = note.id === selectedNoteId;
              return (
                <li
                  key={note.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 transition-colors ${
                    active
                      ? 'border-sky-500/40 bg-[#172133]'
                      : 'border-white/6 bg-[#0C1018] hover:border-white/15'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectNote(note)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-sm font-medium text-white">{note.title}</p>
                    <p className="truncate text-xs text-slate-400">
                      {note.content || 'Empty note'}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(note.id)}
                    aria-label={`Delete '${note.title}'`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-white/8 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-white/8 bg-[#101520] p-6 space-y-5 lg:col-span-8"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-white">
            {selectedNoteId ? 'Edit Study Note' : `New ${track.code} Study Note`}
          </h3>
          {savedNotice ? (
            <span role="status" className="font-mono text-xs text-emerald-400">
              {savedNotice}
            </span>
          ) : null}
        </div>

        {errorMsg ? (
          <div
            role="alert"
            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300"
          >
            {errorMsg}
          </div>
        ) : null}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="study-note-title" className="text-xs font-medium text-slate-300">
              Note Title
            </label>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {title.length}/{MAX_NOTE_TITLE_LENGTH}
            </span>
          </div>
          <input
            id="study-note-title"
            type="text"
            value={title}
            maxLength={MAX_NOTE_TITLE_LENGTH}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder={`e.g., ${track.code} key takeaways`}
            className="w-full rounded-lg border border-white/10 bg-[#090C12] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="study-note-content" className="text-xs font-medium text-slate-300">
              Notes & Commands
            </label>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {content.length}/{MAX_NOTE_CONTENT_LENGTH}
            </span>
          </div>
          <textarea
            id="study-note-content"
            rows={9}
            value={content}
            maxLength={MAX_NOTE_CONTENT_LENGTH}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Capture architectural patterns, CLI flags, T-SQL syntax, or exam reminders..."
            className="w-full rounded-lg border border-white/10 bg-[#090C12] p-3.5 font-mono text-xs sm:text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save Note</span>
          </button>
        </div>
      </form>
    </div>
  );
}
