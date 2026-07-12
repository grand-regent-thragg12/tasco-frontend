import { describe, expect, it } from "vitest";
import { formatAmount, truncateAddress } from "./format";

describe("formatAmount", () => {
  it("formats XLM with up to 4 decimal places", () => {
    expect(formatAmount("125.5", "XLM")).toBe("125.5 XLM");
  });

  it("formats USDC with up to 2 decimal places", () => {
    expect(formatAmount(99.999, "USDC")).toBe("100 USDC");
  });
});

describe("truncateAddress", () => {
  it("truncates long Stellar addresses", () => {
    expect(truncateAddress("GABCDEFGHIJKLMNOPQRSTUVWXYZ234567")).toBe("GABC...4567");
  });

  it("leaves short strings untouched", () => {
    expect(truncateAddress("SHORT")).toBe("SHORT");
  });
});
