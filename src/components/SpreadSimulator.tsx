import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  BankModelState,
  DEFAULT_BANK_MODEL,
  LoanProduct,
  formatPct,
  formatRupees,
  getBaseMetrics,
  runLiveSimulation,
} from '../data/model';
import { ValueStepper } from './ValueStepper';
import { AnimatedRupees, SpreadGaugeArc } from './MotionWidgets';

const PRESETS: {
  id: string;
  label: string;
  apply: () => Partial<BankModelState>;
}[] = [
  {
    id: 'base',
    label: 'Base Case',
    apply: () => ({
      depositRatePct: 4.0,
      simUnlentPct: 0,
      simIdleYieldPct: 0,
      simDefaultPct: 0,
      simRecoveryPct: 0,
      loans: DEFAULT_BANK_MODEL.loans.map((l) => ({ ...l })),
    }),
  },
  {
    id: 'hike',
    label: 'Rate Hike',
    apply: () => ({
      depositRatePct: 6.0,
      simUnlentPct: 10,
      simIdleYieldPct: 4.0,
      simDefaultPct: 0,
      simRecoveryPct: 0,
    }),
  },
  {
    id: 'unlent',
    label: '20% Unlent',
    apply: () => ({ simUnlentPct: 20, simIdleYieldPct: 0, simDefaultPct: 0, simRecoveryPct: 0 }),
  },
  {
    id: 'default',
    label: '10% Default',
    apply: () => ({ simUnlentPct: 0, simIdleYieldPct: 0, simDefaultPct: 10, simRecoveryPct: 0 }),
  },
  {
    id: 'realistic',
    label: 'With Collateral',
    apply: () => ({ simUnlentPct: 20, simIdleYieldPct: 3.5, simDefaultPct: 10, simRecoveryPct: 50 }),
  },
];

