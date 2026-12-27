import { useEffect, useRef, useState } from 'react';
import { formatRupees } from '../data/model';

/**
 * Smoothly interpolates Rupee currency values on change so stepping - / + feels alive.
 */
export function AnimatedRupees({
  value,
  compact = false,
  prefix = '',
  className = '',
}: {
  value: number;
  compact?: boolean;
  prefix?: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const start = currentRef.current;
    const end = value;
    if (start === end) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      currentRef.current = end;
      setDisplay(end);
      return;
    }

    const duration = 320;
    const t0 = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - t0) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = start + (end - start) * eased;
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        currentRef.current = end;
        setDisplay(end);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  const showPlus = prefix === '+' && display > 0;
  return (
    <span className={`tabular-nums ${className}`}>
      {showPlus ? '+' : ''}
      {formatRupees(display, compact)}
    </span>
  );
}

/**
 * Ultra-subtle architectural concentric ledger rings for Slide 1 & Slide 16.
 */
export function VaultRingsBackdrop() {
  const ticks = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg
      viewBox="0 0 800 800"
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 m-auto w-[min(82vw,700px)] h-[min(82vh,700px)] opacity-75"
    >
      <g className="origin-center ring-drift">
        <circle cx="400" cy="400" r="195" fill="none" stroke="#c8c0b2" strokeWidth="0.9" />
        <circle
          cx="400"
          cy="400"
          r="258"
          fill="none"
          stroke="#0f5c4a"
          strokeOpacity="0.24"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
        <circle cx="400" cy="400" r="318" fill="none" stroke="#c8c0b2" strokeWidth="0.85" />
        <circle
          cx="400"
          cy="400"
          r="376"
          fill="none"
          stroke="#1f3c5c"
          strokeOpacity="0.20"
          strokeWidth="1"
          strokeDasharray="2 12"
        />
        {ticks.map((deg) => (
          <line
            key={deg}
            x1="400"
            y1="82"
            x2="400"
            y2={deg % 90 === 0 ? '100' : '90'}
            stroke={deg % 90 === 0 ? '#0f5c4a' : '#b8b0a1'}
            strokeOpacity={deg % 90 === 0 ? '0.38' : '0.4'}
            strokeWidth={deg % 90 === 0 ? '1.3' : '0.9'}
            transform={`rotate(${deg} 400 400)`}
          />
        ))}
      </g>
    </svg>
  );
}

/**
 * Semi-circular live Net Result gauge arc sweeping smoothly from Loss (rust) to Surplus (emerald).
 */
export function SpreadGaugeArc({
  value,
  maxAbs,
  label,
  tone,
}: {
  value: number;
  maxAbs: number;
  label: string;
  tone: 'positive' | 'warning' | 'risk';
}) {
  const safeMax = Math.max(maxAbs, 50_000);
  const clamped = Math.max(-safeMax, Math.min(safeMax, value));
  // Map [-safeMax, +safeMax] -> angle [-90, +90] degrees
  const ratio = (clamped + safeMax) / (2 * safeMax);
  const needleAngle = -90 + ratio * 180;

  const r = 68;
  const cx = 90;
  const cy = 84;
  const halfCirc = Math.PI * r;
  const activeColor =
    tone === 'risk' ? '#e07a5f' : tone === 'warning' ? '#e9c46a' : '#52b788';

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 100" className="w-44 h-24 overflow-visible" aria-hidden="true">
        {/* Track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        {/* Active arc from bottom center outward? Simple full progress arc */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={activeColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={halfCirc}
          strokeDashoffset={halfCirc * (1 - ratio)}
          style={{ transition: 'stroke-dashoffset 360ms cubic-bezier(0.16, 1, 0.3, 1), stroke 240ms ease' }}
        />
        {/* Zero tick */}
        <line x1={cx} y1={cy - r - 8} x2={cx} y2={cy - r + 7} stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
        {/* Rotating Needle */}
        <g
          style={{
            transform: `rotate(${needleAngle}deg)`,
            transformOrigin: `${cx}px ${cy}px`,
            transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <line x1={cx} y1={cy} x2={cx} y2={cy - r + 14} stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="5" fill="#ffffff" />
        </g>
        <text x={cx - r} y={cy + 14} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.55)" fontFamily="IBM Plex Mono, monospace">
          Loss
        </text>
        <text x={cx} y={cy - r - 12} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.65)" fontFamily="IBM Plex Mono, monospace">
          ₹0
        </text>
        <text x={cx + r} y={cy + 14} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.55)" fontFamily="IBM Plex Mono, monospace">
          Gain
        </text>
      </svg>
      <p className="text-[11px] font-medium tracking-wide uppercase mt-1" style={{ color: activeColor }}>
        {label}
      </p>
    </div>
  );
}

/**
 * Crisp circular ring indicator for single percentage visuals (Slide 5, Slide 13).
 */
export function MiniRingGauge({
  pct,
  maxPct = 100,
  color = '#1f3c5c',
  size = 112,
  label,
  sublabel,
}: {
  pct: number;
  maxPct?: number;
  color?: string;
  size?: number;
  label: string;
  sublabel?: string;
}) {
  const clamped = Math.max(0, Math.min(maxPct, pct));
  const r = 44;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / maxPct);

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
        <circle cx="55" cy="55" r={r} fill="none" stroke="#e6e1d7" strokeWidth="9" />
        <circle
          cx="55"
          cy="55"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 360ms cubic-bezier(0.16, 1, 0.3, 1), stroke 240ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono tabular-nums text-lg font-semibold text-ink leading-none">
          {label}
        </span>
        {sublabel && <span className="text-[10px] text-ink-soft mt-1">{sublabel}</span>}
      </div>
    </div>
  );
}
