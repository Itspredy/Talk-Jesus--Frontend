import { Pressable, View } from "react-native";
import { Copy } from "@/components/ui";
import { colors, fonts } from "@/components/theme";
import { OnboardingIcon, PaperCard } from "@/components/onboarding-ui";
import { planRows } from "@/state/onboarding-flow";
import { Heading, TextAction } from "@/components/onboarding/shared";
import {
  OnboardingFlow,
  useOnboardingScreen,
} from "@/components/onboarding/flow";

const muted = colors.soft;

function ScreenContent() {
  const { draft, plan, name, expanded, setExpanded, restart, exportPath } =
    useOnboardingScreen();
  return (
    <>
      <Heading
        tag="Made around your answers"
        title={name ? `${name}, here’s your plan.` : "Here’s your plan."}
        copy="Three simple steps to help you get started."
      />
      <View
        style={{
          borderWidth: 1,
          borderColor: "#e3d3bd",
          borderRadius: 14,
          padding: 17,
          marginTop: 2,
        }}
      >
        {planRows(plan).map(([title, copy, icon], index) => (
          <View
            key={index}
            style={{
              flexDirection: "row",
              gap: 12,
              paddingVertical: 13,
              borderTopWidth: index ? 1 : 0,
              borderColor: colors.line,
            }}
          >
            <OnboardingIcon label={icon} size={26} color={colors.gold} />
            <View style={{ flex: 1 }}>
              <Copy style={{ fontSize: 13, fontFamily: fonts.semibold }}>
                {title}
              </Copy>
              <Copy
                style={{
                  fontSize: 11,
                  lineHeight: 17,
                  color: muted,
                  marginTop: 4,
                }}
              >
                {copy}
              </Copy>
            </View>
          </View>
        ))}
      </View>
      <PaperCard style={{ marginTop: 16 }}>
        <Copy
          style={{
            fontSize: 9,
            color: colors.blueDark,
            letterSpacing: 1,
          }}
        >
          YOUR FIRST MESSAGE TO JESUS
        </Copy>
        <Copy
          style={{
            fontFamily: fonts.display,
            fontSize: 22,
            lineHeight: 28,
            marginTop: 10,
          }}
        >
          “{plan.opener}”
        </Copy>
      </PaperCard>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded(!expanded)}
        style={{ paddingVertical: 14 }}
      >
        <Copy style={{ fontSize: 11, color: muted }}>
          View the answers behind your plan {expanded ? "⌃" : "⌄"}
        </Copy>
      </Pressable>
      {expanded && (
        <>
          {[
            ["Name", name || "Not shared"],
            ["Gender", draft.answers.gender || "Not shared"],
            ["Age range", draft.answers.age || "Not shared"],
            ["Goal", plan.goal],
            ["Concern", plan.concern],
            ["Time of day", draft.answers.when || "Flexible"],
            ["Reflection style", plan.style],
            ["Preferred prayer time", plan.time],
          ].map(([key, value]) => (
            <View
              key={key}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 12,
                borderBottomWidth: 1,
                borderColor: colors.line,
                paddingVertical: 10,
              }}
            >
              <Copy style={{ color: muted, fontSize: 11 }}>{key}</Copy>
              <Copy style={{ flex: 1, textAlign: "right", fontSize: 11 }}>
                {value}
              </Copy>
            </View>
          ))}
          <Copy
            style={{
              fontSize: 10,
              lineHeight: 16,
              color: muted,
              marginTop: 14,
            }}
          >
            This is a suggested routine. Scheduled reminders are not connected.
            Age and gender do not change the routine.
          </Copy>
        </>
      )}
      <TextAction
        label="Save my starting path"
        onPress={() => {
          void exportPath();
        }}
      />
      <TextAction label="Start again" onPress={restart} />
    </>
  );
}

export default function Screen() {
  return <OnboardingFlow screen={12} Content={ScreenContent} />;
}
