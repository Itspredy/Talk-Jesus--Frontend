import type { OnboardingDraft } from "./model";
import { visibleStep } from "./onboarding-flow";

export const ONBOARDING_ROUTES = [
  "/Screens/Onboarding",
  "/Screens/Onboarding/goal",
  "/Screens/Onboarding/gender",
  "/Screens/Onboarding/age",
  "/Screens/Onboarding/prayer-illustration",
  "/Screens/Onboarding/name",
  "/Screens/Onboarding/concern",
  "/Screens/Onboarding/prayer-rhythm",
  "/Screens/Onboarding/conversation-style",
  "/Screens/Onboarding/prayer-time",
  "/Screens/Onboarding/preparing-plan",
  "/Screens/Onboarding/your-plan",
  "/Screens/Onboarding/shared-moments",
  "/Screens/Onboarding/calm-preview",
  "/Screens/Onboarding/personalized-preview",
  "/Screens/Onboarding/benefits",
] as const;

export function routeForStep(step: number) {
  return ONBOARDING_ROUTES[Math.max(0, Math.min(15, step - 1))];
}

export function routeForDraft(draft: OnboardingDraft) {
  return routeForStep(visibleStep(draft));
}
