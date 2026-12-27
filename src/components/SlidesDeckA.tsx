import { ArrowRight } from 'lucide-react';
import {
  BankModelState,
  LoanProduct,
  formatPct,
  formatRupees,
  getBaseMetrics,
} from '../data/model';
import { LoanMixChart, MoneyFlowDiagram } from './SlideVisuals';
import { ValueStepper } from './ValueStepper';
import { AnimatedRupees, VaultRingsBackdrop } from './MotionWidgets';

interface DeckAProps {
  slideId: number;
  model: BankModelState;
  onUpdate: (patch: Partial<BankModelState>) => void;
  onGoToSlide: (id: number) => void;
}

function SlideHeading({ speaker, title }: { speaker: string; title: string }) {
  return (
    <header className="mb-5 shrink-0">
      <p className="text-xs tracking-[0.12em] uppercase text-ink-soft">{speaker}</p>
      <h2 className="mt-1 font-display text-3xl md:text-4xl font-semibold tracking-tight text-ink leading-[1.08] [text-wrap:balance]">
        {title}
      </h2>
    </header>
  );
}

export function SlidesDeckA({
  slideId,
  model,
  onUpdate,
  onGoToSlide,
}: DeckAProps) {
  const base = getBaseMetrics(model);

  /* Slide 1: Serene intro — Ayan */
  if (slideId === 1) {
    return (
      <section className="slide-enter relative h-full flex flex-col items-center justify-center text-center px-6 py-6 overflow-hidden">
        <VaultRingsBackdrop />

        <p className="relative z-10 text-xs md:text-sm tracking-[0.18em] uppercase text-ink-soft">
          Group 1 <span aria-hidden="true">·</span> Ninth Olympiad
        </p>

        <h1 className="relative z-10 mt-6 font-display text-5xl sm:text-6xl md:text-[5rem] font-semibold tracking-tight text-ink leading-[1.02] max-w-4xl [text-wrap:balance]">
          How Does a Bank Earn?
        </h1>

        <p className="relative z-10 mt-5 text-lg md:text-xl font-light text-ink-muted max-w-lg">
          The Interest Spread Simulation
        </p>

        <div className="relative z-10 mt-10 h-px w-20 bg-line" aria-hidden="true" />

        <p className="relative z-10 mt-7 text-sm text-ink-muted tracking-wide">
          Ayan <span aria-hidden="true">·</span> Soumya <span aria-hidden="true">·</span> Nayonika
        </p>

        <button
          type="button"
          onClick={() => onGoToSlide(2)}
          className="relative z-10 mt-10 inline-flex items-center gap-2.5 px-7 py-3 rounded-lg bg-emerald-deep text-white text-sm font-medium hover:bg-emerald-bank transition-colors cursor-pointer whitespace-nowrap"
        >
          Begin Presentation
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    );
  }

  /* Slide 2: Two-tone interactive bank snapshot — Ayan */
  if (slideId === 2) {
    const planSteps = [
      { n: '01', label: 'Build a mini-bank', sub: 'Deposits, rates & loan tiers', color: 'text-navy-bank' },
      { n: '02', label: 'Calculate spread', sub: 'Interest earned minus paid', color: 'text-emerald-bank' },
      { n: '03', label: 'Stress-test risks', sub: 'Idle cash & loan defaults', color: 'text-rust' },
    ];

    return (
      <section className="slide-enter h-full w-full max-w-5xl mx-auto px-6 py-4 flex flex-col justify-center">
        <SlideHeading speaker="Ayan" title="Meridian Community Bank" />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
          <div className="md:col-span-6 bg-emerald-deep text-white rounded-2xl p-8 flex flex-col justify-between min-h-[290px] shadow-[0_20px_50px_-24px_rgba(11,65,53,0.45)]">
            <div className="flex items-center justify-between">
              <p className="text-xs tracking-[0.14em] uppercase text-white/60">Year 1 Snapshot</p>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdate({ deposits: Math.max(500_000, model.deposits - 100_000) })}
                  className="w-7 h-7 rounded-md bg-white/10 hover:bg-white/25 text-white font-mono cursor-pointer transition-colors"
                  aria-label="Decrease starting deposits"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate({ deposits: Math.min(5_000_000, model.deposits + 100_000) })}
                  className="w-7 h-7 rounded-md bg-white/10 hover:bg-white/25 text-white font-mono cursor-pointer transition-colors"
                  aria-label="Increase starting deposits"
                >
                  +
                </button>
              </div>
            </div>
            <div className="my-6">
              <p className="text-xs text-white/60">Starting Deposit Pool</p>
              <p className="mt-1 font-mono text-4xl md:text-5xl font-semibold">
                <AnimatedRupees value={model.deposits} />
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/15">
              <div>
                <p className="text-[11px] text-white/55">Deposits</p>
                <p className="font-mono text-lg font-medium">{model.depositRatePct.toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-[11px] text-white/55">Loans</p>
                <p className="font-mono text-lg font-medium text-[#74c69d]">
                  {base.weightedLoanRatePct.toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="text-[11px] text-white/55">Spread</p>
                <p className="font-mono text-lg font-semibold text-[#74c69d]">
                  <AnimatedRupees value={base.grossSpread} compact />
                </p>
              </div>
            </div>
          </div>

          <div className="md:col-span-6 flex flex-col justify-center divide-y divide-line">
            {planSteps.map((step) => (
              <div
                key={step.n}
                className="py-5 flex gap-5 items-baseline"
              >
                <span className={`font-display text-3xl font-semibold ${step.color} shrink-0`}>
                  {step.n}
                </span>
                <div>
                  <p className="font-display text-2xl md:text-3xl text-ink leading-tight">
                    {step.label}
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">{step.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  /* Slide 3: Kinetic Money Flow — Ayan */
  if (slideId === 3) {
    return (
      <section className="slide-enter h-full w-full max-w-5xl mx-auto px-6 py-4 flex flex-col justify-center">
        <SlideHeading speaker="Ayan" title="How Money Flows" />
        <MoneyFlowDiagram model={model} onUpdate={onUpdate} />
      </section>
    );
  }

  /* Slide 4: Loan Portfolio & Rate Steppers — Soumya */
  if (slideId === 4) {
    return (
      <section className="slide-enter h-full w-full max-w-5xl mx-auto px-6 py-4 flex flex-col justify-center">
        <SlideHeading speaker="Soumya" title="Interest Received on Loans" />
        <LoanMixChart
          model={model}
          onUpdateLoans={(loans: LoanProduct[]) => onUpdate({ loans })}
        />
      </section>
    );
  }

  /* Slide 5: Spread Scissors Dual-Bar + Dark Emerald Result Block — Soumya */
  const loanW = Math.min((base.weightedLoanRatePct / 13) * 100, 100);
  const depW = Math.min((model.depositRatePct / 13) * 100, 100);
  const isNeg = base.spreadRatePct < 0;

  return (
    <section className="slide-enter h-full w-full max-w-5xl mx-auto px-6 py-4 flex flex-col justify-center">
      <SlideHeading speaker="Soumya" title="Gross Interest Spread" />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        <div
          className={`md:col-span-5 rounded-2xl p-8 text-white flex flex-col justify-between transition-colors duration-300 ${
            isNeg ? 'bg-rust' : 'bg-emerald-deep'
          }`}
        >
          <p className="text-xs tracking-[0.14em] uppercase text-white/65">
            {isNeg ? 'Negative Spread' : 'Year 1 Gross Spread'}
          </p>
          <div>
            <p className="font-mono text-5xl font-semibold leading-none">
              <AnimatedRupees value={base.grossSpread} />
            </p>
            <p className="mt-2 font-mono text-lg text-white/80">
              {formatPct(base.spreadRatePct, 2)} margin
            </p>
          </div>
          <p className="text-xs font-mono text-white/65">
            {formatRupees(base.interestReceived)} − {formatRupees(base.interestPaid)}
          </p>
        </div>

        <div className="md:col-span-7 bg-white border border-line rounded-2xl p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-ink-muted">Loan Rate</span>
                <span className="font-mono font-semibold text-emerald-bank">
                  {base.weightedLoanRatePct.toFixed(1)}%
                </span>
              </div>
              <div className="h-6 bg-canvas rounded-md overflow-hidden">
                <div
                  className="h-full bg-emerald-bank transition-all duration-300"
                  style={{ width: `${loanW}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-ink-muted">Deposit Rate</span>
                <span className="font-mono font-semibold text-navy-bank">
                  {model.depositRatePct.toFixed(1)}%
                </span>
              </div>
              <div className="h-6 bg-canvas rounded-md overflow-hidden">
                <div
                  className="h-full bg-navy-bank transition-all duration-300"
                  style={{ width: `${depW}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-ink">Gap</span>
                <span className={`font-mono font-semibold ${isNeg ? 'text-rust' : 'text-emerald-bank'}`}>
                  {formatPct(base.spreadRatePct, 2)}
                </span>
              </div>
              <div className="h-6 bg-canvas rounded-md overflow-hidden relative">
                <div
                  className={`h-full transition-all duration-300 ${
                    isNeg
                      ? 'bg-rust-soft border border-rust'
                      : 'bg-emerald-soft border border-emerald-bank'
                  }`}
                  style={{
                    marginLeft: `${Math.min(depW, loanW)}%`,
                    width: `${Math.abs(loanW - depW)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-line-soft grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ValueStepper
              compact
              id="s5-dep"
              label="Deposit Rate"
              value={model.depositRatePct}
              displayValue={`${model.depositRatePct.toFixed(1)}%`}
              min={1}
              max={12}
              step={0.5}
              tone="navy"
              onChange={(depositRatePct) => onUpdate({ depositRatePct })}
            />
            <ValueStepper
              compact
              id="s5-loan"
              label="Loan Rate"
              value={base.weightedLoanRatePct}
              displayValue={`${base.weightedLoanRatePct.toFixed(1)}%`}
              min={4}
              max={15}
              step={0.5}
              tone="emerald"
              onChange={(target) => {
                const diff = target - base.weightedLoanRatePct;
                onUpdate({
                  loans: model.loans.map((l) => ({
                    ...l,
                    ratePct: Math.max(3, Math.min(18, Math.round((l.ratePct + diff) * 10) / 10)),
                  })),
                });
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
