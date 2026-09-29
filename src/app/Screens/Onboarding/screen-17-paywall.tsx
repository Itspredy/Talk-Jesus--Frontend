import { OnboardingFlow, useOnboardingScreen } from "@/components/onboarding/flow";
import { OnboardingPaywall } from "@/components/onboarding-paywall";

function ScreenContent() {
  const { finish } = useOnboardingScreen();
  return <OnboardingPaywall onContinue={finish} />;
}

export default function Screen() {
  return <OnboardingFlow screen={17} Content={ScreenContent} />;
}
