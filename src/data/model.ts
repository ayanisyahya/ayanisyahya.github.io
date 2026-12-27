export type SpeakerName = 'Ayan' | 'Soumya' | 'Nayonika';

export interface SlideMeta {
  id: number;
  speaker: SpeakerName;
  partLabel: string;
  title: string;
  subtitle: string;
  durationSec: number;
  notes: string[];
  judgeHint: string;
}

export interface LoanProduct {
  id: 'home' | 'business' | 'education';
  name: string;
  borrower: string;
  sharePct: number;
  ratePct: number;
  purpose: string;
  color: string;
}

export interface OperatingCostConfig {
  staffRent: number;
  techSecurity: number;
  lossReserve: number;
  insuranceReg: number;
  taxRatePct: number;
}

export interface BankModelState {
  deposits: number;
  depositRatePct: number;
  loans: LoanProduct[];
  // Live sandbox (Slide 7) parameters
  simUnlentPct: number;
  simIdleYieldPct: number;
  simDefaultPct: number;
  simRecoveryPct: number;
  // Stress 1 (Slide 8 / Ledger) parameters
  stress1UnlentPct: number;
  stress1IdleYieldPct: number;
  // Stress 2 (Slide 8 / Ledger) parameters
  stress2LoanId: 'home' | 'business' | 'education';
  stress2DefaultPct: number;
  stress2RecoveryPct: number;
  // Real-world operating costs (Slide 9)
  costs: OperatingCostConfig;
}

export interface ScenarioSummary {
  id: string;
  label: string;
  shortLabel: string;
  depositAmount: number;
  lentAmount: number;
  idleCash: number;
  defaultedPrincipal: number;
  recoveredPrincipal: number;
  netPrincipalLoss: number;
  interestPaid: number;
  interestReceived: number;
  grossSpread: number;
  netResult: number;
  spreadPct: number;
  note: string;
}

export interface SimulationResult {
  deposits: number;
  lentAmount: number;
  idleCash: number;
  defaultedPrincipal: number;
  recoveredPrincipal: number;
  netPrincipalLoss: number;
  performingLoans: number;
  interestPaid: number;
  expectedInterestReceived: number;
  loanInterestReceived: number;
  idleInterestEarned: number;
  actualInterestReceived: number;
  foregoneIdleInterest: number;
  lostDefaultInterest: number;
  grossSpread: number;
  grossSpreadPct: number;
  netAfterDefault: number;
  operatingCosts: number;
  preTaxProfit: number;
  taxAmount: number;
  estimatedNetProfit: number;
  statusLabel: 'Healthy Surplus' | 'Compressed Margin' | 'Net Loss';
  statusTone: 'positive' | 'warning' | 'risk';
}

export const BANK_NAME = 'Meridian Community Bank';

export const DEFAULT_LOAN_PORTFOLIO: LoanProduct[] = [
  {
    id: 'home',
    name: 'Home Mortgages',
    borrower: 'Local Families',
    sharePct: 50,
    ratePct: 7.5,
    purpose: 'Backed by property collateral; lowest risk and longest repayment term.',
    color: '#1f3c5c',
  },
  {
    id: 'business',
    name: 'Small Business Loans',
    borrower: 'Neighbourhood Shops & Workshops',
    sharePct: 30,
    ratePct: 9.5,
    purpose: 'Funds equipment and inventory; moderate credit risk carries a higher rate.',
    color: '#0f5c4a',
  },
  {
    id: 'education',
    name: 'Education & Auto Loans',
    borrower: 'Students & Commuters',
    sharePct: 20,
    ratePct: 11.0,
    purpose: 'Unsecured or rapidly depreciating assets; priced highest for default risk.',
    color: '#6c584c',
  },
];

export const LOAN_MIX_PRESETS: {
  id: string;
  label: string;
  shares: Record<'home' | 'business' | 'education', number>;
}[] = [
  { id: 'balanced', label: 'Balanced 50/30/20', shares: { home: 50, business: 30, education: 20 } },
  { id: 'safe', label: 'Home-Heavy 70/20/10', shares: { home: 70, business: 20, education: 10 } },
  { id: 'growth', label: 'Growth 30/40/30', shares: { home: 30, business: 40, education: 30 } },
];

