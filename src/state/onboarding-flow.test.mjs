import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPlan, visibleStep } from "./onboarding-flow.ts";
import { initialOnboardingDraft } from "./model.ts";

test("the chosen concern and style produce the same first-message rules as the HTML", () => {
  assert.equal(
    buildPlan({ pain: "Feeling lonely", style: "A prayer" }).opener,
    "Help me with feeling lonely through a prayer.",
  );
  assert.equal(
    buildPlan({ pain: "Uncertainty", style: "A question to think about" })
      .opener,
    "Give me a thoughtful question about uncertainty.",
  );
  assert.equal(
    buildPlan({ pain: "Something else" }).opener,
    "I would like to talk through something else. Where can I begin?",
  );
});

test("the benefit screen is sixteenth and the RevenueCat paywall is seventeenth", () => {
  const draft = initialOnboardingDraft();
  assert.equal(visibleStep(draft), 1);
  draft.step = 14;
  assert.equal(visibleStep(draft), 15);
  draft.benefitSeen = true;
  assert.equal(visibleStep(draft), 16);
  draft.step = 15;
  assert.equal(visibleStep(draft), 17);
});
