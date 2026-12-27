import { Minus, Plus } from 'lucide-react';

interface ValueStepperProps {
  id?: string;
  label: string;
  value: number;
  displayValue: string;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
  tone?: 'default' | 'emerald' | 'navy' | 'rust';
  showSlider?: boolean;
  compact?: boolean;
}

export function ValueStepper({
  id,
  label,
  value,
  displayValue,
  min,
  max,
  step,
  onChange,
  tone = 'default',
  showSlider = false,
  compact = false,
}: ValueStepperProps) {
  const clamp = (n: number) => {
    const rounded = Math.round(n * 100) / 100;
    return Math.max(min, Math.min(max, rounded));
  };

  const valueColor =
    tone === 'emerald'
      ? 'text-emerald-bank'
      : tone === 'navy'
        ? 'text-navy-bank'
        : tone === 'rust'
          ? 'text-rust'
          : 'text-ink';

  return (
    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs text-ink-muted truncate">
          {label}
        </label>
        <div className="inline-flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onChange(clamp(value - step))}
            disabled={value <= min}
            aria-label={`Decrease ${label}`}
            className="w-6 h-6 rounded-md border border-line bg-canvas hover:bg-white hover:border-ink/40 disabled:opacity-30 disabled:cursor-not-allowed inline-flex items-center justify-center text-ink transition-colors cursor-pointer"
          >
            <Minus className="w-3 h-3" strokeWidth={2.2} />
          </button>
          <span
            className={`font-mono tabular-nums text-xs font-semibold min-w-[66px] text-center ${valueColor}`}
          >
            {displayValue}
          </span>
          <button
            type="button"
            onClick={() => onChange(clamp(value + step))}
            disabled={value >= max}
            aria-label={`Increase ${label}`}
            className="w-6 h-6 rounded-md border border-line bg-canvas hover:bg-white hover:border-ink/40 disabled:opacity-30 disabled:cursor-not-allowed inline-flex items-center justify-center text-ink transition-colors cursor-pointer"
          >
            <Plus className="w-3 h-3" strokeWidth={2.2} />
          </button>
        </div>
      </div>
      {showSlider && (
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`bank-slider ${tone === 'rust' ? 'risk-slider' : ''}`}
        />
      )}
    </div>
  );
}
