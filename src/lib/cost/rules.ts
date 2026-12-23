/**
 * Swedish mortgage and tax rules, checked 23 December 2026.
 * Percentages are written as whole numbers: 10 means 10%.
 */

/**
 * Lag (2026:226) om begränsning av bostadskrediter, in force 1 April 2026.
 * The later amendment (2026:1028) only changes sections 2 and 11.
 * https://rkrattsbaser.gov.se/sfst?bet=2026:226
 */
export const MORTGAGE_RULES = {
  /** 4 §: a new loan can be at most 90% of the home's value. */
  maxLoanPercent: 90,
  /**
   * 7 §: minimum yearly amortering, as a percentage of the loan.
   * Ordered from the highest loan share. "Over" excludes the limit itself, so
   * a loan of exactly 70% belongs to the 1% step.
   */
  amortisationSteps: [
    { overLoanPercent: 70, yearlyPercent: 2 },
    { overLoanPercent: 50, yearlyPercent: 1 },
  ],
} as const;

/**
 * Tax reduction on interest, per person and year (Skatteverket).
 * https://www.skatteverket.se/privat/skatter/beloppochprocent/2026.html
 */
export const TAX_REDUCTION_RULES = {
  limitSek: 100_000,
  percentUpToLimit: 30,
  percentAboveLimit: 21,
} as const;

/** Starting values for the sliders. These are our assumptions, not rules. */
export const DEFAULTS = {
  downPaymentPercent: 15,
  /**
   * Average rate on households' new mortgages, October 2026 (SCB).
   * https://www.scb.se/hitta-statistik/statistik-efter-amne/finansmarknad/finansmarknadsstatistik/finansmarknadsstatistik/pong/statistiknyhet/finansmarknadsstatistik-oktober-2026
   */
  interestRatePercent: 2.86,
} as const;
