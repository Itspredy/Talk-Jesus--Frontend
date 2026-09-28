import { Image } from "expo-image";
import { View } from "react-native";
import { Copy } from "@/components/ui";
import { art, colors, fonts } from "@/components/theme";
import { OnboardingIcon, PaperCard } from "@/components/onboarding-ui";
import { Heading } from "@/components/onboarding/shared";
import { OnboardingFlow } from "@/components/onboarding/flow";

const muted = colors.soft;

function ScreenContent() {
  return (
    <>
      <Heading
        tag="Here for your everyday moments"
        title={"Talk. Pray.\nReflect."}
        copy="A place to share your thoughts and find words for a prayer."
        centered
        titleSize={54}
        copyMaxWidth={290}
      />
      <View style={{ marginBottom: 18, paddingHorizontal: 4 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Image
            source={art.avatar}
            style={{
              width: 84,
              height: 84,
              borderRadius: 42,
              borderWidth: 2,
              borderColor: "#d8a650",
            }}
          />
          <PaperCard
            style={{
              flex: 1,
              minHeight: 94,
              paddingVertical: 21,
              paddingHorizontal: 20,
              alignItems: "center",
            }}
          >
            <Copy
              style={{
                fontFamily: fonts.display,
                fontSize: 25,
                lineHeight: 27,
                textAlign: "center",
              }}
            >
              What’s on your mind today?
            </Copy>
          </PaperCard>
        </View>
        <PaperCard
          blue
          style={{
            alignSelf: "flex-end",
            width: "77%",
            minHeight: 88,
            marginTop: 8,
            paddingVertical: 22,
            paddingHorizontal: 23,
            alignItems: "center",
          }}
        >
          <Copy
            style={{
              fontSize: 16,
              lineHeight: 22,
              color: "#225c8a",
              textAlign: "center",
            }}
          >
            I could use a moment of peace.
          </Copy>
        </PaperCard>
      </View>
      <View style={{ marginVertical: 9 }}>
        {[
          [
            "Talk things through",
            "Talk about your day",
            "Put what’s on your mind into words.",
          ],
          [
            "Make time for prayer",
            "Find words for a prayer",
            "Ask for help getting started.",
          ],
          [
            "Reflect",
            "Take a moment to reflect",
            "Explore a thoughtful question.",
          ],
        ].map(([icon, title, copy], index) => (
          <View
            key={title}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 13,
              paddingVertical: 16,
              borderTopWidth: index === 0 ? 0 : 1,
              borderTopColor: colors.line,
            }}
          >
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 13,
                backgroundColor: index === 0 ? "#e5f1fa" : "#f7ead2",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <OnboardingIcon
                label={icon}
                size={31}
                color={index === 0 ? colors.blueDark : "#a16e25"}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Copy
                style={{
                  fontFamily: fonts.display,
                  fontSize: 23,
                  lineHeight: 25,
                }}
              >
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
    </>
  );
}

export default function Screen() {
  return <OnboardingFlow screen={16} Content={ScreenContent} />;
}
