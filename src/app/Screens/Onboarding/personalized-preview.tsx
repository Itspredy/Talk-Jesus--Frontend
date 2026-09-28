import { View } from "react-native";
import { PreviewChat } from "@/components/onboarding-ui";
import { Heading } from "@/components/onboarding/shared";
import {
  OnboardingFlow,
  useOnboardingScreen,
} from "@/components/onboarding/flow";

function ScreenContent() {
  const { plan, name } = useOnboardingScreen();
  return (
    <>
      <Heading
        tag="A rhythm of your own"
        title={
          name
            ? `Build a rhythm that feels like yours, ${name}.`
            : "Build a rhythm that feels like yours."
        }
        copy="One conversation at a time."
        centered
      />
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        <PreviewChat
          mode="home"
          name={name}
          opener={plan.opener}
          style={plan.style}
        />
      </View>
    </>
  );
}

export default function Screen() {
  return <OnboardingFlow screen={15} Content={ScreenContent} />;
}
