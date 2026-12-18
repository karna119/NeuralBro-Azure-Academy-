import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Eye, RotateCw } from 'lucide-react';
import type { CertCode, CertificationTrack, FlashcardStatus } from '../types/lms';
import { makeFlashcardStateId } from '../utils/lmsLogic';

interface FlashcardsDeckProps {
  track: CertificationTrack;
  flashcardStates: Record<string, FlashcardStatus>;
  onUpdateCardStatus: (certId: CertCode, cardId: string, status: FlashcardStatus) => void;
}

export function FlashcardsDeck({
  track,
  flashcardStates,
  onUpdateCardStatus,
}: FlashcardsDeckProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'review'>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
    setFilterMode('all');
  }, [track.code]);

  const cards =
    filterMode === 'review'
      ? track.flashcards.filter((c) => {
          const st = flashcardStates[makeFlashcardStateId(track.code, c.id)] ?? 'new';
          return st !== 'mastered';
        })
      : track.flashcards;

  const safeIndex = cards.length > 0 ? Math.min(cardIndex, cards.length - 1) : 0;
  const currentCard = cards[safeIndex];
  const currentStatus: FlashcardStatus = currentCard
    ? flashcardStates[makeFlashcardStateId(track.code, currentCard.id)] ?? 'new'
    : 'new';

  const masteredCount = track.flashcards.filter(
    (c) => flashcardStates[makeFlashcardStateId(track.code, c.id)] === 'mastered'
  ).length;

  const handleRate = (status: FlashcardStatus) => {
    if (!currentCard) return;
    onUpdateCardStatus(track.code, currentCard.id, status);
    setFlipped(false);
    if (safeIndex < cards.length - 1) {
      setCardIndex(safeIndex + 1);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Active Recall Deck · {track.code}
          </h2>
          <p className="text-xs text-slate-400 tabular-nums">
            {masteredCount} of {track.flashcards.length} cards mastered
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter flashcards"
          className="flex items-center gap-1 rounded-lg border border-white/8 bg-[#101520] p-1 self-start"
        >
          <button
            type="button"
            onClick={() => {
              setFilterMode('all');
              setCardIndex(0);
              setFlipped(false);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filterMode === 'all'
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            All ({track.flashcards.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setFilterMode('review');
              setCardIndex(0);
              setFlipped(false);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filterMode === 'review'
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Needs Review ({track.flashcards.length - masteredCount})
          </button>
        </div>
      </div>

      {!currentCard ? (
        <div className="rounded-xl border border-white/8 bg-[#101520] p-10 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" aria-hidden="true" />
          <p className="text-base font-semibold text-white">
            All {track.code} flashcards are marked Mastered.
          </p>
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className="rounded-lg border border-white/12 px-4 py-2 text-xs font-semibold text-sky-400 hover:bg-white/5"
          >
            Review Full Deck
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-[#101520] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono tabular-nums">
              Card {safeIndex + 1} / {cards.length} · {currentCard.reference}
            </span>
            <span className="font-mono capitalize text-slate-300">
              Status: {currentStatus === 'mastered' ? 'Mastered' : currentStatus === 'review' ? 'Needs Review' : 'New'}
            </span>
          </div>

          <div className="min-h-[200px] flex flex-col justify-center rounded-xl border border-white/8 bg-[#0B1019] p-6 sm:p-8 text-center space-y-4">
            <p className="font-mono text-xs text-sky-400">
              {flipped ? 'Answer & Exam Context' : 'Concept Prompt'}
            </p>
            <p className="font-display text-lg sm:text-xl font-semibold leading-relaxed text-white">
              {flipped ? currentCard.back : currentCard.front}
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => {
                  setCardIndex((i) => Math.max(0, i - 1));
                  setFlipped(false);
                }}
                aria-label="Previous flashcard"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#162033] px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{flipped ? 'Show Prompt' : 'Reveal Answer'}</span>
              </button>
              <button
                type="button"
                disabled={safeIndex >= cards.length - 1}
                onClick={() => {
                  setCardIndex((i) => Math.min(cards.length - 1, i + 1));
                  setFlipped(false);
                }}
                aria-label="Next flashcard"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleRate('review')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/12 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Needs Review</span>
              </button>
              <button
                type="button"
                onClick={() => handleRate('mastered')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark Mastered</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
