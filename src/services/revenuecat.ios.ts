import Purchases, { LOG_LEVEL, type CustomerInfo } from "react-native-purchases";
import RevenueCatUI, { PAYWALL_RESULT } from "react-native-purchases-ui";

export const PRO_ENTITLEMENT = "talkjesus_pro";

let configuration: Promise<void> | null = null;

export function initializeRevenueCat(): Promise<void> {
  if (configuration) return configuration;
  configuration = (async () => {
    const apiKey = __DEV__
      ? process.env.EXPO_PUBLIC_REVENUECAT_TEST_API_KEY
      : process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY;
    if (!apiKey || (!__DEV__ && apiKey.startsWith("test_"))) {
      throw new Error("RevenueCat is not configured for this build.");
    }
    if (!(await Purchases.isConfigured())) {
      Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.ERROR);
      Purchases.configure({ apiKey });
    }
  })().catch((error) => {
    configuration = null;
    throw error;
  });
  return configuration;
}

export async function getCustomerInfo(): Promise<CustomerInfo> {
  await initializeRevenueCat();
  return Purchases.getCustomerInfo();
}

export function hasProEntitlement(customerInfo: CustomerInfo): boolean {
  return Boolean(customerInfo.entitlements.active[PRO_ENTITLEMENT]);
}

export async function hasSubscriptionAccess(): Promise<boolean> {
  return hasProEntitlement(await getCustomerInfo());
}

export function subscribeCustomerInfo(listener: (active: boolean) => void): () => void {
  const callback = (info: CustomerInfo) => listener(hasProEntitlement(info));
  Purchases.addCustomerInfoUpdateListener(callback);
  return () => { Purchases.removeCustomerInfoUpdateListener(callback); };
}

export async function getOnboardingOffering() {
  await initializeRevenueCat();
  const offerings = await Purchases.getOfferings();
  if (!offerings.current) {
    throw new Error("The subscription offering is not available yet. Try again later.");
  }
  return offerings.current;
}

export type OnboardingPaywallResult = "access" | "dismissed";

export async function presentOnboardingPaywall(): Promise<OnboardingPaywallResult> {
  await initializeRevenueCat();
  if (hasProEntitlement(await Purchases.getCustomerInfo())) return "access";
  const offerings = await Purchases.getOfferings();
  if (!offerings.current) {
    throw new Error("The subscription offering is not available yet. Try again later.");
  }
  const result = await RevenueCatUI.presentPaywall({ offering: offerings.current });
  if (result === PAYWALL_RESULT.CANCELLED) return "dismissed";
  if (result === PAYWALL_RESULT.PURCHASED || result === PAYWALL_RESULT.RESTORED) {
    if (hasProEntitlement(await Purchases.getCustomerInfo())) return "access";
    throw new Error("Your purchase was received, but access is not active yet. Try Restore purchases.");
  }
  throw new Error("The subscription options could not be shown. Please try again.");
}

export async function restoreSubscription(): Promise<boolean> {
  await initializeRevenueCat();
  return hasProEntitlement(await Purchases.restorePurchases());
}

export async function openCustomerCenter(): Promise<void> {
  await initializeRevenueCat();
  await RevenueCatUI.presentCustomerCenter();
}
