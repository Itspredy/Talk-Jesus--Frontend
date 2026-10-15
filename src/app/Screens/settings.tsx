import { useState, type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { PreferenceToggle } from "@/components/settings-controls";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar, BottomNav, Button, Copy, Icon } from "@/components/ui";
import { WebStatus } from "@/components/web-status";
import { SettingsTheme } from "@/components/settings-theme";
import { colors, fonts } from "@/components/theme";
import { useFeedback } from "@/components/feedback";
import { clearLocalData, commit, deleteGuestProfile, useAppStore } from "@/state/app-store";
import type { Settings as Preferences } from "@/state/model";
import { openCustomerCenter } from "@/services/revenuecat";
import { legalLinks, openLegalLink } from "@/services/legal-links";
import { clearSession } from "@/services/chat-session";
import appAttest from "@/services/app-attest";

function Row({
  icon,
  title,
  detail,
  children,
  onPress,
  role = "button",
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  title: string;
  detail?: string;
  children?: ReactNode;
  onPress?: () => void;
  role?: "button" | "link";
}) {
  const content = (
    <>
      <Icon name={icon} size={18} color="#6f6258" />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Copy style={{ fontFamily: fonts.bold, fontSize: 13 }}>{title}</Copy>
        {detail && (
          <Copy style={{ fontSize: 10, color: "#887b71", marginTop: 3 }}>
            {detail}
          </Copy>
        )}
      </View>
      {children}
    </>
  );
  return onPress ? (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={title}
      onPress={onPress}
      style={s.row}
    >
      {content}
    </Pressable>
  ) : (
    <View style={s.row}>{content}</View>
  );
}
export default function Settings() {
  const { data, error } = useAppStore();
  const { toast, show } = useFeedback();
  const inset = useSafeAreaInsets();
  const [time, setTime] = useState(data.settings.reminderTime);
  function openSite(url: (typeof legalLinks)[keyof typeof legalLinks]) {
    void openLegalLink(url).catch(() => toast("Could not open the page. Please try again."));
  }
  async function change(update: Partial<Preferences>, reminder = false) {
    try {
      await commit((current) => ({
        ...current,
        settings: { ...current.settings, ...update },
      }));
      toast(
        reminder
          ? "Reminder preview saved · notifications are coming soon"
          : "Preference saved",
      );
    } catch {
      toast("Your preference could not be saved. Please try again.");
    }
  }
  function saveTime() {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      setTime(data.settings.reminderTime);
      toast("Enter a time as HH:MM, for example 08:00.");
      return;
    }
    void change({ reminderTime: time }, true);
  }
  return (
    <View nativeID="ttj-settings" style={s.screen}>
      <SettingsTheme />
      <WebStatus />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 4,
          paddingBottom: 110 + inset.bottom,
        }}
      >
        <Copy accessibilityRole="header" style={s.title}>
          Settings
        </Copy>
        <View
          style={{
            flexDirection: "row",
            gap: 14,
            alignItems: "center",
            marginBottom: 18,
          }}
        >
          <Avatar size={68} />
          <View>
            <Copy
              style={{
                fontFamily: fonts.serif,
                fontSize: 22,
                fontWeight: "bold",
              }}
            >
              Your space
            </Copy>
            <Copy style={{ color: "#7f7167", fontSize: 12, marginTop: 4 }}>
              Your private reflection space
            </Copy>
          </View>
        </View>
        <LinearGradient
          colors={["#477eaf", "#84b5da"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.banner}
        >
          <Copy style={{ fontFamily: fonts.bold, fontSize: 16, color: "#fff" }}>
            Private by design
          </Copy>
          <Copy
            style={{
              fontSize: 11,
              color: "#fff",
              opacity: 0.9,
              marginTop: 4,
            }}
          >
            No sign-in needed. Conversations stay local unless you send a
            message through your configured AI backend.
          </Copy>
        </LinearGradient>
        <Copy style={s.label}>VOICE & AUDIO</Copy>
        <Row
          icon="activity"
          title="Jesus voice"
          detail="Voice selection · coming soon"
          onPress={() => toast("Voice selection is coming soon. Tap a reply's speaker to listen now.")}
        >
          <Copy style={s.comingSoon}>Coming Soon</Copy>
        </Row>
        <Row
          icon="sliders"
          title="Voice speed"
          detail="Speed control · coming soon"
          onPress={() => toast("Voice speed controls are coming soon. Tap a reply's speaker to listen now.")}
        >
          <Copy style={s.comingSoon}>Coming Soon</Copy>
        </Row>
        <Row
          icon="volume-2"
          title="Auto-play responses"
          detail="Automatic playback · coming soon"
          onPress={() => toast("Auto-play is coming soon. Tap a reply's speaker to listen now.")}
        >
          <Copy style={s.comingSoon}>Coming Soon</Copy>
        </Row>
        <Copy style={s.label}>NOTIFICATIONS</Copy>
        <Row icon="bell" title="Daily reminder" detail="Preview · coming soon">
          <PreferenceToggle
            label="Daily reminder"
            value={data.settings.reminder}
            onChange={(value) => void change({ reminder: value }, true)}
            testID="daily-reminder"
          />
        </Row>
        <Row icon="clock" title="Reminder time">
          <TextInput
            accessibilityLabel="Reminder time"
            value={time}
            onChangeText={setTime}
            onBlur={saveTime}
            onSubmitEditing={saveTime}
            placeholder="08:00"
            maxLength={5}
            keyboardType="numbers-and-punctuation"
            style={{
              width: 76,
              textAlign: "center",
              padding: 8,
              borderRadius: 8,
              backgroundColor: "transparent",
              fontFamily: fonts.body,
              color: colors.ink,
            }}
          />
        </Row>
        <Copy style={s.label}>SUBSCRIPTION</Copy>
        <Row
          icon="star"
          title="Manage subscription"
          detail="Purchases, restore, and support"
          onPress={() => {
            void openCustomerCenter().catch((cause) =>
              toast(cause instanceof Error ? cause.message : "Subscription management is unavailable. Try again."),
            );
          }}
        >
          <Icon name="chevron-right" size={17} />
        </Row>
        <Copy style={s.label}>ABOUT & PRIVACY</Copy>
        <Row
          icon="shield"
          title="AI sharing permission"
          detail={data.aiConsent?.version === 1 ? "Agreed · tap to withdraw for future sends" : "Not agreed · asked before your first send"}
          onPress={() => {
            if (data.aiConsent?.version !== 1) { toast("You can choose to agree when you next send a message."); return; }
            show({
              title: "Withdraw AI sharing permission?",
              text: "Future AI sends and retries will stop until you agree again. Local history stays available. Messages already processed cannot be retracted.",
              confirm: { label: "Withdraw", run: () => {
                void commit(current => ({ ...current, aiConsent: null, conversations: current.conversations.map(thread => ({ ...thread, messages: thread.messages.map(message => message.status === "pending" ? { ...message, status: "failed" as const, retryable: true, error: "AI sharing permission was withdrawn. Agree again before retrying." } : message) })) }), { optimistic: false })
                  .then(() => { clearSession(); toast("AI sharing permission withdrawn"); })
                  .catch(() => toast("Your choice could not be saved. Please retry."));
              } },
            });
          }}
        ><Icon name="chevron-right" size={17} /></Row>
        <Row
          icon="star"
          title="Replay introduction"
          detail="View the first-run experience"
          onPress={() =>
            router.push({
              pathname: "/Screens/Onboarding",
              params: { replay: "1" },
            })
          }
        >
          <Icon name="chevron-right" size={17} />
        </Row>
        <Row
          icon="shield"
          title="Privacy & AI transparency"
          detail="How your data is handled"
          onPress={() =>
            show({
              title: "Privacy & AI transparency",
              text: "Conversations, drafts, saved responses and preferences are stored on this device (browser storage in the web preview; SQLite on iOS). When you send a text message, that message and relevant recent conversation context are sent to the configured AI backend to generate a reply. Provider keys stay on the server. Apple and RevenueCat handle subscriptions and process purchase and anonymous customer identifiers. If the chat service is unavailable, your message remains available to retry. You send messages as text, and can tap the speaker on a Jesus reply to hear it read aloud by your device. Voice selection, speed controls, and auto-play are coming soon. Photos, camera, voice notes and realtime calls are also coming soon and request no permissions. AI replies are inspired by Biblical teachings, not literal messages from Jesus.",
            })
          }
        >
          <Icon name="chevron-right" size={17} />
        </Row>
        <Row icon="shield" title="Privacy Policy" detail="How information is handled" role="link" onPress={() => openSite(legalLinks.privacy)}>
          <Icon name="external-link" size={17} />
        </Row>
        <Row icon="sliders" title="Privacy Choices" detail="Your data options" role="link" onPress={() => openSite(legalLinks.choices)}>
          <Icon name="external-link" size={17} />
        </Row>
        <Row icon="file-text" title="Terms of Use" detail="Subscription and app terms" role="link" onPress={() => openSite(legalLinks.terms)}>
          <Icon name="external-link" size={17} />
        </Row>
        <Row icon="help-circle" title="Support" detail="Purchases and app help" role="link" onPress={() => openSite(legalLinks.support)}>
          <Icon name="external-link" size={17} />
        </Row>
        <Row icon="info" title="App version" detail="Current version">
          <Copy style={{ fontSize: 12 }}>1.0.0</Copy>
        </Row>
        <Button
          secondary
          icon="trash-2"
          style={{ marginTop: 18 }}
          textStyle={{ color: "#b13b34" }}
          onPress={() =>
            show({
              title: "Clear local conversations?",
              text: "This removes conversations, drafts, saved responses, AI permission, the saved verse preference, settings and the app-owned temporary export on this device. Copies saved outside the app remain. It does not retract text already processed by the AI backend or cancel Apple billing. This cannot be undone.",
              confirm: {
                label: "Clear now",
                run: () => {
                  void clearLocalData()
                    .then(() => {
                      setTime("08:00");
                      toast("Local data cleared");
                    })
                    .catch(() =>
                      toast("Data could not be cleared. Please try again."),
                    );
                },
              },
            })
          }
        >
          Clear local conversations
        </Button>
        <Button
          secondary
          icon="trash-2"
          style={{ marginTop: 12 }}
          textStyle={{ color: "#b13b34" }}
          onPress={() => show({
            title: "Delete guest profile on this device?",
            text: "This permanently removes your local conversations, drafts, saved responses, onboarding answers, preferences, AI sharing choice, and temporary export. You will return to the beginning of onboarding. Your anonymous RevenueCat purchase record and Apple subscription are not deleted; Apple billing continues until you cancel it in your Apple account. You can restore a purchase later. Copies you shared outside the app and text already processed by the AI service cannot be pulled back.",
            confirm: { label: "Delete and restart", run: () => {
              void deleteGuestProfile()
                .then((exportRemoved) => {
                  clearSession();
                  appAttest.clearKeyId();
                  setTime("08:00");
                  router.replace("/Screens/Onboarding");
                  toast(exportRemoved ? "Guest profile deleted from this device" : "Profile deleted. Temporary export cleanup will retry on next launch.");
                })
                .catch(() => toast("Guest profile could not be fully deleted. Please try again."));
            } },
          })}
        >
          Delete guest profile and restart
        </Button>
        {error && (
          <Copy
            accessibilityRole="alert"
            style={{ color: "#a8443d", marginTop: 10 }}
          >
            {error}
          </Copy>
        )}
        <Copy
          style={{
            fontSize: 11,
            lineHeight: 16.5,
            color: "#71645b",
            marginTop: 18,
            padding: 13,
            borderLeftWidth: 3,
            borderLeftColor: colors.gold,
            backgroundColor: "#f2ece2",
          }}
        >
          Responses are AI-generated and inspired by Biblical teachings. They
          are not literal messages from Jesus and should not replace medical,
          legal, mental-health, or other professional support.
        </Copy>
      </ScrollView>
      <BottomNav />
    </View>
  );
}
const s = StyleSheet.create({
  comingSoon: { fontSize: 10, color: "#887b71" },
  screen: { flex: 1, backgroundColor: colors.plain },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    marginTop: 4,
    marginBottom: 18,
  },
  banner: {
    borderRadius: 16,
    padding: 15,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: "#8c796a",
    marginTop: 20,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    minHeight: 52,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
});
