import { Platform, Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { BottomNav, Copy, IconButton, Scene, styles } from "@/components/ui";
import { fonts, colors } from "@/components/theme";
import { useFeedback } from "@/components/feedback";
import { openConversation } from "@/state/app-store";
import { WebStatus } from "@/components/web-status";
import { ReferenceIcon } from "@/components/reference-icon";
export default function Home() {
  const { show, toast } = useFeedback();
  const { width, height } = useWindowDimensions();
  const inset = useSafeAreaInsets();
  const bottomClearance = styles.nav.height + 10 + Math.max(inset.bottom, 12) + 12;
  const compact = height <= 760;
  const titleSize = compact ? 40 : Math.min(58, Math.max(42, width * 0.12));
  async function chat() {
    try {
      await openConversation();
      router.push("/Screens/chat");
    } catch {
      toast("Your conversation could not be saved. Please try again.");
    }
  }
  return (
    <Scene>
      <WebStatus light />
      <View
        style={{
          paddingHorizontal: 18,
          paddingTop: 2 + (Platform.OS === "web" ? 0 : inset.top),
          paddingBottom: 8,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <IconButton
          name="menu"
          label="Open menu"
          onPress={() =>
            show({
              title: "Talk to Jesus",
              sheet: true,
              actions: [
                {
                  label: "Continue conversation",
                  icon: "message-circle",
                  run: () => {
                    void chat();
                  },
                },
                {
                  label: "Today's reflection",
                  icon: "book-open",
                  run: () => router.push("/Screens/daily"),
                },
                {
                  label: "Settings",
                  icon: "settings",
                  run: () => router.push("/Screens/settings"),
                },
                {
                  label: "Coming Soon",
                  icon: "sun",
                  run: () => router.push("/Screens/coming-soon"),
                },
              ],
            })
          }
        />
        <IconButton
          name="bell"
          label="Notifications"
          onPress={() => toast("Your daily reflection is ready")}
        />
      </View>
      <View
        style={{
          flexShrink: 0,
          alignItems: "center",
          paddingHorizontal: 18,
        }}
      >
        <Copy style={{ color: "#7a5c38", fontFamily: fonts.bold }}>
          Good morning
        </Copy>
        <Copy
          accessibilityRole="header"
          style={{
            textAlign: "center",
            fontFamily: fonts.display,
            fontSize: titleSize,
            lineHeight: titleSize * 0.96,
            marginTop: compact ? 5 : 10,
          }}
        >
          I’m here{"\n"}for you,{" "}
          <Copy
            style={{
              fontFamily: fonts.display,
              fontSize: titleSize,
              color: colors.gold,
            }}
          >
            always.
          </Copy>
        </Copy>
        <Copy
          style={{
            textAlign: "center",
            color: "#6e5a49",
            maxWidth: 310,
            fontSize: compact ? 13 : 15,
            lineHeight: 22,
            marginTop: 12,
          }}
        >
          Talk, pray, or simply pause. This is a peaceful place for whatever is
          on your heart.
        </Copy>
      </View>
      <ScrollView
        style={{ flex: 1, minHeight: 0, marginBottom: bottomClearance }}
        bounces={false}
        alwaysBounceVertical={false}
        overScrollMode="never"
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: "center",
          paddingHorizontal: 18,
        }}
      >
        <View style={{ flexGrow: 1, flexShrink: 1, minHeight: 16 }} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Talk to Jesus, Start a conversation"
          onPress={() => {
            void chat();
          }}
          style={{
            width: "92%",
            flexShrink: 0,
            maxWidth: 320,
            borderRadius: 36,
            overflow: "hidden",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,.64)",
            boxShadow: "0 12px 26px rgba(40,91,135,.32)",
          }}
        >
          <LinearGradient
            colors={["#4d8ec8", "#87bbe1"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              minHeight: compact ? 60 : 70,
              flexDirection: "row",
              gap: 13,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ReferenceIcon name="message-circle-heart" size={26} />
            <View>
              <Copy
                style={{ fontFamily: fonts.bold, fontSize: 19, color: "#fff" }}
              >
                Talk to Jesus
              </Copy>
              <Copy style={{ fontSize: 11, color: "#fff", opacity: 0.9 }}>
                Start a conversation
              </Copy>
            </View>
          </LinearGradient>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Verse of the Day"
          onPress={() => router.push("/Screens/daily")}
          style={{
            width: "100%",
            flexShrink: 0,
            marginTop: 14,
            paddingHorizontal: 16,
            paddingVertical: 15,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,.38)",
            borderRadius: 20,
            backgroundColor: "rgba(45,30,19,.55)",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 7 }}
            >
              <ReferenceIcon name="sparkles" />
              <Copy
                style={{ color: "#fff", fontSize: 12, fontFamily: fonts.bold }}
              >
                Verse of the Day
              </Copy>
            </View>
            <Copy style={{ color: "#fff", fontSize: 12 }}>
              Philippians 4:6-7
            </Copy>
          </View>
          <Copy
            style={{
              color: "#fffdf8",
              fontFamily: fonts.serif,
              fontSize: compact ? 14 : 16,
              lineHeight: (compact ? 14 : 16) * 1.42,
              marginTop: 10,
            }}
          >
            “Do not worry about anything; instead, pray about everything.”
          </Copy>
        </Pressable>
      </ScrollView>
      <BottomNav />
    </Scene>
  );
}
