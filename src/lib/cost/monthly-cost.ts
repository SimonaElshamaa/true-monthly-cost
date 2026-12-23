import { MORTGAGE_RULES, TAX_REDUCTION_RULES } from "./rules";

export type MonthlyCostInput = {
  priceSek: number;
  monthlyFeeSek: number;
  yearlyRunningCostSek: number;
  /** 15 means 15% of the price. */
  downPaymentPercent: number;
  /** 4 means 4% per year. */
  interestRatePercent: number;
};

/** All amounts are whole kronor per month. */
export type MonthlyCost = {
  interestSek: number;
  amortisationSek: number;
  feeSek: number;
  runningCostSek: number;
  /** The sum of the four parts above, before any tax reduction. */
  totalSek: number;
  /** Assumes one borrower with enough tax to use the whole reduction. */
  estimatedTaxReductionSek: number;
};

/** The minimum yearly amortering for a loan of this share of the home's value. */
export function yearlyAmortisationPercent(loanPercent: number): number {
  const step = MORTGAGE_RULES.amortisationSteps.find(
    ({ overLoanPercent }) => loanPercent > overLoanPercent,
  );
  return step?.yearlyPercent ?? 0;
}

export function yearlyTaxReductionSek(yearlyInterestSek: number): number {
  const { limitSek, percentUpToLimit, percentAboveLimit } = TAX_REDUCTION_RULES;
  const upToLimit = Math.min(yearlyInterestSek, limitSek);
  const aboveLimit = Math.max(yearlyInterestSek - limitSek, 0);
  return (upToLimit * percentUpToLimit + aboveLimit * percentAboveLimit) / 100;
}

/** Estimates the first month's cost, treating the price as the home's value. */
export function calculateMonthlyCost(input: MonthlyCostInput): MonthlyCost {
  assertValid(input);

  const loanPercent = 100 - input.downPaymentPercent;
  const loanSek = (input.priceSek * loanPercent) / 100;
  const yearlyInterestSek = (loanSek * input.interestRatePercent) / 100;
  const yearlyAmortisationSek =
    (loanSek * yearlyAmortisationPercent(loanPercent)) / 100;

  // Round each part first, so the parts on screen always add up to the total.
  const interestSek = Math.round(yearlyInterestSek / 12);
  const amortisationSek = Math.round(yearlyAmortisationSek / 12);
  const feeSek = Math.round(input.monthlyFeeSek);
  const runningCostSek = Math.round(input.yearlyRunningCostSek / 12);

  return {
    interestSek,
    amortisationSek,
    feeSek,
    runningCostSek,
    totalSek: interestSek + amortisationSek + feeSek + runningCostSek,
    estimatedTaxReductionSek: Math.round(
      yearlyTaxReductionSek(yearlyInterestSek) / 12,
    ),
  };
}

function assertValid(input: MonthlyCostInput): void {
  for (const [name, value] of Object.entries(input)) {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(`${name} must be zero or more`);
    }
  }

  if (input.interestRatePercent > 100) {
    throw new RangeError("interestRatePercent must be from 0 to 100");
  }

  const minDownPayment = 100 - MORTGAGE_RULES.maxLoanPercent;
  if (
    input.downPaymentPercent < minDownPayment ||
    input.downPaymentPercent > 100
  ) {
    throw new RangeError(
      `downPaymentPercent must be from ${minDownPayment} to 100`,
    );
  }
}
