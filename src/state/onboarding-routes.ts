import type { OnboardingDraft } from "./model";
import { visibleStep } from "./onboarding-flow";

export const ONBOARDING_ROUTES = [
  "/Screens/Onboarding/screen-01-welcome",
  "/Screens/Onboarding/screen-02-goal",
  "/Screens/Onboarding/screen-03-gender",
  "/Screens/Onboarding/screen-04-age",
  "/Screens/Onboarding/screen-05-prayer-illustration",
  "/Screens/Onboarding/screen-06-name",
  "/Screens/Onboarding/screen-07-concern",
  "/Screens/Onboarding/screen-08-prayer-rhythm",
  "/Screens/Onboarding/screen-09-conversation-style",
  "/Screens/Onboarding/screen-10-prayer-time",
  "/Screens/Onboarding/screen-11-preparing-plan",
  "/Screens/Onboarding/screen-12-your-plan",
  "/Screens/Onboarding/screen-13-shared-moments",
  "/Screens/Onboarding/screen-14-calm-preview",
  "/Screens/Onboarding/screen-15-personalized-preview",
  "/Screens/Onboarding/screen-16-benefits",
  "/Screens/Onboarding/screen-17-paywall",
] as const;

export function routeForStep(step: number) {
  return ONBOARDING_ROUTES[Math.max(0, Math.min(16, step - 1))];
}

export function routeForDraft(draft: OnboardingDraft) {
  return routeForStep(visibleStep(draft));
}
