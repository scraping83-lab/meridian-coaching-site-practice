// Pricing rules for Meridian Coaching. Pure functions, no DOM access, so the
// Node test runner can exercise them directly.

export const PLANS = {
  starter: { label: "Starter", monthly: 89, sessions: 1 },
  momentum: { label: "Momentum", monthly: 199, sessions: 4 },
  executive: { label: "Executive", monthly: 449, sessions: 8 },
};

export const ADDONS = {
  resume: { label: "Resume teardown", price: 49 },
  mock: { label: "Mock interview", price: 79 },
};

export const ANNUAL_DISCOUNT = 0.15;

function planOrThrow(planKey) {
  const plan = PLANS[planKey];
  if (!plan) {
    throw new RangeError(`Unknown plan: ${planKey}`);
  }
  return plan;
}

/** Monthly price for a plan. Annual billing applies the annual discount. */
export function monthlyPrice(planKey, billing = "monthly") {
  const plan = planOrThrow(planKey);
  const base = plan.monthly;
  if (billing === "annual") {
    return round(base * (1 - ANNUAL_DISCOUNT));
  }
  return round(base);
}

/** Sum of the selected add-ons. Unknown add-ons are ignored. */
export function addonCost(addonKeys = []) {
  return round(
    addonKeys
      .filter((key) => key in ADDONS)
      .reduce((sum, key) => sum + ADDONS[key].price, 0),
  );
}

/** Monthly total: plan price plus add-ons. */
export function monthlyTotal(planKey, billing = "monthly", addonKeys = []) {
  return round(monthlyPrice(planKey, billing) + addonCost(addonKeys));
}

/** Amount billed over twelve months at the current monthly total. */
export function annualTotal(planKey, billing = "monthly", addonKeys = []) {
  return round(monthlyTotal(planKey, billing, addonKeys) * 12);
}

function round(value) {
  return Math.round(value * 100) / 100;
}
