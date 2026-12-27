import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  BankModelState,
  buildScenarios,
  formatRupees,
  getProfitBridge,
} from '../data/model';
import { ProfitWaterfallChart, ScenarioComparisonChart } from './SlideVisuals';
import { SpreadSimulator } from './SpreadSimulator';
import { ValueStepper } from './ValueStepper';
import { AnimatedRupees, MiniRingGauge, VaultRingsBackdrop } from './MotionWidgets';

interface DeckBProps {
  slideId: number;
  model: BankModelState;
  onUpdate: (patch: Partial<BankModelState>) => void;
  onResetAll: () => void;
  onGoToSlide: (id: number) => void;
}

function SlideHeading({ speaker, title }: { speaker: string; title: string }) {
  return (
    <header className="mb-4 shrink-0">
      <p className="text-xs tracking-[0.12em] uppercase text-ink-soft">{speaker}</p>
      <h2 className="mt-1 font-display text-3xl md:text-4xl font-semibold tracking-tight text-ink leading-[1.08] [text-wrap:balance]">
        {title}
      </h2>
    </header>
  );
}

export function SlidesDeckB({
  slideId,
  model,
  onUpdate,
  onResetAll,
  onGoToSlide,
}: DeckBProps) {
  const [selectedLedgerId, setSelectedLedgerId] = useState<string>('base');

  /* Slide 6: Deposit · Loan · Spread Ledger — Soumya */
  if (slideId === 6) {
    const scenarios = buildScenarios(model);
    const maxAbsNet = Math.max(...scenarios.map((s) => Math.abs(s.netResult)), 1);
    const activeSc = scenarios.find((s) => s.id === selectedLedgerId) ?? scenarios[0];
    const targetSlideMap: Record<string, number> = {
      base: 5,
      unlent: 8,
      default: 8,
      combined: 7,
    };

    return (
      <section className="slide-enter h-full w-full max-w-5xl mx-auto px-6 py-4 flex flex-col justify-center">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <SlideHeading speaker="Soumya" title="Deposit · Loan · Spread" />
          <div className="mb-4">
            <ValueStepper
              compact
              id="s6-pool"
              label="Deposit Pool"
              value={model.deposits}
              displayValue={formatRupees(model.deposits)}
              min={500_000}
              max={5_000_000}
              step={100_000}
              onChange={(deposits) => onUpdate({ deposits })}
            />
          </div>
        </div>

        <div className="bg-white border border-line rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[620px]">
              <thead>
                <tr className="bg-navy-deep text-white text-xs tracking-wide">
                  <th className="py-3.5 px-5 font-medium">Scenario</th>
                  <th className="py-3.5 px-4 font-medium text-right">Deposit</th>
                  <th className="py-3.5 px-4 font-medium text-right">Loan</th>
                  <th className="py-3.5 px-4 font-medium text-right">Spread</th>
                  <th className="py-3.5 px-5 font-medium text-right">Net Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft text-sm">
                {scenarios.map((sc) => {
                  const isLoss = sc.netResult < 0;
                  const isSel = sc.id === activeSc.id;
                  const barPct = Math.min(100, (Math.abs(sc.netResult) / maxAbsNet) * 100);
                  return (
                    <tr
                      key={sc.id}
                      onClick={() => setSelectedLedgerId(sc.id)}
                      className={`cursor-pointer transition-colors ${
                        isSel ? 'bg-emerald-soft/45' : 'hover:bg-canvas/50'
                      }`}
                    >
                      <td className="py-3.5 px-5 font-medium text-ink">{sc.shortLabel}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-ink-muted">
                        <AnimatedRupees value={sc.depositAmount} />
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-ink">
                        <AnimatedRupees value={sc.lentAmount - sc.defaultedPrincipal} />
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-navy-bank">
                        <AnimatedRupees value={sc.grossSpread} />
                      </td>
                      <td className="py-3.5 px-5 text-right w-48">
                        <div className="flex flex-col items-end gap-1">
                          <span
                            className={`font-mono tabular-nums font-semibold ${
                              isLoss ? 'text-rust' : 'text-emerald-bank'
                            }`}
                          >
                            <AnimatedRupees value={sc.netResult} />
                          </span>
                          <div className="w-28 h-1.5 rounded-full bg-canvas overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                isLoss ? 'bg-rust' : 'bg-emerald-bank'
                              }`}
                              style={{ width: `${barPct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 bg-canvas/70 border-t border-line-soft flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-mono tabular-nums text-ink-muted">
              {activeSc.shortLabel}: {formatRupees(activeSc.interestReceived)} earned −{' '}
              {formatRupees(activeSc.interestPaid)} paid
              {activeSc.netPrincipalLoss > 0
                ? ` − ${formatRupees(activeSc.netPrincipalLoss)} loss`
                : ''}
            </span>
            <button
              type="button"
              onClick={() => onGoToSlide(targetSlideMap[activeSc.id] ?? 7)}
              className="inline-flex items-center gap-1 font-medium text-emerald-bank hover:underline underline-offset-4 cursor-pointer"
            >
              Open scenario
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  /* Slide 7: Flagship Live Simulator — Soumya (extra slide) */
  if (slideId === 7) {
    return (
      <section className="slide-enter h-full w-full max-w-6xl mx-auto px-6 py-3 flex flex-col justify-center">
        <SlideHeading speaker="Soumya" title="Live Spread Simulator" />
        <SpreadSimulator model={model} onUpdate={onUpdate} onResetAll={onResetAll} />
      </section>
    );
  }

  /* Slide 8: Scenario Comparison Chart with live inline - / + controls — Nayonika */
  if (slideId === 8) {
    return (
      <section className="slide-enter h-full w-full max-w-5xl mx-auto px-6 py-4 flex flex-col justify-center gap-3">
        <SlideHeading speaker="Nayonika" title="All Scenarios Compared" />
        <ScenarioComparisonChart model={model} />
        <div className="bg-white border border-line rounded-xl px-5 py-3 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <ValueStepper
            compact
            id="s8-unlent"
            label="Stress 1 · Unlent Cash"
            value={model.stress1UnlentPct}
            displayValue={`${model.stress1UnlentPct}%`}
            min={0}
            max={40}
            step={5}
            tone="navy"
            onChange={(stress1UnlentPct) => onUpdate({ stress1UnlentPct })}
          />
          <ValueStepper
            compact
            id="s8-default"
            label="Stress 2 · Default Size"
            value={model.stress2DefaultPct}
            displayValue={`${model.stress2DefaultPct}%`}
            min={0}
            max={25}
            step={1}
            tone="rust"
            onChange={(stress2DefaultPct) => onUpdate({ stress2DefaultPct })}
          />
        </div>
      </section>
    );
  }

  /* Slide 9: Profit Waterfall + Live Retention Ring Gauge — Nayonika */
  if (slideId === 9) {
    const bridge = getProfitBridge(model);

    return (
      <section className="slide-enter h-full w-full max-w-6xl mx-auto px-6 py-3 flex flex-col justify-center">
        <SlideHeading speaker="Nayonika" title="Spread ≠ Final Profit" />
        <ProfitWaterfallChart
          model={model}
          onUpdateCosts={(costs) => onUpdate({ costs })}
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-line">
          <div className="flex items-center gap-6 text-sm font-mono tabular-nums">
            <span className="text-navy-bank">
              Spread <AnimatedRupees value={bridge.grossSpread} />
            </span>
            <span className="text-rust">
              Costs −<AnimatedRupees value={bridge.totalDeductions} />
            </span>
            <span
              className={`font-semibold ${
                bridge.netProfit < 0 ? 'text-rust' : 'text-emerald-bank'
              }`}
            >
              Net <AnimatedRupees value={bridge.netProfit} />
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-ink-muted">Spread kept</span>
            <MiniRingGauge
              pct={Math.max(0, bridge.retentionPct)}
              maxPct={100}
              color={bridge.netProfit < 0 ? '#a94425' : '#0f5c4a'}
              size={58}
              label={`${Math.round(bridge.retentionPct)}%`}
            />
          </div>
        </div>
      </section>
    );
  }

  /* Slide 10: Serene Outro — Nayonika */
  return (
    <section className="slide-enter relative h-full flex flex-col items-center justify-center text-center px-6 py-6 overflow-hidden">
      <VaultRingsBackdrop />

      <h2 className="relative z-10 font-display text-5xl sm:text-6xl md:text-[5rem] font-semibold tracking-tight text-ink leading-[1.02]">
        Thank You.
      </h2>

      <div className="relative z-10 mt-8 h-px w-20 bg-line" aria-hidden="true" />

      <p className="relative z-10 mt-7 text-sm text-ink-muted tracking-wide">
        Group 1 <span aria-hidden="true">·</span> Ninth Olympiad
      </p>
      <p className="relative z-10 mt-2 text-sm text-ink font-medium">
        Ayan <span aria-hidden="true">·</span> Soumya <span aria-hidden="true">·</span> Nayonika
      </p>

      <button
        type="button"
        onClick={() => onGoToSlide(1)}
        className="relative z-10 mt-10 inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer whitespace-nowrap"
      >
        <RotateCcw className="w-4 h-4" />
        Back to Start
      </button>
    </section>
  );
}
