import { View } from "react-native";
import { PreviewChat } from "@/components/onboarding-ui";
import { Heading } from "@/components/onboarding/shared";
import { OnboardingFlow } from "@/components/onboarding/flow";

function ScreenContent() {
  return (
    <>
      <Heading
        tag="A moment of calm"
        title="Turn a busy evening into a moment to reflect."
        copy="Put words to what is on your mind."
        centered
      />
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        <PreviewChat />
      </View>
    </>
  );
}

export default function Screen() {
  return <OnboardingFlow screen={14} Content={ScreenContent} />;
}
