import { X } from 'lucide-react';
import { SlideMeta } from '../data/model';

interface PresenterNotesProps {
  open: boolean;
  slide: SlideMeta;
  onClose: () => void;
}

export function PresenterNotes({ open, slide, onClose }: PresenterNotesProps) {
  if (!open) return null;

  return (
    <aside
      className="fixed right-4 bottom-16 z-40 w-[min(420px,calc(100vw-2rem))] bg-white border border-line rounded-xl shadow-lg p-5"
      aria-label="Speaker notes"
    >
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-line-soft">
        <div>
          <p className="text-xs font-mono tabular-nums text-ink-soft">
            Slide {String(slide.id).padStart(2, '0')} · {slide.speaker} · ~{slide.durationSec}s
          </p>
          <h3 className="font-display text-base font-semibold text-ink mt-0.5">{slide.title}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-canvas cursor-pointer"
          aria-label="Close speaker notes"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-muted list-disc pl-4">
        {slide.notes.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      <p className="mt-4 pt-3 border-t border-line-soft text-xs text-emerald-bank">
        <span className="font-semibold">Judge tip:</span> {slide.judgeHint}
      </p>
    </aside>
  );
}
