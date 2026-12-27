import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Building2,
  GraduationCap,
  Home,
  Minus,
  Plus,
  RotateCcw,
  Store,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  BankModelState,
  DEFAULT_BANK_MODEL,
  LOAN_MIX_PRESETS,
  LoanProduct,
  buildScenarios,
  formatPct,
  formatRupees,
  getBaseMetrics,
  getProfitBridge,
} from '../data/model';
import { ValueStepper } from './ValueStepper';

type FlowNodeId = 'depositors' | 'bank' | 'borrowers';

export function MoneyFlowDiagram({
  model,
  onUpdate,
}: {
  model: BankModelState;
  onUpdate: (patch: Partial<BankModelState>) => void;
}) {
  const [active, setActive] = useState<FlowNodeId>('bank');
  const base = getBaseMetrics(model);

  const shortNote: Record<FlowNodeId, string> = {
    depositors: `Savers place ${formatRupees(model.deposits)} and earn ${formatRupees(base.interestPaid)}/yr.`,
    bank: `Bank keeps the ${formatPct(base.spreadRatePct)} spread (${formatRupees(base.grossSpread)}/yr).`,
    borrowers: `Borrowers use ${formatRupees(model.deposits)} and pay ${formatRupees(base.interestReceived)}/yr.`,
  };

  return (
    <div className="bg-white border border-line rounded-xl p-6 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-4">
        <button
          type="button"
          onClick={() => setActive('depositors')}
          className={`text-left rounded-lg border p-5 transition-colors cursor-pointer ${
            active === 'depositors'
              ? 'border-navy-bank bg-navy-soft/70'
              : 'border-line bg-canvas/50 hover:border-navy-bank/50'
          }`}
        >
          <Users className="w-5 h-5 text-navy-bank" strokeWidth={1.7} />
          <h3 className="mt-4 font-display text-xl font-semibold text-ink">Depositors</h3>
          <p className="mt-3 font-mono tabular-nums text-lg font-medium text-ink">
            {formatRupees(model.deposits)}
          </p>
          <p className="text-xs font-mono tabular-nums text-navy-bank mt-1">
            Earns {model.depositRatePct.toFixed(1)}%
          </p>
        </button>

        <div className="hidden md:flex flex-col items-center justify-center w-20 shrink-0 gap-2.5">
          <svg viewBox="0 0 80 14" className="w-full h-3.5" aria-hidden="true">
            <line
              x1="2"
              y1="7"
              x2="72"
              y2="7"
              stroke="#1f3c5c"
              strokeWidth="2"
              strokeDasharray="6 6"
              className="flow-animated"
            />
            <path d="M68 2 L76 7 L68 12" fill="none" stroke="#1f3c5c" strokeWidth="2" />
          </svg>
          <ArrowLeftRight className="w-3.5 h-3.5 text-ink-soft" aria-hidden="true" />
          <svg viewBox="0 0 80 14" className="w-full h-3.5" aria-hidden="true">
            <line
              x1="78"
              y1="7"
              x2="8"
              y2="7"
              stroke="#a94425"
              strokeWidth="2"
              strokeDasharray="6 6"
              className="flow-animated"
            />
            <path d="M12 2 L4 7 L12 12" fill="none" stroke="#a94425" strokeWidth="2" />
          </svg>
        </div>

        <button
          type="button"
          onClick={() => setActive('bank')}
          className={`text-left rounded-lg border p-5 transition-colors cursor-pointer ${
            active === 'bank'
              ? 'border-emerald-bank bg-emerald-soft/75'
              : 'border-line bg-canvas/50 hover:border-emerald-bank/50'
          }`}
        >
          <Building2 className="w-5 h-5 text-emerald-bank" strokeWidth={1.7} />
          <h3 className="mt-4 font-display text-xl font-semibold text-ink">Meridian Bank</h3>
          <p
            className={`mt-3 font-mono tabular-nums text-lg font-semibold ${
              base.grossSpread < 0 ? 'text-rust' : 'text-emerald-bank'
            }`}
          >
            {formatRupees(base.grossSpread)}
          </p>
          <p className="text-xs font-mono tabular-nums text-ink-muted mt-1">
            {formatPct(base.spreadRatePct)} spread
          </p>
        </button>

        <div className="hidden md:flex flex-col items-center justify-center w-20 shrink-0 gap-2.5">
          <svg viewBox="0 0 80 14" className="w-full h-3.5" aria-hidden="true">
            <line
              x1="2"
              y1="7"
              x2="72"
              y2="7"
              stroke="#1f3c5c"
              strokeWidth="2"
              strokeDasharray="6 6"
              className="flow-animated"
            />
            <path d="M68 2 L76 7 L68 12" fill="none" stroke="#1f3c5c" strokeWidth="2" />
          </svg>
          <ArrowLeftRight className="w-3.5 h-3.5 text-ink-soft" aria-hidden="true" />
          <svg viewBox="0 0 80 14" className="w-full h-3.5" aria-hidden="true">
            <line
              x1="78"
              y1="7"
              x2="8"
              y2="7"
              stroke="#0f5c4a"
              strokeWidth="2"
              strokeDasharray="6 6"
              className="flow-animated"
            />
            <path d="M12 2 L4 7 L12 12" fill="none" stroke="#0f5c4a" strokeWidth="2" />
          </svg>
        </div>

        <button
          type="button"
          onClick={() => setActive('borrowers')}
          className={`text-left rounded-lg border p-5 transition-colors cursor-pointer ${
            active === 'borrowers'
              ? 'border-emerald-bank bg-emerald-soft/60'
              : 'border-line bg-canvas/50 hover:border-emerald-bank/50'
          }`}
        >
          <div className="flex items-center gap-1.5 text-ink">
            <Home className="w-4 h-4" strokeWidth={1.7} />
            <Store className="w-4 h-4" strokeWidth={1.7} />
            <GraduationCap className="w-4 h-4" strokeWidth={1.7} />
          </div>
          <h3 className="mt-4 font-display text-xl font-semibold text-ink">Borrowers</h3>
          <p className="mt-3 font-mono tabular-nums text-lg font-medium text-ink">
            {formatRupees(model.deposits)}
          </p>
          <p className="text-xs font-mono tabular-nums text-emerald-bank mt-1">
            Pays {base.weightedLoanRatePct.toFixed(1)}%
          </p>
        </button>
      </div>

      <p className="text-center text-sm text-ink-muted pt-3 border-t border-line-soft">
        {shortNote[active]}
      </p>

      <div className="pt-3 border-t border-line-soft grid grid-cols-1 sm:grid-cols-2 gap-6">
        <ValueStepper
          id="flow-dep-pool"
          label="Deposit Pool"
          value={model.deposits}
          displayValue={formatRupees(model.deposits)}
          min={500_000}
          max={5_000_000}
          step={100_000}
          onChange={(deposits) => onUpdate({ deposits })}
        />
        <ValueStepper
          id="flow-dep-rate"
          label="Deposit Rate"
          value={model.depositRatePct}
          displayValue={`${model.depositRatePct.toFixed(1)}%`}
          min={1}
          max={8}
          step={0.5}
          tone="navy"
          onChange={(depositRatePct) => onUpdate({ depositRatePct })}
        />
      </div>
    </div>
  );
}

