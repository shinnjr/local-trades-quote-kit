import assert from "node:assert/strict";
import test from "node:test";
import { buildCustomerQuoteEmail, calculateJobQuote } from "./quote-calc.mjs";

test("computes true gross margin and drafts customer estimate email", () => {
  const quote = calculateJobQuote({
    laborHours: 10, hourlyWage: 40, laborBurdenPct: 25,
    materialsCost: 500, overheadPct: 10, targetGrossMarginPct: 35, depositPct: 30,
  });
  assert.equal(quote.totalCost, 1100);
  assert.equal(quote.recommendedPrice, 1692.31);
  const email = buildCustomerQuoteEmail({
    businessName: "Oak Street Heating & Air", ownerName: "Mike",
    customerName: "Sarah", jobTitle: "Furnace Blower Replacement", quote,
  });
  assert.ok(email.includes("Total Estimate: $1,692.31"));
});
