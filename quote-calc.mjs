/**
 * local-trades-quote-kit — Plain-English job pricing, true gross-margin math,
 * and customer quote / follow-up email builder for independent local contractors.
 */

export function calculateJobQuote({
  laborHours = 0,
  hourlyWage = 0,
  laborBurdenPct = 22,
  materialsCost = 0,
  subcontractorCost = 0,
  overheadPct = 12,
  targetGrossMarginPct = 35,
  depositPct = 30,
}) {
  if (targetGrossMarginPct <= 0 || targetGrossMarginPct >= 85) {
    throw new Error("targetGrossMarginPct must be between 1 and 84");
  }
  const laborBase = Math.max(0, Number(laborHours)) * Math.max(0, Number(hourlyWage));
  const laborWithBurden = laborBase * (1 + Math.max(0, Number(laborBurdenPct)) / 100);
  const directCost =
    laborWithBurden + Math.max(0, Number(materialsCost)) + Math.max(0, Number(subcontractorCost));
  const overheadCost = directCost * (Math.max(0, Number(overheadPct)) / 100);
  const totalCost = directCost + overheadCost;

  // True Gross Margin formula: Price = TotalCost / (1 - Margin)
  // Avoids the #1 small-contractor mistake of multiplying cost by (1 + margin).
  const recommendedPrice = totalCost / (1 - targetGrossMarginPct / 100);
  const grossProfit = recommendedPrice - totalCost;
  const impliedMarkupPct = totalCost > 0 ? (grossProfit / totalCost) * 100 : 0;
  const depositDue = recommendedPrice * (Math.max(0, Math.min(100, Number(depositPct))) / 100);

  const round2 = (n) => Math.round(n * 100) / 100;
  return {
    laborWithBurden: round2(laborWithBurden),
    directCost: round2(directCost),
    overheadCost: round2(overheadCost),
    totalCost: round2(totalCost),
    recommendedPrice: round2(recommendedPrice),
    grossProfit: round2(grossProfit),
    grossMarginPct: round2(targetGrossMarginPct),
    impliedMarkupPct: round2(impliedMarkupPct),
    depositDue: round2(depositDue),
    balanceOnCompletion: round2(recommendedPrice - depositDue),
  };
}

export function buildCustomerQuoteEmail({
  businessName,
  ownerName,
  customerName,
  jobTitle,
  scopeBullets = [],
  quote,
  validDays = 14,
}) {
  const bullets = scopeBullets.map((item) => `- ${item}`).join("\n");
  return [
    `Subject: Estimate for ${jobTitle} — ${businessName}`,
    "",
    `Hi ${customerName},`,
    "",
    `Thanks for having us look at ${jobTitle}. Here is your plain-English estimate:`,
    "",
    "What is included:",
    bullets || "- Complete labor, materials, and cleanup per site walk",
    "",
    `Total Estimate: $${quote.recommendedPrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
    `Deposit to Schedule: $${quote.depositDue.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
    `Balance on Completion: $${quote.balanceOnCompletion.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
    "",
    `This estimate is valid for ${validDays} days. Reply "Approved" or call me directly if you would like to lock in a day on our schedule—no pressure either way.`,
    "",
    "Best,",
    ownerName,
    businessName,
  ].join("\n");
}