export const DEFAULT_BANK_MODEL: BankModelState = {
  deposits: 1_000_000,
  depositRatePct: 4.0,
  loans: DEFAULT_LOAN_PORTFOLIO.map((l) => ({ ...l })),
  simUnlentPct: 0,
  simIdleYieldPct: 0,
  simDefaultPct: 0,
  simRecoveryPct: 0,
  stress1UnlentPct: 20,
  stress1IdleYieldPct: 0,
  stress2LoanId: 'business',
  stress2DefaultPct: 10,
  stress2RecoveryPct: 0,
  costs: {
    staffRent: 16_000,
    techSecurity: 7_000,
    lossReserve: 6_000,
    insuranceReg: 3_000,
    taxRatePct: 25,
  },
};

export function getWeightedLoanRate(loans: LoanProduct[]): number {
  const totalShare = loans.reduce((sum, l) => sum + l.sharePct, 0);
  if (totalShare <= 0) return 0;
  return loans.reduce((sum, l) => sum + (l.sharePct / totalShare) * l.ratePct, 0);
}

export function getBaseMetrics(model: BankModelState) {
  const weightedLoanRatePct = getWeightedLoanRate(model.loans);
  const interestPaid = (model.deposits * model.depositRatePct) / 100;
  const interestReceived = (model.deposits * weightedLoanRatePct) / 100;
  const grossSpread = interestReceived - interestPaid;
  const spreadRatePct = weightedLoanRatePct - model.depositRatePct;

  return {
    weightedLoanRatePct,
    interestPaid,
    interestReceived,
    grossSpread,
    spreadRatePct,
  };
}

export function getProfitBridge(model: BankModelState) {
  const base = getBaseMetrics(model);
  const operatingBeforeTax =
    model.costs.staffRent +
    model.costs.techSecurity +
    model.costs.lossReserve +
    model.costs.insuranceReg;
  const preTaxProfit = base.grossSpread - operatingBeforeTax;
  const taxAmount = preTaxProfit > 0 ? (preTaxProfit * model.costs.taxRatePct) / 100 : 0;
  const netProfit = preTaxProfit - taxAmount;
  const totalDeductions = operatingBeforeTax + taxAmount;
  const retentionPct = base.grossSpread > 0 ? (netProfit / base.grossSpread) * 100 : 0;
  const roaDepositsPct = model.deposits > 0 ? (netProfit / model.deposits) * 100 : 0;

  return {
    grossSpread: base.grossSpread,
    operatingBeforeTax,
    preTaxProfit,
    taxAmount,
    netProfit,
    totalDeductions,
    retentionPct,
    roaDepositsPct,
  };
}

export function computeStress1(model: BankModelState) {
  const base = getBaseMetrics(model);
  const lentAmount = model.deposits * (1 - model.stress1UnlentPct / 100);
  const idleCash = model.deposits - lentAmount;
  const loanInterest = (lentAmount * base.weightedLoanRatePct) / 100;
  const idleInterest = (idleCash * model.stress1IdleYieldPct) / 100;
  const totalInterestReceived = loanInterest + idleInterest;
  const interestPaid = base.interestPaid;
  const grossSpread = totalInterestReceived - interestPaid;
  const spreadDrop = grossSpread - base.grossSpread;
  const spreadDropPct =
    base.grossSpread !== 0 ? (spreadDrop / Math.abs(base.grossSpread)) * 100 : 0;
  const spreadPct = model.deposits > 0 ? (grossSpread / model.deposits) * 100 : 0;

  return {
    lentAmount,
    idleCash,
    loanInterest,
    idleInterest,
    totalInterestReceived,
    interestPaid,
    grossSpread,
    spreadDrop,
    spreadDropPct,
    spreadPct,
  };
}

