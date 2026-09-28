import { QuestionScreen } from "@/components/onboarding/question-screen";
import { OnboardingFlow } from "@/components/onboarding/flow";

function ScreenContent() {
  return <QuestionScreen />;
}

export default function Screen() {
  return <OnboardingFlow screen={4} Content={ScreenContent} />;
}
