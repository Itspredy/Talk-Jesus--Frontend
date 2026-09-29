import { TextInput } from "react-native";
import { Copy } from "@/components/ui";
import { colors, fonts } from "@/components/theme";
import { Heading } from "@/components/onboarding/shared";
import {
  OnboardingFlow,
  useOnboardingScreen,
} from "@/components/onboarding/flow";

const muted = colors.soft;

function ScreenContent() {
  const { draft, answer } = useOnboardingScreen();
  return (
    <>
      <Heading
        tag="Make this space yours"
        title="What should we call you?"
        copy="A first name or nickname is enough. This is optional."
      />
      <Copy style={{ fontSize: 12, marginBottom: 9 }}>Your name</Copy>
      <TextInput
        accessibilityLabel="Your name"
        value={draft.answers.name || ""}
        onChangeText={(value) => answer("name", value.slice(0, 40))}
        maxLength={40}
        placeholder="Your first name"
        autoComplete="given-name"
        style={{
          borderWidth: 1,
          borderColor: "#d9cab6",
          borderRadius: 13,
          padding: 18,
          backgroundColor: "#fffdf6",
          fontFamily: fonts.body,
          color: colors.ink,
          fontSize: 18,
        }}
      />
      <Copy
        style={{
          fontSize: 10,
          lineHeight: 16,
          textAlign: "center",
          color: muted,
          marginTop: 14,
        }}
      >
        Answers stay on this device. You can clear them with Start again.
      </Copy>
    </>
  );
}

export default function Screen() {
  return <OnboardingFlow screen={6} Content={ScreenContent} />;
}