export function computeStress2(model: BankModelState) {
  const base = getBaseMetrics(model);
  const targetLoan =
    model.loans.find((l) => l.id === model.stress2LoanId) ?? model.loans[1] ?? model.loans[0];
  const defaultedPrincipal = model.deposits * (model.stress2DefaultPct / 100);
  const unpaidInterest = (defaultedPrincipal * targetLoan.ratePct) / 100;
  const recoveredPrincipal = defaultedPrincipal * (model.stress2RecoveryPct / 100);
  const netPrincipalLoss = defaultedPrincipal - recoveredPrincipal;
  const actualInterestReceived = Math.max(0, base.interestReceived - unpaidInterest);
  const grossSpread = actualInterestReceived - base.interestPaid;
  const netResult = grossSpread - netPrincipalLoss;
  const totalDamageVsBase = base.grossSpread - netResult;
  const spreadPct = model.deposits > 0 ? (grossSpread / model.deposits) * 100 : 0;

  return {
    targetLoan,
    defaultedPrincipal,
    unpaidInterest,
    recoveredPrincipal,
    netPrincipalLoss,
    actualInterestReceived,
    interestPaid: base.interestPaid,
    grossSpread,
    netResult,
    totalDamageVsBase,
    spreadPct,
  };
}

export function buildScenarios(model: BankModelState): ScenarioSummary[] {
  const base = getBaseMetrics(model);
  const s1 = computeStress1(model);
  const s2 = computeStress2(model);

  // Combined Shock applies Stress 1 unlent % + Stress 2 default % on the remaining lent book
  const combLent = model.deposits * (1 - model.stress1UnlentPct / 100);
  const combIdle = model.deposits - combLent;
  const combDefaultPrincipal = combLent * (model.stress2DefaultPct / 100);
  const combRecovered = combDefaultPrincipal * (model.stress2RecoveryPct / 100);
  const combNetLoss = combDefaultPrincipal - combRecovered;
  const combLoanExpected = (combLent * base.weightedLoanRatePct) / 100;
  const combLostInterest = (combDefaultPrincipal * s2.targetLoan.ratePct) / 100;
  const combIdleInterest = (combIdle * model.stress1IdleYieldPct) / 100;
  const combInterestReceived = Math.max(0, combLoanExpected - combLostInterest + combIdleInterest);
  const combSpread = combInterestReceived - base.interestPaid;
  const combNet = combSpread - combNetLoss;
  const combSpreadPct = model.deposits > 0 ? (combSpread / model.deposits) * 100 : 0;

  return [
    {
      id: 'base',
      label: 'Base Case (Year 1)',
      shortLabel: 'Base Case',
      depositAmount: model.deposits,
      lentAmount: model.deposits,
      idleCash: 0,
      defaultedPrincipal: 0,
      recoveredPrincipal: 0,
      netPrincipalLoss: 0,
      interestPaid: base.interestPaid,
      interestReceived: base.interestReceived,
      grossSpread: base.grossSpread,
      netResult: base.grossSpread,
      spreadPct: base.spreadRatePct,
      note: '100% lent with zero defaults — simplified textbook ceiling.',
    },
    {
      id: 'unlent',
      label: `Stress 1: ${model.stress1UnlentPct}% Unlent Cash`,
      shortLabel: `${model.stress1UnlentPct}% Unlent`,
      depositAmount: model.deposits,
      lentAmount: s1.lentAmount,
      idleCash: s1.idleCash,
      defaultedPrincipal: 0,
      recoveredPrincipal: 0,
      netPrincipalLoss: 0,
      interestPaid: s1.interestPaid,
      interestReceived: s1.totalInterestReceived,
      grossSpread: s1.grossSpread,
      netResult: s1.grossSpread,
      spreadPct: s1.spreadPct,
      note: `Idle cash earns ${model.stress1IdleYieldPct.toFixed(1)}% while deposits still cost ${model.depositRatePct.toFixed(1)}%.`,
    },
    {
      id: 'default',
      label: `Stress 2: ${model.stress2DefaultPct}% Loan Default`,
      shortLabel: `${model.stress2DefaultPct}% Default`,
      depositAmount: model.deposits,
      lentAmount: model.deposits,
      idleCash: 0,
      defaultedPrincipal: s2.defaultedPrincipal,
      recoveredPrincipal: s2.recoveredPrincipal,
      netPrincipalLoss: s2.netPrincipalLoss,
      interestPaid: s2.interestPaid,
      interestReceived: s2.actualInterestReceived,
      grossSpread: s2.grossSpread,
      netResult: s2.netResult,
      spreadPct: s2.spreadPct,
      note: `${formatRupees(s2.defaultedPrincipal, true)} ${s2.targetLoan.name.toLowerCase()} fails with ${model.stress2RecoveryPct}% recovery.`,
    },
    {
      id: 'combined',
      label: 'Combined Year 1 Shock',
      shortLabel: 'Combined',
      depositAmount: model.deposits,
      lentAmount: combLent,
      idleCash: combIdle,
      defaultedPrincipal: combDefaultPrincipal,
      recoveredPrincipal: combRecovered,
      netPrincipalLoss: combNetLoss,
      interestPaid: base.interestPaid,
      interestReceived: combInterestReceived,
      grossSpread: combSpread,
      netResult: combNet,
      spreadPct: combSpreadPct,
      note: `${model.stress1UnlentPct}% idle reserve plus ${model.stress2DefaultPct}% default on remaining lent portfolio.`,
    },
  ];
}

