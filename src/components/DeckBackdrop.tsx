import { SpeakerName } from '../data/model';

interface DeckBackdropProps {
  speaker: SpeakerName;
  isBookend: boolean;
}

/**
 * Pure vector + CSS architectural background (zero raster images).
 * Layered with warm tonal light washes, a subtle masked ledger grid,
 * meridian longitude arcs, and delicate corner registration ticks that
 * shift softly with each speaker's section.
 */
export function DeckBackdrop({ speaker, isBookend }: DeckBackdropProps) {
  const accentMap: Record<SpeakerName, { primary: string; secondary: string; arc: string }> = {
    Ayan: {
      primary: 'rgba(15, 92, 74, 0.13)',
      secondary: 'rgba(31, 60, 92, 0.10)',
      arc: '#0f5c4a',
    },
    Soumya: {
      primary: 'rgba(11, 65, 53, 0.14)',
      secondary: 'rgba(182, 138, 66, 0.10)',
      arc: '#0b4135',
    },
    Nayonika: {
      primary: 'rgba(169, 68, 37, 0.11)',
      secondary: 'rgba(31, 60, 92, 0.12)',
      arc: '#1f3c5c',
    },
  };

  const palette = isBookend
    ? {
        primary: 'rgba(15, 92, 74, 0.14)',
        secondary: 'rgba(31, 60, 92, 0.11)',
        arc: '#0f5c4a',
      }
    : accentMap[speaker];

  return (
    <div
      className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Layer 1: Warm archival base gradient */}
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{
          background: isBookend
            ? 'linear-gradient(135deg, #f3f0e8 0%, #eae6dc 52%, #e3dfd4 100%)'
            : 'linear-gradient(145deg, #f6f3ed 0%, #eeebe3 50%, #e7e3da 100%)',
        }}
      />

      {/* Layer 2: Soft directional ambient washes keyed to active speaker */}
      <div
        className="absolute -top-[22%] -right-[14%] w-[64vw] h-[64vw] max-w-[920px] max-h-[920px] rounded-full transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${palette.primary} 0%, rgba(15, 92, 74, 0) 68%)`,
        }}
      />
      <div
        className="absolute -bottom-[28%] -left-[16%] w-[62vw] h-[62vw] max-w-[880px] max-h-[880px] rounded-full transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${palette.secondary} 0%, rgba(31, 60, 92, 0) 68%)`,
        }}
      />
      <div
        className="absolute top-[18%] left-1/2 -translate-x-1/2 w-[56vw] h-[44vh] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255, 253, 248, 0.72) 0%, rgba(255, 253, 248, 0) 70%)',
        }}
      />

      {/* Layer 3: Precision architectural ledger grid with soft edge fade */}
      <div className="absolute inset-0 ledger-grid" />

      {/* Layer 4: Subtle diagonal banknote guilloché hatch */}
      <div className="absolute inset-0 guilloche-sheen" />

      {/* Layer 5: Sweeping Meridian geometric arcs & drafting crosshairs */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="meridianLine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.arc} stopOpacity="0.22" />
            <stop offset="50%" stopColor="#b68a42" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#1f3c5c" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="meridianLineSoft" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1f3c5c" stopOpacity="0.16" />
            <stop offset="100%" stopColor={palette.arc} stopOpacity="0.04" />
          </linearGradient>
        </defs>

        {/* Right sweeping meridian orbital arcs */}
        <g className="transition-opacity duration-700" opacity={isBookend ? 0.85 : 0.65}>
          <circle
            cx="1380"
            cy="120"
            r="340"
            fill="none"
            stroke="url(#meridianLine)"
            strokeWidth="1"
          />
          <circle
            cx="1380"
            cy="120"
            r="460"
            fill="none"
            stroke="url(#meridianLine)"
            strokeWidth="0.9"
            strokeDasharray="6 10"
          />
          <circle
            cx="1380"
            cy="120"
            r="590"
            fill="none"
            stroke={palette.arc}
            strokeOpacity="0.09"
            strokeWidth="0.8"
          />
        </g>

        {/* Left lower counter-arcs */}
        <g className="transition-opacity duration-700" opacity={isBookend ? 0.8 : 0.6}>
          <circle
            cx="60"
            cy="820"
            r="280"
            fill="none"
            stroke="url(#meridianLineSoft)"
            strokeWidth="1"
          />
          <circle
            cx="60"
            cy="820"
            r="410"
            fill="none"
            stroke="url(#meridianLineSoft)"
            strokeWidth="0.85"
            strokeDasharray="3 9"
          />
        </g>

        {/* Subtle full-width horizon & vertical balance lines */}
        <line
          x1="48"
          y1="82"
          x2="1392"
          y2="82"
          stroke="#b8b0a1"
          strokeOpacity="0.32"
          strokeWidth="0.75"
        />
        <line
          x1="48"
          y1="818"
          x2="1392"
          y2="818"
          stroke="#b8b0a1"
          strokeOpacity="0.32"
          strokeWidth="0.75"
        />

        {/* Refined corner drafting registration marks */}
        <g stroke={palette.arc} strokeOpacity="0.32" strokeWidth="1.2" fill="none">
          {/* Top-left */}
          <path d="M40 100 L40 82 L58 82" />
          {/* Top-right */}
          <path d="M1400 100 L1400 82 L1382 82" />
          {/* Bottom-left */}
          <path d="M40 800 L40 818 L58 818" />
          {/* Bottom-right */}
          <path d="M1400 800 L1400 818 L1382 818" />
        </g>

        {/* Delicate floating gold/emerald micro-compass dots */}
        <g fill={palette.arc} fillOpacity="0.28">
          <circle cx="1040" cy="120" r="2.2" />
          <circle cx="1156" cy="518" r="2" />
          <circle cx="340" cy="820" r="2.2" />
          <circle cx="242" cy="462" r="1.8" />
        </g>

        {/* Extra fine side-rule tick marks for tactile banknote feel */}
        {!isBookend && (
          <g stroke="#8e8677" strokeOpacity="0.26" strokeWidth="0.9">
            {[220, 320, 420, 520, 620, 720].map((y) => (
              <g key={y}>
                <line x1="22" y1={y} x2="32" y2={y} />
                <line x1="1408" y1={y} x2="1418" y2={y} />
              </g>
            ))}
          </g>
        )}
      </svg>

      {/* Layer 6: Ultra-subtle warm outer vignette framing the slide stage */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 88% 82% at 50% 50%, rgba(0,0,0,0) 60%, rgba(26, 33, 41, 0.055) 100%)',
        }}
      />

      {/* Layer 7: Persistent institutional logos on every slide (blended cleanly into paper) */}
      <div className="absolute top-[56px] left-5 md:left-6 flex items-center pointer-events-none select-none">
        <img
          src="/assets/aistudio/images_61c2153f.jpg"
          alt="Narayana Schools logo"
          className={`h-9 md:h-10 w-auto object-contain mix-blend-multiply transition-opacity duration-500 ${
            isBookend ? 'opacity-95' : 'opacity-88'
          }`}
        />
      </div>

      <div className="absolute top-[56px] right-5 md:right-6 flex items-center pointer-events-none select-none">
        <div className="h-9 md:h-10 w-[82px] md:w-[92px] overflow-hidden flex items-center justify-center">
          <img
            src="/assets/aistudio/images_580bd432.png"
            alt="Super Saarthi logo"
            className={`w-full h-auto max-w-none mix-blend-multiply transition-opacity duration-500 ${
              isBookend ? 'opacity-95' : 'opacity-88'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
