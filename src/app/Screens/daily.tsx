import { ScrollView, View, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomNav, Button, Copy } from "@/components/ui";
import { WebStatus } from "@/components/web-status";
import { art, colors, fonts } from "@/components/theme";
import { useFeedback } from "@/components/feedback";
import {
  commit,
  openConversation,
  setDraft,
  useAppStore,
} from "@/state/app-store";
export default function Daily() {
  const { data } = useAppStore();
  const { toast } = useFeedback();
  const inset = useSafeAreaInsets();
  async function talk() {
    try {
      const id = await openConversation();
      await setDraft(id, "Can we talk about Psalm 34:18?");
      router.push("/Screens/chat");
    } catch (error) {
      toast(
        error instanceof Error
          ? error.message
          : "Your reflection could not be opened.",
      );
    }
  }
  async function save() {
    const saved = !data.verseSaved;
    try {
      await commit((current) => ({ ...current, verseSaved: saved }));
      toast(saved ? "Verse saved" : "Verse removed from saved");
    } catch {
      toast("The verse preference could not be saved.");
    }
  }
  async function share() {
    try {
      const copied = await Clipboard.setStringAsync(
        "Lord, meet me where I am today. Give me courage, patience, and wisdom for the next faithful step. Amen.",
      );
      if (!copied) throw new Error("Clipboard write was not accepted.");
      toast("Prayer copied");
    } catch {
      toast("Prayer could not be copied. Please try again.");
    }
  }
  return (
    <View style={{ flex: 1, backgroundColor: colors.plain }}>
      <WebStatus />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 4,
          paddingBottom: 110 + inset.bottom,
        }}
      >
        <Copy
          accessibilityRole="header"
          style={{
            fontFamily: fonts.display,
            fontSize: 34,
            marginTop: 4,
            marginBottom: 18,
          }}
        >
          Daily
        </Copy>
        <View style={s.hero}>
          <Image
            source={art.sunrise}
            contentFit="cover"
            contentPosition={{ left: "50%", top: "55%" }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={["transparent", "rgba(33,23,16,.82)"]}
            locations={[0.34, 1]}
            style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}
          />
          <Copy
            style={{
              fontFamily: fonts.display,
              fontSize: 28,
              color: "#fff",
              marginBottom: 7,
            }}
          >
            The Lord is close
          </Copy>
          <Copy
            selectable
            style={{
              fontFamily: fonts.serif,
              fontSize: 15,
              lineHeight: 22,
              color: "#fff",
            }}
          >
            “The Lord is close to the brokenhearted and saves those who are
            crushed in spirit.”
          </Copy>
          <Copy style={{ marginTop: 8, fontSize: 12, color: "#f0cf92" }}>
            Psalm 34:18
          </Copy>
        </View>
        <View style={s.section}>
          <Copy style={s.heading}>Daily reflection</Copy>
          <Copy style={s.body}>
            You do not need to have every answer today. Make room for one honest
            breath, one small prayer, and one gentle next step.
          </Copy>
          <View style={s.actions}>
            <Button
              icon="message-circle"
              iconSize={24}
              textStyle={s.actionText}
              style={s.action}
              onPress={() => void talk()}
            >
              Talk about it
            </Button>
            <Button
              icon="bookmark"
              iconSize={24}
              textStyle={s.actionText}
              secondary
              style={[s.action, s.secondaryAction]}
              onPress={() => void save()}
            >
              {data.verseSaved ? "Saved" : "Save"}
            </Button>
          </View>
        </View>
        <View style={s.section}>
          <Copy style={s.heading}>Prayer of the day</Copy>
          <Copy selectable style={s.body}>
            Lord, meet me where I am today. Give me courage for what I can
            change, patience for what I cannot, and wisdom to know the next
            faithful step. Amen.
          </Copy>
          <View style={s.actions}>
            <Button
              icon="share-2"
              iconSize={24}
              textStyle={s.actionText}
              secondary
              style={[s.action, s.secondaryAction]}
              onPress={() => void share()}
            >
              Share prayer
            </Button>
          </View>
        </View>
        <View style={s.future}>
          <Copy style={s.badge}>More coming soon</Copy>
          <Copy style={[s.heading, { fontSize: 20, marginBottom: 0 }]}>
            Your daily rhythm is just getting started.
          </Copy>
          <Copy style={[s.body, { color: "#706359", marginTop: 7 }]}>
            Future updates will bring gentle reminders, saved reflections, and
            more ways to return to what matters.
          </Copy>
          <View style={{ gap: 9, marginVertical: 15 }}>
            {[
              "Daily reminders",
              "Saved reflections",
              "Guided prayer moments",
            ].map((label) => (
              <View
                key={label}
                style={{ flexDirection: "row", alignItems: "center", gap: 9 }}
              >
                <View style={s.check}>
                  <Copy style={{ color: "#4f8cc2", fontSize: 11 }}>✓</Copy>
                </View>
                <Copy style={{ color: "#5f534a", fontSize: 12 }}>{label}</Copy>
              </View>
            ))}
          </View>
          <Button onPress={() => router.push("/Screens/coming-soon")}>
            {"Explore what's coming"}
          </Button>
        </View>
      </ScrollView>
      <BottomNav />
    </View>
  );
}
const s = StyleSheet.create({
  hero: {
    marginHorizontal: -18,
    marginBottom: 14,
    minHeight: 320,
    paddingTop: 210,
    paddingHorizontal: 18,
    paddingBottom: 18,
    overflow: "hidden",
  },
  section: {
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  heading: {
    fontFamily: fonts.serif,
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 7,
  },
  body: { color: "#5f534a", fontSize: 13, lineHeight: 20 },
  actions: { flexDirection: "row", gap: 8, marginTop: 13 },
  action: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.blueDark,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  secondaryAction: { backgroundColor: "#fff", borderColor: colors.line },
  actionText: { fontFamily: fonts.body, fontSize: 16 },
  future: {
    marginTop: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    padding: 19,
    backgroundColor: "rgba(255,253,248,.86)",
    boxShadow: "0 8px 24px rgba(67,47,29,.06)",
  },
  check: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(79,140,194,.12)",
  },
  badge: {
    alignSelf: "flex-start",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    borderWidth: 1,
    borderColor: "rgba(155,118,69,.20)",
    fontFamily: fonts.bold,
    color: "#916b3a",
    backgroundColor: "#fbefd9",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 12,
  },
});
