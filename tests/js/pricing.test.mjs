import test from "node:test";
import assert from "node:assert/strict";
import {
  ADDONS,
  PLANS,
  addonCost,
  annualTotal,
  monthlyPrice,
  monthlyTotal,
} from "../../site/js/pricing.js";

test("monthly billing returns the list price", () => {
  assert.equal(monthlyPrice("starter"), 89);
  assert.equal(monthlyPrice("momentum"), 199);
  assert.equal(monthlyPrice("executive"), 449);
});

test("annual billing applies the 15 percent discount", () => {
  assert.equal(monthlyPrice("starter", "annual"), 75.65);
  assert.equal(monthlyPrice("momentum", "annual"), 169.15);
  assert.equal(monthlyPrice("executive", "annual"), 381.65);
});

test("an unknown plan throws instead of returning a price", () => {
  assert.throws(() => monthlyPrice("deluxe"), RangeError);
});

test("add-ons sum and ignore unknown keys", () => {
  assert.equal(addonCost([]), 0);
  assert.equal(addonCost(["resume", "mock"]), 128);
  assert.equal(addonCost(["resume", "mystery"]), 49);
});

test("monthly total combines the plan and the add-ons", () => {
  assert.equal(monthlyTotal("momentum", "annual", ["mock"]), 248.15);
  assert.equal(monthlyTotal("executive"), 449);
  assert.equal(monthlyTotal("starter", "monthly", ["resume", "mock"]), 217);
});

test("annual total multiplies the monthly total by twelve", () => {
  assert.equal(annualTotal("starter", "monthly", []), 1068);
  assert.equal(annualTotal("starter", "annual", []), 907.8);
});

test("every plan has a positive price and at least one session", () => {
  for (const [key, plan] of Object.entries(PLANS)) {
    assert.ok(plan.monthly > 0, `${key} price`);
    assert.ok(plan.sessions >= 1, `${key} sessions`);
  }
});

test("billing defaults to monthly when omitted", () => {
  assert.equal(monthlyPrice("momentum"), monthlyPrice("momentum", "monthly"));
  assert.notEqual(monthlyPrice("momentum"), monthlyPrice("momentum", "annual"));
});

test("the add-on catalogue is exactly the two documented add-ons", () => {
  assert.deepEqual(Object.keys(ADDONS).sort(), ["mock", "resume"]);
});