export function runLiveSimulation(
  model: BankModelState,
  includeOperatingCosts: boolean,
): SimulationResult {
  const base = getBaseMetrics(model);
  const bridge = getProfitBridge(model);
  const lentAmount = model.deposits * (1 - model.simUnlentPct / 100);
  const idleCash = model.deposits - lentAmount;
  const defaultedPrincipal = lentAmount * (model.simDefaultPct / 100);
  const recoveredPrincipal = defaultedPrincipal * (model.simRecoveryPct / 100);
  const netPrincipalLoss = defaultedPrincipal - recoveredPrincipal;
  const performingLoans = lentAmount - defaultedPrincipal;

  const interestPaid = (model.deposits * model.depositRatePct) / 100;
  const expectedInterestReceived = (model.deposits * base.weightedLoanRatePct) / 100;
  const loanInterestReceived = (performingLoans * base.weightedLoanRatePct) / 100;
  const idleInterestEarned = (idleCash * model.simIdleYieldPct) / 100;
  const actualInterestReceived = loanInterestReceived + idleInterestEarned;
  const foregoneIdleInterest =
    (idleCash * Math.max(0, base.weightedLoanRatePct - model.simIdleYieldPct)) / 100;
  const lostDefaultInterest = (defaultedPrincipal * base.weightedLoanRatePct) / 100;

  const grossSpread = actualInterestReceived - interestPaid;
  const grossSpreadPct = model.deposits > 0 ? (grossSpread / model.deposits) * 100 : 0;
  const netAfterDefault = grossSpread - netPrincipalLoss;

  const preTaxProfit = netAfterDefault - (includeOperatingCosts ? bridge.operatingBeforeTax : 0);
  const taxAmount =
    includeOperatingCosts && preTaxProfit > 0
      ? (preTaxProfit * model.costs.taxRatePct) / 100
      : 0;
  const estimatedNetProfit = preTaxProfit - taxAmount;

  let statusLabel: SimulationResult['statusLabel'] = 'Healthy Surplus';
  let statusTone: SimulationResult['statusTone'] = 'positive';

  const decisionValue = includeOperatingCosts ? estimatedNetProfit : netAfterDefault;
  if (decisionValue < 0) {
    statusLabel = 'Net Loss';
    statusTone = 'risk';
  } else if (grossSpreadPct < 3.0 || (includeOperatingCosts && estimatedNetProfit < model.deposits * 0.005)) {
    statusLabel = 'Compressed Margin';
    statusTone = 'warning';
  }

  return {
    deposits: model.deposits,
    lentAmount,
    idleCash,
    defaultedPrincipal,
    recoveredPrincipal,
    netPrincipalLoss,
    performingLoans,
    interestPaid,
    expectedInterestReceived,
    loanInterestReceived,
    idleInterestEarned,
    actualInterestReceived,
    foregoneIdleInterest,
    lostDefaultInterest,
    grossSpread,
    grossSpreadPct,
    netAfterDefault,
    operatingCosts: bridge.operatingBeforeTax,
    preTaxProfit,
    taxAmount,
    estimatedNetProfit,
    statusLabel,
    statusTone,
  };
}

