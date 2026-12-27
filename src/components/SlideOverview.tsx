import { X } from 'lucide-react';
import { SLIDES, SPEAKER_META, SpeakerName } from '../data/model';

const SPEAKERS: SpeakerName[] = ['Ayan', 'Soumya', 'Nayonika'];

interface SlideOverviewProps {
  open: boolean;
  currentSlide: number;
  onClose: () => void;
  onSelect: (slideId: number) => void;
}

export function SlideOverview({ open, currentSlide, onClose, onSelect }: SlideOverviewProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/35 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Slide index"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[86vh] overflow-y-auto bg-canvas border border-line rounded-xl p-6 md:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-line">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">Slide Index</h2>
            <p className="text-sm text-ink-muted mt-1">
              Group 1 · Ninth Olympiad · {SLIDES.length} slides across {SPEAKERS.length} presenters
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-white transition-colors cursor-pointer"
            aria-label="Close slide index"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          {SPEAKERS.map((speaker) => {
            const meta = SPEAKER_META[speaker];
            const groupSlides = SLIDES.filter((s) => s.speaker === speaker);
            return (
              <div key={speaker}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-ink">
                    {speaker}{' '}
                    <span className="font-normal text-ink-muted">· {meta.role}</span>
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-ink-soft">{meta.range}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {groupSlides.map((slide) => {
                    const isActive = slide.id === currentSlide;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => {
                          onSelect(slide.id);
                          onClose();
                        }}
                        className={`text-left p-4 rounded-lg border transition-all cursor-pointer ${
                          isActive
                            ? 'border-emerald-bank bg-emerald-soft/70'
                            : 'border-line bg-white hover:border-ink/40'
                        }`}
                      >
                        <p className="font-mono tabular-nums text-xs text-ink-soft">
                          {String(slide.id).padStart(2, '0')} / {SLIDES.length}
                        </p>
                        <p className="mt-1.5 font-display text-base font-medium text-ink leading-snug">
                          {slide.title}
                        </p>
                        <p className="mt-1 text-xs text-ink-muted line-clamp-2">{slide.subtitle}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
