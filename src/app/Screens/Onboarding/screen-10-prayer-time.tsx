import { Image } from "expo-image";
import { Pressable, View } from "react-native";
import { Copy } from "@/components/ui";
import { art, colors, fonts } from "@/components/theme";
import { OnboardingIcon, PaperCard } from "@/components/onboarding-ui";
import { OnboardingTimePicker } from "@/components/onboarding-time-picker";
import { formatPrayerTime } from "@/state/onboarding-flow";
import { Heading } from "@/components/onboarding/shared";
import {
  OnboardingFlow,
  useOnboardingScreen,
} from "@/components/onboarding/flow";

const muted = colors.soft;

function ScreenContent() {
  const { draft, name, answer } = useOnboardingScreen();
  return (
    <>
      <Heading
        tag="Your daily prayer time"
        title={"Make a little time\nfor prayer."}
        copy="Choose when you’d like to pause and pray each day."
      />
      <PaperCard style={{ alignItems: "center", padding: 21 }}>
        <OnboardingIcon
          label={
            Number((draft.answers.time || "20:30").slice(0, 2)) < 12
              ? "When I wake up"
              : Number((draft.answers.time || "20:30").slice(0, 2)) < 18
                ? "During the day"
                : "At night"
          }
          size={40}
          color={colors.gold}
        />
        <Copy
          style={{
            fontFamily: fonts.display,
            fontSize: 26,
            marginTop: 8,
            marginBottom: 11,
          }}
        >
          Your prayer time
        </Copy>
        <OnboardingTimePicker
          value={draft.answers.time || "20:30"}
          onChange={(value) => answer("time", value)}
        />
        <Copy style={{ fontSize: 13, color: muted, marginTop: 8 }}>
          Every day
        </Copy>
        <Copy
          style={{
            fontSize: 11,
            color: muted,
            alignSelf: "flex-start",
            marginTop: 16,
          }}
        >
          Quick choices
        </Copy>
        <View style={{ flexDirection: "row", gap: 5, marginTop: 7 }}>
          {[
            ["Morning", "08:00"],
            ["Afternoon", "14:00"],
            ["Evening", "20:30"],
          ].map(([label, value]) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{
                selected: (draft.answers.time || "20:30") === value,
              }}
              onPress={() => answer("time", value)}
              style={{
                borderWidth: 1,
                borderColor:
                  (draft.answers.time || "20:30") === value
                    ? colors.blueDark
                    : "#d8c9b3",
                borderRadius: 12,
                padding: 9,
                flex: 1,
                alignItems: "center",
              }}
            >
              <Copy style={{ fontSize: 10 }}>{label}</Copy>
            </Pressable>
          ))}
        </View>
      </PaperCard>
      <Copy
        style={{
          textAlign: "center",
          fontSize: 11,
          color: muted,
          marginTop: 18,
          marginBottom: 10,
        }}
      >
        A reminder could look like this
      </Copy>
      <View
        style={{
          backgroundColor: "#f1ebe3",
          borderRadius: 16,
          padding: 13,
          flexDirection: "row",
          gap: 10,
        }}
      >
        <Image
          source={art.avatar}
          style={{ width: 34, height: 34, borderRadius: 7 }}
        />
        <View style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Copy style={{ fontSize: 11, fontFamily: fonts.semibold }}>
              Talk to Jesus
            </Copy>
            <Copy style={{ fontSize: 10, color: muted }}>
              {formatPrayerTime(draft.answers.time || "20:30")}
            </Copy>
          </View>
          <Copy style={{ fontSize: 12, fontFamily: fonts.semibold }}>
            {name ? `Time for a prayer, ${name}.` : "Time for a prayer."}
          </Copy>
          <Copy style={{ fontSize: 11, color: muted }}>
            Take a moment to share what’s on your heart.
          </Copy>
        </View>
      </View>
      <Copy
        style={{ textAlign: "center", fontSize: 11, color: muted, marginTop: 10 }}
      >
        Your time is saved as a preference. Reminders are coming soon; no
        notification permission is requested.
      </Copy>
    </>
  );
}

export default function Screen() {
  return <OnboardingFlow screen={10} Content={ScreenContent} />;
}