export function formatRupees(value: number, compact = false): string {
  const abs = Math.abs(Math.round(value));
  const sign = value < 0 ? '−' : '';

  if (compact) {
    if (abs >= 10_000_000) {
      const cr = abs / 10_000_000;
      return `${sign}₹${cr.toFixed(cr % 1 === 0 ? 0 : 2)}Cr`;
    }
    if (abs >= 100_000) {
      const l = abs / 100_000;
      return `${sign}₹${l.toFixed(l % 1 === 0 ? 0 : 1)}L`;
    }
    if (abs >= 1_000) {
      const k = abs / 1_000;
      return `${sign}₹${k.toFixed(k % 1 === 0 ? 0 : 1)}k`;
    }
  }

  return `${sign}₹${new Intl.NumberFormat('en-IN').format(abs)}`;
}

export function formatPct(value: number, decimals = 1): string {
  const sign = value < 0 ? '−' : '';
  return `${sign}${Math.abs(value).toFixed(decimals)}%`;
}

export function isModelModified(model: BankModelState): boolean {
  return JSON.stringify(model) !== JSON.stringify(DEFAULT_BANK_MODEL);
}

export const SPEAKER_META: Record<
  SpeakerName,
  { role: string; range: string; startSlide: number; summary: string }
> = {
  Ayan: {
    role: 'Opening & Money Flow',
    range: 'Slides 01–03',
    startSlide: 1,
    summary: 'Introduces the team, unveils Meridian Community Bank, and shows how money flows.',
  },
  Soumya: {
    role: 'Math, Ledger & Live Lab',
    range: 'Slides 04–07',
    startSlide: 4,
    summary: 'Covers loan revenue, gross spread, the live ledger table, and the interactive simulator.',
  },
  Nayonika: {
    role: 'Stress Chart, Profit & Close',
    range: 'Slides 08–10',
    startSlide: 8,
    summary: 'Compares stress outcomes, explains real bank costs vs. spread, and closes Q&A.',
  },
};

