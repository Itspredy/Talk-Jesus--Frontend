import { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Copy } from "@/components/ui";
import { colors } from "@/components/theme";
import { commit, useAppStore } from "@/state/app-store";
import { routeForDraft, routeForStep } from "@/state/onboarding-routes";

/** Compatibility entry for links created before onboarding became separate routes. */
export default function OnboardingEntry() {
  const { data } = useAppStore();
  const started = useRef(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!data.onboardingSeen) {
      router.replace(routeForDraft(data.onboardingDraft));
      return;
    }
    void commit((current) => ({
      ...current,
      onboardingDraft: {
        ...current.onboardingDraft,
        step: 0,
        benefitSeen: false,
      },
    }))
      .then(() => router.replace(routeForStep(1)))
      .catch(() => setFailed(true));
  }, [data.onboardingSeen, data.onboardingDraft, attempt]);

  if (!failed) return null;
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <Copy style={{ textAlign: "center", color: colors.ink }}>
        Your introduction could not be opened. Please try again.
      </Copy>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          started.current = false;
          setFailed(false);
          setAttempt(value => value + 1);
        }}
        style={{ padding: 16 }}
      >
        <Copy style={{ color: colors.blueDark }}>Try again</Copy>
      </Pressable>
    </View>
  );
}
