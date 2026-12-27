import { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  NotebookText,
  RotateCcw,
} from 'lucide-react';
import {
  BankModelState,
  DEFAULT_BANK_MODEL,
  SLIDES,
  SPEAKER_META,
  SpeakerName,
  isModelModified,
} from './data/model';
import { SlidesDeckA } from './components/SlidesDeckA';
import { SlidesDeckB } from './components/SlidesDeckB';
import { SlideOverview } from './components/SlideOverview';
import { PresenterNotes } from './components/PresenterNotes';
import { DeckBackdrop } from './components/DeckBackdrop';

const TOTAL_SLIDES = SLIDES.length;
const SPEAKERS: SpeakerName[] = ['Ayan', 'Soumya', 'Nayonika'];

function getInitialSlide(): number {
  const hash = window.location.hash;
  const match = hash.match(/^#s(\d{1,2})$/);
  if (match) {
    const parsed = Number(match[1]);
    if (parsed >= 1 && parsed <= TOTAL_SLIDES) return parsed;
  }
  return 1;
}

function cloneDefaultModel(): BankModelState {
  return {
    ...DEFAULT_BANK_MODEL,
    loans: DEFAULT_BANK_MODEL.loans.map((l) => ({ ...l })),
    costs: { ...DEFAULT_BANK_MODEL.costs },
  };
}

export default function App() {
  const [slideId, setSlideId] = useState<number>(getInitialSlide);
  const [model, setModel] = useState<BankModelState>(cloneDefaultModel);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const currentMeta = SLIDES[slideId - 1];
  const progressPct = ((slideId - 1) / (TOTAL_SLIDES - 1)) * 100;
  const isBookend = slideId === 1 || slideId === TOTAL_SLIDES;
  const modified = isModelModified(model);

  const updateModel = useCallback((patch: Partial<BankModelState>) => {
    setModel((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetAll = useCallback(() => {
    setModel(cloneDefaultModel());
  }, []);

  const goToSlide = useCallback((next: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_SLIDES, next));
    setSlideId(clamped);
    window.history.replaceState(null, '', `#s${clamped}`);
  }, []);

  const nextSlide = useCallback(() => goToSlide(slideId + 1), [goToSlide, slideId]);
  const prevSlide = useCallback(() => goToSlide(slideId - 1), [goToSlide, slideId]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onHashChange = () => setSlideId(getInitialSlide());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (isTyping) return;

      if (e.key === 'Escape') {
        setOverviewOpen(false);
        setNotesOpen(false);
        return;
      }
      if (overviewOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(1);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(TOTAL_SLIDES);
      } else if (e.key === 'g' || e.key === 'G') {
        setOverviewOpen((v) => !v);
      } else if (e.key === 'n' || e.key === 'N') {
        setNotesOpen((v) => !v);
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToSlide, nextSlide, prevSlide, overviewOpen, toggleFullscreen]);

  return (
    <div className="relative h-dvh overflow-hidden flex flex-col bg-paper">
      <DeckBackdrop speaker={currentMeta.speaker} isBookend={isBookend} />

      {/* Clean 3-zone Top Bar: Slide Index (left) · Speakers (center) · Fullscreen (right) */}
      <header className="relative shrink-0 z-30 h-12 px-5 md:px-8 flex items-center justify-between gap-6 border-b border-line/70 bg-paper/65 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setOverviewOpen(true)}
          className="px-3.5 py-1 rounded-lg border border-line bg-white text-xs font-medium text-ink hover:border-ink/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Slide Index
        </button>

        <nav
          aria-label="Presentation sections"
          className="hidden md:flex items-center gap-7 text-sm"
        >
          {SPEAKERS.map((speaker) => {
            const active = currentMeta.speaker === speaker && !isBookend;
            return (
              <button
                key={speaker}
                type="button"
                onClick={() => goToSlide(SPEAKER_META[speaker].startSlide)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-ink font-medium after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-emerald-bank'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {speaker}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-line bg-white text-xs font-medium text-ink hover:border-ink/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title="Toggle fullscreen (F)"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Fullscreen</span>
            </>
          )}
        </button>
      </header>

      {/* Main Slide Canvas — strictly equal height, no scroll */}
      <main className="relative z-10 flex-1 min-h-0 overflow-hidden flex flex-col justify-center">
        <div key={slideId} className="w-full h-full flex flex-col justify-center">
          {slideId <= 5 ? (
            <SlidesDeckA
              slideId={slideId}
              model={model}
              onUpdate={updateModel}
              onGoToSlide={goToSlide}
            />
          ) : (
            <SlidesDeckB
              slideId={slideId}
              model={model}
              onUpdate={updateModel}
              onResetAll={resetAll}
              onGoToSlide={goToSlide}
            />
          )}
        </div>
      </main>

      {/* Minimal Bottom Presenter Rail */}
      <footer className="relative shrink-0 z-30 h-11 bg-paper/70 backdrop-blur-md border-t border-line/70">
        <div
          className="h-[2px] bg-emerald-bank transition-all duration-300"
          style={{ width: `${progressPct}%` }}
          aria-hidden="true"
        />
        <div className="h-[calc(100%-2px)] px-4 md:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-ink-muted whitespace-nowrap">
            <span className="font-mono tabular-nums font-medium text-ink">
              {String(slideId).padStart(2, '0')} / {TOTAL_SLIDES}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline">{currentMeta.speaker}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              disabled={slideId === 1}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium text-ink hover:bg-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            <button
              type="button"
              onClick={nextSlide}
              disabled={slideId === TOTAL_SLIDES}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium text-ink hover:bg-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              aria-label="Next slide"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {modified && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-rust hover:bg-rust-soft transition-colors cursor-pointer whitespace-nowrap"
                title="Reset all sliders back to Base Case"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden sm:inline">Reset values</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setNotesOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                notesOpen
                  ? 'bg-emerald-soft text-emerald-bank font-medium'
                  : 'text-ink-muted hover:text-ink hover:bg-white'
              }`}
              title="Toggle speaker notes (N)"
              aria-pressed={notesOpen}
            >
              <NotebookText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Notes</span>
            </button>
          </div>
        </div>
      </footer>

      <SlideOverview
        open={overviewOpen}
        currentSlide={slideId}
        onClose={() => setOverviewOpen(false)}
        onSelect={goToSlide}
      />
      <PresenterNotes
        open={notesOpen}
        slide={currentMeta}
        onClose={() => setNotesOpen(false)}
      />
    </div>
  );
}
