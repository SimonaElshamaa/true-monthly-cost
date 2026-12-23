import { describe, expect, it } from "vitest";
import { formatSek } from "./format";

describe("formatSek", () => {
  it("adds thousands separators and the currency", () => {
    expect(formatSek(17550)).toBe("17,550 kr");
    expect(formatSek(3_000_000)).toBe("3,000,000 kr");
  });

  it("rounds to whole kronor", () => {
    expect(formatSek(4250.4)).toBe("4,250 kr");
    expect(formatSek(4250.5)).toBe("4,251 kr");
  });

  it("shows zero without a minus sign", () => {
    expect(formatSek(0)).toBe("0 kr");
    expect(formatSek(-0.4)).toBe("0 kr");
  });
});
