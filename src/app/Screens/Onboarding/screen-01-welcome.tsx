import { useEffect, useRef, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { commit } from "@/state/app-store";
import { Pressable, View } from "react-native";
import { Copy } from "@/components/ui";
import { colors } from "@/components/theme";
import { PreviewChat } from "@/components/onboarding-ui";
import { Heading } from "@/components/onboarding/shared";
import { OnboardingFlow } from "@/components/onboarding/flow";

function ScreenContent() {
  return (
    <>
      <Heading
        tag="Talk to Jesus"
        title={"A quiet moment\nfor your heart."}
        copy="A place to talk, pray, and find peace."
        centered
      />
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        <PreviewChat />
      </View>
    </>
  );
}

export default function Screen() {
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  const started = useRef(false);
  const [ready, setReady] = useState(replay !== "1");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (replay !== "1" || started.current) return;
    started.current = true;
    void commit((data) => ({
      ...data,
      onboardingDraft: { ...data.onboardingDraft, step: 0, benefitSeen: false },
    }))
      .then(() => setReady(true))
      .catch(() => setFailed(true));
  }, [replay, failed]);
  if (failed)
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <Copy style={{ textAlign: "center" }}>
          Your introduction could not be opened. Please try again.
        </Copy>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            started.current = false;
            setFailed(false);
          }}
          style={{ padding: 16 }}
        >
          <Copy style={{ color: colors.blueDark }}>Try again</Copy>
        </Pressable>
      </View>
    );
  if (!ready) return null;
  return <OnboardingFlow screen={1} Content={ScreenContent} />;
}
