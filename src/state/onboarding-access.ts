import { hasSubscriptionAccess } from "@/services/revenuecat";
import { commit } from "./app-store";
import { buildPlan } from "./onboarding-flow";

export async function completePaidOnboarding() {
  if (!(await hasSubscriptionAccess())) {
    throw new Error("An active subscription or trial is required to continue.");
  }
  await commit(
    (data) => ({
      ...data,
      onboardingSeen: true,
      onboardingDraft: {
        ...data.onboardingDraft,
        plan:
          data.onboardingDraft.plan || buildPlan(data.onboardingDraft.answers),
      },
      settings: {
        ...data.settings,
        reminderTime: data.onboardingDraft.answers.time || "20:30",
      },
    }),
    { optimistic: false },
  );
}