export function SpreadSimulator({
  model,
  onUpdate,
  onResetAll,
}: {
  model: BankModelState;
  onUpdate: (patch: Partial<BankModelState>) => void;
  onResetAll: () => void;
}) {
  const [activePreset, setActivePreset] = useState<string>('base');
  const [showRealCosts, setShowRealCosts] = useState<boolean>(false);

  const base = useMemo(() => getBaseMetrics(model), [model]);
  const res = useMemo(() => runLiveSimulation(model, showRealCosts), [model, showRealCosts]);

  const setWeightedLoanRate = (targetRate: number) => {
    setActivePreset('custom');
    const diff = targetRate - base.weightedLoanRatePct;
    const nextLoans: LoanProduct[] = model.loans.map((l) => ({
      ...l,
      ratePct: Math.max(3, Math.min(18, Math.round((l.ratePct + diff) * 10) / 10)),
    }));
    onUpdate({ loans: nextLoans });
  };

  const applyPreset = (id: string, fn: () => Partial<BankModelState>) => {
    setActivePreset(id);
    onUpdate(fn());
  };

  const heroValue = showRealCosts ? res.estimatedNetProfit : res.netAfterDefault;
  const lentPct = Math.max(0, 100 - model.simUnlentPct);
  const defaultShare = res.deposits > 0 ? (res.defaultedPrincipal / res.deposits) * 100 : 0;
  const earningShare = Math.max(0, lentPct - defaultShare);

  return (
    <div className="space-y-3">
      {/* Event Shock Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-white border border-line rounded-lg">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id, preset.apply)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activePreset === preset.id
                  ? 'bg-emerald-deep text-white'
                  : 'text-ink-muted hover:text-ink hover:bg-canvas'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <label className="inline-flex items-center gap-1.5 text-xs text-ink-muted cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={showRealCosts}
              onChange={(e) => setShowRealCosts(e.target.checked)}
              className="accent-emerald-bank w-3.5 h-3.5 cursor-pointer"
            />
            Real costs
          </label>
          <button
            type="button"
            onClick={() => {
              setActivePreset('base');
              onResetAll();
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Dramatic Dark Emerald Hero Gauge Stage */}
        <div className="lg:col-span-7 bg-emerald-deep text-white rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-white/60">
                {showRealCosts ? 'Year 1 Net Profit' : 'Year 1 Net Result'}
              </p>
              <p className="mt-1 font-mono text-4xl md:text-5xl font-semibold tracking-tight leading-none">
                <AnimatedRupees
                  value={heroValue}
                  className={heroValue < 0 ? 'text-[#f29d84]' : 'text-white'}
                />
              </p>
              <p className="mt-2 text-xs font-mono tabular-nums text-white/65">
                Spread {formatRupees(res.grossSpread)} · {formatPct(res.grossSpreadPct, 2)} margin
              </p>
            </div>

            <SpreadGaugeArc
              value={heroValue}
              maxAbs={model.deposits * 0.1}
              label={res.statusLabel}
              tone={res.statusTone}
            />
          </div>

          {/* Live Pool Allocation Bar */}
          <div className="pt-3 border-t border-white/12">
            <div className="h-5 w-full rounded-md overflow-hidden flex bg-white/10">
              {earningShare > 0 && (
                <div
                  style={{ width: `${earningShare}%` }}
                  className="h-full bg-[#52b788] transition-all duration-300"
                />
              )}
              {model.simUnlentPct > 0 && (
                <div
                  style={{ width: `${model.simUnlentPct}%` }}
                  className="h-full bg-white/40 transition-all duration-300"
                />
              )}
              {defaultShare > 0 && (
                <div
                  style={{ width: `${defaultShare}%` }}
                  className="h-full bg-[#e07a5f] transition-all duration-300"
                />
              )}
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] font-mono tabular-nums text-white/75">
              <span>Lent {formatRupees(res.performingLoans, true)}</span>
              <span>Idle {formatRupees(res.idleCash, true)}</span>
              <span>Default {formatRupees(res.defaultedPrincipal, true)}</span>
            </div>
          </div>

          {/* Clean 3-column live telemetry */}
          <div className="grid grid-cols-3 gap-4 pt-3 border-t border-white/12">
            <div>
              <p className="text-[11px] text-white/55">Earned</p>
              <p className="font-mono text-lg font-medium text-[#74c69d]">
                <AnimatedRupees value={res.actualInterestReceived} />
              </p>
            </div>
            <div>
              <p className="text-[11px] text-white/55">Paid</p>
              <p className="font-mono text-lg font-medium text-white">
                <AnimatedRupees value={res.interestPaid} />
              </p>
            </div>
            <div>
              <p className="text-[11px] text-white/55">Write-Off</p>
              <p className="font-mono text-lg font-medium text-[#f29d84]">
                {res.netPrincipalLoss > 0 ? (
                  <>
                    −<AnimatedRupees value={res.netPrincipalLoss} />
                  </>
                ) : (
                  '₹0'
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Crisp − / + Stepper Deck */}
        <div className="lg:col-span-5 bg-white border border-line rounded-2xl p-5 flex flex-col justify-between gap-2.5">
          <p className="text-xs font-semibold text-ink pb-2 border-b border-line-soft">
            Live Controls
          </p>

          <div className="space-y-2.5 flex-1 flex flex-col justify-center">
            <ValueStepper
              compact
              id="sim-deposits"
              label="Deposit Pool"
              value={model.deposits}
              displayValue={formatRupees(model.deposits)}
              min={500_000}
              max={5_000_000}
              step={100_000}
              onChange={(deposits) => {
                setActivePreset('custom');
                onUpdate({ deposits });
              }}
            />
            <ValueStepper
              compact
              id="sim-dep-rate"
              label="Deposit Rate"
              value={model.depositRatePct}
              displayValue={`${model.depositRatePct.toFixed(1)}%`}
              min={1}
              max={8}
              step={0.5}
              tone="navy"
              onChange={(depositRatePct) => {
                setActivePreset('custom');
                onUpdate({ depositRatePct });
              }}
            />
            <ValueStepper
              compact
              id="sim-loan-rate"
              label="Avg. Loan Rate"
              value={base.weightedLoanRatePct}
              displayValue={`${base.weightedLoanRatePct.toFixed(1)}%`}
              min={4}
              max={15}
              step={0.5}
              tone="emerald"
              onChange={setWeightedLoanRate}
            />

            <div className="pt-2 border-t border-line-soft space-y-2.5">
              <ValueStepper
                compact
                id="sim-unlent"
                label="Unlent Cash"
                value={model.simUnlentPct}
                displayValue={`${model.simUnlentPct}%`}
                min={0}
                max={40}
                step={5}
                tone="rust"
                onChange={(simUnlentPct) => {
                  setActivePreset('custom');
                  onUpdate({ simUnlentPct });
                }}
              />
              <ValueStepper
                compact
                id="sim-yield"
                label="Reserve Yield"
                value={model.simIdleYieldPct}
                displayValue={`${model.simIdleYieldPct.toFixed(1)}%`}
                min={0}
                max={6}
                step={0.5}
                tone="emerald"
                onChange={(simIdleYieldPct) => {
                  setActivePreset('custom');
                  onUpdate({ simIdleYieldPct });
                }}
              />
              <ValueStepper
                compact
                id="sim-default"
                label="Default Rate"
                value={model.simDefaultPct}
                displayValue={`${model.simDefaultPct}%`}
                min={0}
                max={25}
                step={1}
                tone="rust"
                onChange={(simDefaultPct) => {
                  setActivePreset('custom');
                  onUpdate({ simDefaultPct });
                }}
              />
              <ValueStepper
                compact
                id="sim-recovery"
                label="Recovery Rate"
                value={model.simRecoveryPct}
                displayValue={`${model.simRecoveryPct}%`}
                min={0}
                max={80}
                step={5}
                tone="emerald"
                onChange={(simRecoveryPct) => {
                  setActivePreset('custom');
                  onUpdate({ simRecoveryPct });
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
