import { colors, fonts } from "@/components/theme";
import { View } from "react-native";
import { Copy } from "@/components/ui";
import { GraphIllustration, PaperCard } from "@/components/onboarding-ui";
import { Heading } from "@/components/onboarding/shared";
import { OnboardingFlow } from "@/components/onboarding/flow";

const muted = colors.soft;

function ScreenContent() {
  return (
    <>
      <Heading
        tag="A little time, each day"
        title={"Make prayer part\nof your day."}
        copy="A regular prayer time gives you a moment to pause, even on busy days."
      />
      <View
        style={{
          borderRadius: 18,
          backgroundColor: "#e9f2f8",
          padding: 16,
        }}
      >
        <Copy style={{ fontSize: 11, color: muted }}>
          A regular prayer time No set time
        </Copy>
        <GraphIllustration />
        <Copy style={{ textAlign: "center", fontSize: 10, color: muted }}>
          Illustration of a routine · not measured results
        </Copy>
      </View>
      <PaperCard style={{ marginTop: 16 }}>
        <Copy style={{ fontFamily: fonts.semibold, fontSize: 15 }}>
          A moment you can return to.
        </Copy>
        <Copy style={{ fontSize: 13, lineHeight: 21 }}>
          Pick a time that suits you. Use it to talk about your day, pray, or
          think things through.
        </Copy>
      </PaperCard>
    </>
  );
}

export default function Screen() {
  return <OnboardingFlow screen={5} Content={ScreenContent} />;
}