export function LoanMixChart({
  model,
  onUpdateLoans,
}: {
  model: BankModelState;
  onUpdateLoans: (loans: LoanProduct[]) => void;
}) {
  const base = getBaseMetrics(model);

  const applyMixPreset = (shares: Record<'home' | 'business' | 'education', number>) => {
    onUpdateLoans(model.loans.map((l) => ({ ...l, sharePct: shares[l.id] })));
  };

  const adjustRate = (id: LoanProduct['id'], delta: number) => {
    onUpdateLoans(
      model.loans.map((l) =>
        l.id === id
          ? { ...l, ratePct: Math.max(4, Math.min(16, Math.round((l.ratePct + delta) * 10) / 10)) }
          : l,
      ),
    );
  };

  const activePresetId = LOAN_MIX_PRESETS.find((p) =>
    model.loans.every((l) => l.sharePct === p.shares[l.id]),
  )?.id;

  return (
    <div className="bg-white border border-line rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-canvas border border-line-soft rounded-lg">
          {LOAN_MIX_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyMixPreset(preset.shares)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activePresetId === preset.id
                  ? 'bg-emerald-bank text-white'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <p className="text-xs font-mono tabular-nums text-ink-muted">
          Weighted avg:{' '}
          <span className="text-emerald-bank font-semibold">
            {base.weightedLoanRatePct.toFixed(2)}%
          </span>
        </p>
      </div>

      {/* Stacked bar */}
      <div className="flex h-9 w-full rounded-md overflow-hidden border border-line-soft">
        {model.loans.map((loan) => (
          <div
            key={loan.id}
            style={{ width: `${loan.sharePct}%`, backgroundColor: loan.color }}
            className="h-full text-white text-xs font-mono tabular-nums flex items-center justify-center px-2 transition-all duration-200"
          >
            <span className="whitespace-nowrap truncate">
              {loan.sharePct}% · {loan.ratePct.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>

      {/* Clean table with crisp - / + rate steppers */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[540px]">
          <thead>
            <tr className="border-b border-line text-xs text-ink-muted">
              <th className="py-2 pr-4 font-medium">Loan Type</th>
              <th className="py-2 px-3 font-medium text-right">Amount</th>
              <th className="py-2 px-4 font-medium text-center">Interest Rate</th>
              <th className="py-2 pl-3 font-medium text-right">Interest Earned</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft text-sm">
            {model.loans.map((loan) => {
              const principal = (model.deposits * loan.sharePct) / 100;
              const earned = (principal * loan.ratePct) / 100;
              return (
                <tr key={loan.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: loan.color }}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-ink">{loan.name}</span>
                      <span className="text-xs font-mono text-ink-soft">{loan.sharePct}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                    {formatRupees(principal)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustRate(loan.id, -0.5)}
                        disabled={loan.ratePct <= 4}
                        aria-label={`Decrease ${loan.name} rate`}
                        className="w-6 h-6 rounded-md border border-line bg-canvas hover:bg-white disabled:opacity-30 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono tabular-nums text-xs font-semibold text-ink w-12 text-center">
                        {loan.ratePct.toFixed(1)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustRate(loan.id, 0.5)}
                        disabled={loan.ratePct >= 16}
                        aria-label={`Increase ${loan.name} rate`}
                        className="w-6 h-6 rounded-md border border-line bg-canvas hover:bg-white disabled:opacity-30 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 pl-3 text-right font-mono tabular-nums font-semibold text-emerald-bank">
                    {formatRupees(earned)}
                  </td>
                </tr>
              );
            })}
            <tr className="border-t border-line font-semibold">
              <td className="py-3 pr-4 text-ink">Total</td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                {formatRupees(model.deposits)}
              </td>
              <td className="py-3 px-4 text-center font-mono tabular-nums text-xs text-ink-muted">
                {base.weightedLoanRatePct.toFixed(2)}% avg
              </td>
              <td className="py-3 pl-3 text-right font-mono tabular-nums text-emerald-bank">
                {formatRupees(base.interestReceived)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ScenarioComparisonChart({ model }: { model: BankModelState }) {
  const scenarios = buildScenarios(model);
  const [selected, setSelected] = useState<string>('default');
  const current = scenarios.find((s) => s.id === selected) ?? scenarios[0];

  const maxRaw = Math.max(
    ...scenarios.map((s) => Math.max(s.grossSpread, s.netResult, 0)),
    model.deposits * 0.06,
  );
  const minRaw = Math.min(
    ...scenarios.map((s) => Math.min(s.grossSpread, s.netResult, 0)),
    -model.deposits * 0.08,
  );

  const maxPos = Math.ceil(maxRaw / 10_000) * 10_000;
  const maxNeg = Math.ceil(Math.abs(minRaw) / 10_000) * 10_000;
  const totalRange = maxPos + maxNeg || 1;
  const chartHeight = 225;
  const zeroY = (maxPos / totalRange) * chartHeight;
  const ticks = [maxPos, 0, -maxNeg];

  return (
    <div className="bg-white border border-line rounded-xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-line-soft text-xs text-ink-muted">
        <span className="font-medium text-ink">Gross Spread vs. Net Result</span>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-navy-bank inline-block" />
            Spread
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-bank inline-block" />
            Profit
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-rust inline-block" />
            Loss
          </span>
        </div>
      </div>

      <div className="mt-2.5 w-full overflow-x-auto">
        <svg
          viewBox="0 0 760 280"
          className="w-full min-w-[540px] h-auto max-h-[248px]"
          role="img"
          aria-label="Scenario comparison chart in Rupees"
        >
          {ticks.map((tick, idx) => {
            const y = zeroY - (tick / totalRange) * chartHeight + 16;
            return (
              <g key={`${tick}-${idx}`}>
                <line
                  x1="78"
                  x2="736"
                  y1={y}
                  y2={y}
                  stroke={tick === 0 ? '#1a2129' : '#e6e1d7'}
                  strokeWidth={tick === 0 ? 1.5 : 1}
                />
                <text
                  x="68"
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fill={tick === 0 ? '#1a2129' : '#6f7780'}
                >
                  {formatRupees(tick, true)}
                </text>
              </g>
            );
          })}

          {scenarios.map((sc, idx) => {
            const groupCenterX = 165 + idx * 165;
            const barW = 42;
            const isSel = sc.id === selected;

            const spreadIsNeg = sc.grossSpread < 0;
            const spreadH = (Math.abs(sc.grossSpread) / totalRange) * chartHeight;
            const spreadY = spreadIsNeg ? zeroY + 16 : zeroY + 16 - spreadH;

            const isLoss = sc.netResult < 0;
            const netH = (Math.abs(sc.netResult) / totalRange) * chartHeight;
            const netY = isLoss ? zeroY + 16 : zeroY + 16 - netH;

            return (
              <g
                key={sc.id}
                onClick={() => setSelected(sc.id)}
                className="cursor-pointer"
                opacity={isSel ? 1 : 0.78}
              >
                {isSel && (
                  <rect
                    x={groupCenterX - 66}
                    y={6}
                    width={132}
                    height={268}
                    rx={8}
                    fill="#f5f2ec"
                  />
                )}
                <rect
                  x={groupCenterX - barW - 4}
                  y={spreadY}
                  width={barW}
                  height={Math.max(spreadH, 2)}
                  rx={3}
                  fill="#1f3c5c"
                />
                <text
                  x={groupCenterX - barW / 2 - 4}
                  y={spreadIsNeg ? spreadY + spreadH + 14 : spreadY - 6}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#1f3c5c"
                  fontWeight="500"
                >
                  {formatRupees(sc.grossSpread, true)}
                </text>

                <rect
                  x={groupCenterX + 4}
                  y={netY}
                  width={barW}
                  height={Math.max(netH, 2)}
                  rx={3}
                  fill={isLoss ? '#a94425' : '#0f5c4a'}
                />
                <text
                  x={groupCenterX + barW / 2 + 4}
                  y={isLoss ? netY + netH + 14 : netY - 6}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fill={isLoss ? '#a94425' : '#0f5c4a'}
                  fontWeight="600"
                >
                  {formatRupees(sc.netResult, true)}
                </text>

                <text
                  x={groupCenterX}
                  y={264}
                  textAnchor="middle"
                  fontSize="12"
                  fontFamily="Outfit, sans-serif"
                  fontWeight={isSel ? '600' : '400'}
                  fill={isSel ? '#1a2129' : '#525b64'}
                >
                  {sc.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 pt-3 border-t border-line-soft flex items-center justify-between gap-4 text-sm">
        <div className="flex items-center gap-2">
          {current.netResult < 0 ? (
            <AlertTriangle className="w-4 h-4 text-rust shrink-0" />
          ) : (
            <TrendingUp className="w-4 h-4 text-emerald-bank shrink-0" />
          )}
          <span className="font-medium text-ink">{current.label}</span>
        </div>
        <div className="flex items-center gap-5 font-mono tabular-nums">
          <span className="text-navy-bank">{formatRupees(current.grossSpread)}</span>
          <span className={current.netResult < 0 ? 'text-rust font-semibold' : 'text-emerald-bank font-semibold'}>
            {formatRupees(current.netResult)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ProfitWaterfallChart({
  model,
  onUpdateCosts,
}: {
  model: BankModelState;
  onUpdateCosts: (costs: BankModelState['costs']) => void;
}) {
  const bridge = getProfitBridge(model);

  const costDefs: {
    key: Exclude<keyof BankModelState['costs'], 'taxRatePct'>;
    label: string;
    short: string;
    amount: number;
  }[] = [
    { key: 'staffRent', label: 'Staff & Rent', short: 'Staff &\nRent', amount: model.costs.staffRent },
    { key: 'techSecurity', label: 'Tech & Security', short: 'Tech &\nSecurity', amount: model.costs.techSecurity },
    { key: 'lossReserve', label: 'Loss Reserve', short: 'Loss\nReserve', amount: model.costs.lossReserve },
    { key: 'insuranceReg', label: 'Insurance & Reg.', short: 'Insurance\n& Reg.', amount: model.costs.insuranceReg },
  ];

  const steps: {
    label: string;
    short: string;
    start: number;
    end: number;
    delta: number;
    kind: 'start' | 'cost' | 'end';
  }[] = [
    {
      label: 'Gross Spread',
      short: 'Gross\nSpread',
      start: Math.min(0, bridge.grossSpread),
      end: Math.max(0, bridge.grossSpread),
      delta: bridge.grossSpread,
      kind: 'start',
    },
  ];

  let running = bridge.grossSpread;
  costDefs.forEach((item) => {
    const next = running - item.amount;
    steps.push({ label: item.label, short: item.short, start: next, end: running, delta: -item.amount, kind: 'cost' });
    running = next;
  });

  steps.push({
    label: `Tax (${model.costs.taxRatePct}%)`,
    short: 'Tax',
    start: running - bridge.taxAmount,
    end: running,
    delta: -bridge.taxAmount,
    kind: 'cost',
  });

  steps.push({
    label: 'Net Profit',
    short: 'Net\nProfit',
    start: Math.min(0, bridge.netProfit),
    end: Math.max(0, bridge.netProfit),
    delta: bridge.netProfit,
    kind: 'end',
  });

  const allBounds = steps.flatMap((s) => [s.start, s.end, 0]);
  const maxVal = Math.max(...allBounds, 20_000) * 1.15;
  const minVal = Math.min(...allBounds, 0) * 1.15;
  const totalRange = maxVal - minVal || 1;
  const chartH = 195;
  const topPad = 24;
  const zeroY = topPad + (maxVal / totalRange) * chartH;
  const colW = 86;
  const gap = 16;
  const yOf = (val: number) => topPad + ((maxVal - val) / totalRange) * chartH;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <div className="lg:col-span-8 bg-white border border-line rounded-xl p-5 flex flex-col justify-center">
        <svg
          viewBox="0 0 760 270"
          className="w-full min-w-[520px] h-auto max-h-[280px]"
          role="img"
          aria-label="Profit waterfall chart in Rupees"
        >
          {[maxVal * 0.85, 0, ...(minVal < -1000 ? [minVal * 0.8] : [])].map((tick, idx) => {
            const y = yOf(tick);
            return (
              <g key={`${tick}-${idx}`}>
                <line
                  x1="60"
                  x2="740"
                  y1={y}
                  y2={y}
                  stroke={Math.abs(tick) < 1 ? '#1a2129' : '#e6e1d7'}
                  strokeWidth={Math.abs(tick) < 1 ? 1.5 : 1}
                />
                <text
                  x="52"
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#6f7780"
                >
                  {formatRupees(tick, true)}
                </text>
              </g>
            );
          })}

          {steps.map((step, i) => {
            const x = 72 + i * (colW + gap - 4);
            const yTop = yOf(Math.max(step.start, step.end));
            const yBot = yOf(Math.min(step.start, step.end));
            const barH = Math.max(yBot - yTop, 2);
            const fill =
              step.kind === 'start'
                ? '#1f3c5c'
                : step.kind === 'end'
                  ? step.delta < 0
                    ? '#a94425'
                    : '#0f5c4a'
                  : '#c97a5f';
            const lines = step.short.split('\n');

            return (
              <g key={step.label}>
                <rect x={x} y={yTop} width={colW - 14} height={barH} rx={3} fill={fill} />
                <text
                  x={x + (colW - 14) / 2}
                  y={step.delta < 0 && step.kind === 'end' ? yBot + 14 : yTop - 7}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="600"
                  fill={step.kind === 'cost' ? '#a94425' : fill}
                >
                  {formatRupees(step.delta, true)}
                </text>
                {lines.map((line, li) => (
                  <text
                    key={line}
                    x={x + (colW - 14) / 2}
                    y={Math.max(zeroY + 20, 238) + li * 14}
                    textAnchor="middle"
                    fontSize="11"
                    fontFamily="Outfit, sans-serif"
                    fill="#525b64"
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="lg:col-span-4 bg-white border border-line rounded-xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between pb-2 border-b border-line-soft">
          <p className="text-xs font-semibold text-ink">Adjust Costs</p>
          <button
            type="button"
            onClick={() => onUpdateCosts({ ...DEFAULT_BANK_MODEL.costs })}
            className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
        <div className="space-y-3 flex-1 flex flex-col justify-center">
          {costDefs.map((item) => (
            <ValueStepper
              key={item.key}
              compact
              id={`cost-${item.key}`}
              label={item.label}
              value={item.amount}
              displayValue={formatRupees(item.amount)}
              min={0}
              max={Math.max(40_000, Math.round(bridge.grossSpread * 0.9))}
              step={1_000}
              tone="rust"
              onChange={(val) => onUpdateCosts({ ...model.costs, [item.key]: val })}
            />
          ))}
          <div className="pt-2 border-t border-line-soft">
            <ValueStepper
              compact
              id="cost-tax"
              label="Tax Rate"
              value={model.costs.taxRatePct}
              displayValue={`${model.costs.taxRatePct}%`}
              min={0}
              max={40}
              step={5}
              tone="rust"
              onChange={(taxRatePct) => onUpdateCosts({ ...model.costs, taxRatePct })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
