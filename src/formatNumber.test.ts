import { describe, expect, it } from "vitest";
import Break from "break_infinity.js";
import { formatNumber } from "./formatNumber";

describe("formatNumber", () => {
  it("rounds and groups values below one billion", () => {
    expect(formatNumber(1234.6)).toBe("1,235");
    expect(formatNumber(999_999_999.4)).toBe("999,999,999");
  });

  it("uses engineering notation from one billion", () => {
    expect(formatNumber(1_234_567_890)).toBe("1.2x10^9");
  });

  it("formats break-infinity values without converting huge values to numbers", () => {
    expect(formatNumber(new Break("2.34e15"))).toBe("2.3x10^15");
  });

  it("renders infinite and invalid values safely", () => {
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe("∞");
    expect(formatNumber(Number.NaN)).toBe("0");
  });
});
