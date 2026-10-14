// The browser version is a preview; native purchases are available on iOS builds.
import type { PurchasesOffering } from "react-native-purchases";
export const PRO_ENTITLEMENT = "talkjesus_pro";
export type OnboardingPaywallResult = "access" | "dismissed";

export async function initializeRevenueCat(): Promise<void> {}

export async function hasSubscriptionAccess(): Promise<boolean> {
  throw new Error("Subscriptions are available in the iPhone app.");
}
export function subscribeCustomerInfo(_listener: (active: boolean) => void): () => void { return () => undefined; }

export async function getOnboardingOffering(): Promise<PurchasesOffering> {
  throw new Error("Subscriptions are available in the iPhone app.");
}

export async function presentOnboardingPaywall(): Promise<OnboardingPaywallResult> {
  return "dismissed";
}

export async function restoreSubscription(): Promise<boolean> {
  return false;
}

export async function openCustomerCenter(): Promise<void> {
  throw new Error("Subscription management is available in the iPhone app.");
}
