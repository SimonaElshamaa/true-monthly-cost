import { describe, expect, it } from "vitest";
import {
  calculateMonthlyCost,
  yearlyAmortisationPercent,
  yearlyTaxReductionSek,
} from "./monthly-cost";

const example = {
  priceSek: 3_000_000,
  monthlyFeeSek: 4_200,
  yearlyRunningCostSek: 7_200,
  downPaymentPercent: 15,
  interestRatePercent: 4,
};

describe("calculateMonthlyCost", () => {
  it("calculates the example from the plan", () => {
    expect(calculateMonthlyCost(example)).toEqual({
      interestSek: 8_500, // 2,550,000 * 4% / 12
      amortisationSek: 4_250, // 2,550,000 * 2% / 12
      feeSek: 4_200,
      runningCostSek: 600,
      totalSek: 17_550,
      estimatedTaxReductionSek: 2_535, // (30,000 + 2,000 * 21%) / 12
    });
  });

  it.each([
    { loan: 90, downPaymentPercent: 10, amortisationSek: 4_500 },
    { loan: 70, downPaymentPercent: 30, amortisationSek: 1_750 },
    { loan: 50, downPaymentPercent: 50, amortisationSek: 0 },
  ])(
    "uses the right amortering for a loan of exactly $loan%",
    ({ downPaymentPercent, amortisationSek }) => {
      const cost = calculateMonthlyCost({ ...example, downPaymentPercent });
      expect(cost.amortisationSek).toBe(amortisationSek);
    },
  );

  it("still includes amortering at 0% interest", () => {
    const cost = calculateMonthlyCost({ ...example, interestRatePercent: 0 });
    expect(cost.interestSek).toBe(0);
    expect(cost.estimatedTaxReductionSek).toBe(0);
    expect(cost.totalSek).toBe(4_250 + 4_200 + 600);
  });

  it("leaves only the fee and running costs without a loan", () => {
    const cost = calculateMonthlyCost({ ...example, downPaymentPercent: 100 });
    expect(cost.interestSek).toBe(0);
    expect(cost.amortisationSek).toBe(0);
    expect(cost.totalSek).toBe(4_800);
  });

  it("has a total equal to the sum of the rounded parts", () => {
    const cost = calculateMonthlyCost({
      priceSek: 2_345_679,
      monthlyFeeSek: 3_333,
      yearlyRunningCostSek: 5_555,
      downPaymentPercent: 17.5,
      interestRatePercent: 2.86,
    });
    expect(cost.totalSek).toBe(
      cost.interestSek +
        cost.amortisationSek +
        cost.feeSek +
        cost.runningCostSek,
    );
  });

  it.each([
    { downPaymentPercent: 9.9 },
    { downPaymentPercent: 101 },
    { interestRatePercent: -1 },
    { interestRatePercent: 101 },
    { priceSek: Number.NaN },
  ])("rejects invalid input %o", (invalid) => {
    expect(() => calculateMonthlyCost({ ...example, ...invalid })).toThrow(
      RangeError,
    );
  });
});

describe("yearlyAmortisationPercent", () => {
  it.each([
    [90, 2],
    [70.1, 2],
    [70, 1],
    [50.1, 1],
    [50, 0],
    [0, 0],
  ])("for a %d% loan is %d%", (loanPercent, expected) => {
    expect(yearlyAmortisationPercent(loanPercent)).toBe(expected);
  });
});

describe("yearlyTaxReductionSek", () => {
  it.each([
    [0, 0],
    [50_000, 15_000],
    [100_000, 30_000],
    [150_000, 40_500],
  ])("for %d kr interest is %d kr", (interest, expected) => {
    expect(yearlyTaxReductionSek(interest)).toBe(expected);
  });
});