export const SLIDES: SlideMeta[] = [
  {
    id: 1,
    speaker: 'Ayan',
    partLabel: 'Part 01 · Introduction',
    title: 'How Does a Bank Earn?',
    subtitle: 'The Interest Spread Simulation — Group 1, Ninth Olympiad.',
    durationSec: 25,
    notes: [
      'Welcome judges and coaches. We are Group 1 from the Ninth Olympiad.',
      'Today we answer one simple question: how does a bank earn money from your savings?',
      'Every Rupee figure in this 10-slide presentation is live and adjustable across the whole deck.',
    ],
    judgeHint: 'Keep energy calm and confident. Pause 2 seconds on the title before introducing the team.',
  },
  {
    id: 2,
    speaker: 'Ayan',
    partLabel: 'Part 01 · Mini-Bank Setup',
    title: 'Meridian Community Bank',
    subtitle: 'Our fictional mini-bank with a live adjustable starting deposit pool.',
    durationSec: 40,
    notes: [
      'We built a transparent fictional bank — Meridian Community Bank — using Indian Rupees (₹).',
      'Use the − and + controls on the Year 1 Snapshot card to adjust the starting deposit pool live.',
      'Walk through the three core steps: build a mini-bank, calculate spread, and stress-test risks.',
    ],
    judgeHint: 'Step Deposit Pool up once live so judges immediately see the whole deck recalculates.',
  },
  {
    id: 3,
    speaker: 'Ayan',
    partLabel: 'Part 01 · Money Flow',
    title: 'How Money Flows',
    subtitle: 'Click any stage to trace principal and interest between savers and borrowers.',
    durationSec: 45,
    notes: [
      'Banks act as financial intermediaries — deposits do not simply sit idle in a vault.',
      'Click Depositors → Meridian Bank → Borrowers to show outgoing principal and returning interest.',
      'Hand off cleanly to Soumya to calculate the exact Year 1 loan income and spread.',
    ],
    judgeHint: 'Interact with at least one node live so judges see the two-way arrow story.',
  },
  {
    id: 4,
    speaker: 'Soumya',
    partLabel: 'Part 02 · Loan Revenue',
    title: 'Interest Received on Loans',
    subtitle: 'Switch portfolio mixes or step each loan rate to recalculate blended income.',
    durationSec: 50,
    notes: [
      'Home loans charge 7.5% (backed by property), business loans charge 9.5%, and education/auto charge 11.0%.',
      'Switch between Balanced 50/30/20, Home-Heavy 70/20/10, and Growth 30/40/30 to show how mix changes yield.',
      'In Base Case they earn ₹37,500 + ₹28,500 + ₹22,000 = ₹88,000 (8.8% weighted average).',
    ],
    judgeHint: 'Adjusting one loan rate updates the weighted average, spread, ledger, and simulator immediately.',
  },
  {
    id: 5,
    speaker: 'Soumya',
    partLabel: 'Part 02 · Gross Spread',
    title: 'Gross Interest Spread',
    subtitle: 'Subtracting deposit cost from loan income reveals the engine of banking.',
    durationSec: 45,
    notes: [
      'Gross Interest Spread = Interest Received − Interest Paid.',
      'In Base Case: ₹88,000 − ₹40,000 = ₹48,000 (4.8% margin) before risks or operating costs.',
      'Adjust Deposit Rate and Loan Rate live to demonstrate margin compression.',
    ],
    judgeHint: 'Emphasize that ₹48,000 is GROSS spread, not final bank profit.',
  },
  {
    id: 6,
    speaker: 'Soumya',
    partLabel: 'Part 02 · Comparison Table',
    title: 'Deposit · Loan · Spread',
    subtitle: 'All four Year 1 scenarios recalculated live from your current Rupee assumptions.',
    durationSec: 45,
    notes: [
      'Answers the brief’s Deposit | Loan | Spread table requirement — fully live-linked.',
      'Click any row to inspect its exact Rupee formula underneath (Base, Unlent Cash, Default, Combined).',
      'In Base Case spread is ₹48,000; 20% unlent drops it to ₹30,400; 10% default pushes net result to −₹61,500.',
    ],
    judgeHint: 'Point out the "Open scenario" link jumps straight to the matching live test.',
  },
  {
    id: 7,
    speaker: 'Soumya',
    partLabel: 'Part 02 · Interactive Lab',
    title: 'Live Spread Simulator',
    subtitle: 'Test presets, rates, idle reserves, yield, defaults, recovery, and real costs live.',
    durationSec: 65,
    notes: [
      'This is our flagship live demonstration stage — invite a judge to pick any stress scenario!',
      'Show presets (Rate Hike, 20% Unlent, 10% Default, With Collateral) to demonstrate realism.',
      'Toggle "Real costs" to preview how thin banking profits are before handing off to Nayonika.',
    ],
    judgeHint: 'Ask a judge to choose a default rate and collateral recovery % to solve live on stage.',
  },
  {
    id: 8,
    speaker: 'Nayonika',
    partLabel: 'Part 03 · Stress Comparison',
    title: 'All Scenarios Compared',
    subtitle: 'Compare gross spread and net outcome while adjusting unlent cash and default size.',
    durationSec: 50,
    notes: [
      'Compare the manageable dip from unlent reserves against the sharp cliff from loan defaults.',
      'Adjust the inline Stress 1 (Unlent Cash) and Stress 2 (Default Size) controls right beneath the chart.',
      'Click any column pair to inspect its exact spread and net result numbers.',
    ],
    judgeHint: 'Explain that banks hold shareholder equity capital to absorb rust-colored bars below zero.',
  },
  {
    id: 9,
    speaker: 'Nayonika',
    partLabel: 'Part 03 · Spread vs. Profit',
    title: 'Spread ≠ Final Profit',
    subtitle: 'Adjust real operating costs and tax to see how much gross spread actually survives.',
    durationSec: 50,
    notes: [
      'Starting from ₹48,000 gross spread, subtract staff & rent, tech & security, loss reserve, insurance, and tax.',
      'Only ₹12,000 remains in the default illustrative setup — just 25% of gross spread (1.2% of deposits).',
      'Lower Staff & Rent live to demonstrate how digital banking improves efficiency.',
    ],
    judgeHint: 'Concludes the key question: why loan interest must exceed deposit interest and why spread ≠ profit.',
  },
  {
    id: 10,
    speaker: 'Nayonika',
    partLabel: 'Closing · Q&A',
    title: 'Thank You',
    subtitle: 'Group 1 · Ninth Olympiad — We welcome your questions.',
    durationSec: 20,
    notes: [
      'Close calmly and clearly. Stand together ready for judge questions.',
      'Use "G" to open the Slide Index or jump straight to Slide 7 to test any custom judge question live.',
    ],
    judgeHint: 'Leave this clean slide on screen during Q&A; jump to Slide 7 if asked for live math.',
  },
];
