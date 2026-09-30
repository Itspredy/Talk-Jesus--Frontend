import { ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomNav, Button, Copy, Icon, IconButton } from "@/components/ui";
import { WebStatus } from "@/components/web-status";
import { colors, fonts } from "@/components/theme";

export default function ComingSoon() {
  const inset = useSafeAreaInsets();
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
        <IconButton
          name="chevron-left"
          label="Back to home"
          onPress={() => router.replace("/Screens/Home")}
        />
        <Copy accessibilityRole="header" style={s.title}>
          Coming Soon
        </Copy>
        <View style={s.card}>
          <Copy style={s.badge}>A little more peace, on the way</Copy>
          <Copy accessibilityRole="header" style={s.heading}>
            More ways to feel connected.
          </Copy>
          <Copy style={s.body}>
            Your space will keep growing, one thoughtful step at a time. These
            features are planned for future updates.
          </Copy>
        </View>
        <View style={s.card}>
          <View style={s.cardIcon}>
            <Icon name="message-circle" color="#a2763e" />
          </View>
          <Copy accessibilityRole="header" style={s.heading}>
            {"Share what's on your heart"}
          </Copy>
          <Copy style={s.body}>
            More ways to express yourself in your conversations.
          </Copy>
          <View style={s.features}>
            <View style={s.row}>
              <Icon name="image" color="#5f534a" />
              <Copy style={s.feature}>Photo messages</Copy>
            </View>
            <View style={s.row}>
              <Icon name="camera" color="#5f534a" />
              <Copy style={s.feature}>Camera capture</Copy>
            </View>
            <View style={s.row}>
              <Icon name="mic" color="#5f534a" />
              <Copy style={s.feature}>Recorded voice notes</Copy>
            </View>
          </View>
        </View>
        <View style={s.card}>
          <View style={s.cardIcon}>
            <Icon name="activity" color="#a2763e" />
          </View>
          <Copy accessibilityRole="header" style={s.heading}>
            A voice of comfort
          </Copy>
          <Copy style={s.body}>
            You can already listen to individual text replies in Chat. More
            ways to listen and speak are on the way.
          </Copy>
          <View style={s.features}>
            <View style={s.row}>
              <Icon name="phone" color="#5f534a" />
              <Copy style={s.feature}>Realtime voice conversations</Copy>
            </View>
            <View style={s.row}>
              <Icon name="volume-2" color="#5f534a" />
              <Copy style={s.feature}>Automatic playback of replies</Copy>
            </View>
            <View style={s.row}>
              <Icon name="sliders" color="#5f534a" />
              <Copy style={s.feature}>Voice selection and speed controls</Copy>
            </View>
          </View>
        </View>
        <View style={s.card}>
          <View style={s.cardIcon}>
            <Icon name="sun" color="#a2763e" />
          </View>
          <Copy accessibilityRole="header" style={s.heading}>
            A gentle daily rhythm
          </Copy>
          <Copy style={s.body}>
            Make room for reflection and return to the moments that matter.
          </Copy>
          <View style={s.features}>
            <View style={s.row}>
              <Icon name="bell" color="#5f534a" />
              <Copy style={s.feature}>Daily reminders and reminder time</Copy>
            </View>
            <View style={s.row}>
              <Icon name="bookmark" color="#5f534a" />
              <Copy style={s.feature}>Saved reflections</Copy>
            </View>
            <View style={s.row}>
              <Icon name="heart" color="#5f534a" />
              <Copy style={s.feature}>Guided prayer moments</Copy>
            </View>
          </View>
        </View>
        <Button
          icon="message-circle"
          style={{ alignSelf: "flex-start", marginTop: 12 }}
          onPress={() => router.push("/Screens/chat")}
        >
          Keep talking
        </Button>
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const s = StyleSheet.create({
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    marginTop: 4,
    marginBottom: 18,
  },
  card: {
    marginTop: 14,
    padding: 19,
    borderWidth: 1,
    borderColor: "rgba(93,67,41,.10)",
    borderRadius: 20,
    backgroundColor: "rgba(255,253,248,.86)",
    boxShadow: "0 8px 24px rgba(67,47,29,.06)",
  },
  badge: {
    alignSelf: "flex-start",
    marginBottom: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "rgba(155,118,69,.20)",
    borderRadius: 20,
    color: "#916b3a",
    backgroundColor: "#fbefd9",
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  heading: { fontFamily: fonts.serif, fontSize: 20, fontWeight: "bold" },
  body: { marginTop: 7, color: "#706359", fontSize: 13, lineHeight: 20 },
  cardIcon: {
    width: 39,
    height: 39,
    marginBottom: 12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: "#f5e8d4",
  },
  features: { gap: 9, marginVertical: 15 },
  row: { flexDirection: "row", alignItems: "center", gap: 9 },
  feature: { flex: 1, color: "#5f534a", fontSize: 12 },
});
