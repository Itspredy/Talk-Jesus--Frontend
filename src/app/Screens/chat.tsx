import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Linking,
  ScrollView,
  TextInput,
  View,
  StyleSheet,
} from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import * as Clipboard from "expo-clipboard";
import * as Speech from "expo-speech";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { art, colors, fonts } from "@/components/theme";
import { Avatar, Copy, IconButton, Scene, Button } from "@/components/ui";
import { useFeedback } from "@/components/feedback";
import {
  openConversation,
  commit,
  send,
  setDraft,
  startNewConversation,
  toggleHeart,
  useAppStore,
} from "@/state/app-store";
import { WebStatus } from "@/components/web-status";
import { AssistantText } from "@/components/assistant-text";
import { ReadResponseButton } from "@/components/read-response-button";
import { spokenTextFromMarkdown } from "@/components/spoken-text";
import { useSubscriptionAccess, refreshSubscriptionAccess } from "@/state/subscription-access";
import { presentOnboardingPaywall } from "@/services/revenuecat";
import { legalLinks, openLegalLink } from "@/services/legal-links";

const suggestions = [
  "It’s hard to pray",
  "I feel lost",
  "I need strength",
  "What should I do?",
];
export default function Chat() {
  const parameters = useLocalSearchParams<{ _verify?: string }>();
  const scenario =
    __DEV__ && process.env.EXPO_PUBLIC_CHAT_MODE === "fixture"
      ? parameters._verify
      : undefined;
  const { data, error } = useAppStore();
  const access = useSubscriptionAccess();
  const { show, toast } = useFeedback();
  const inset = useSafeAreaInsets();
  const scroll = useRef<ScrollView>(null);
  const speechRequest = useRef(0);
  const activeSpeech = useRef<{
    threadId: string;
    messageId: string;
    paused: boolean;
  } | null>(null);
  const pauseRequest = useRef<Promise<void> | null>(null);
  const [speakingMessage, setSpeakingMessage] = useState<{
    threadId: string;
    messageId: string;
    paused: boolean;
  } | null>(null);
  const thread = data.conversations.find((item) => item.id === data.activeId);
  const [busyThreads, setBusyThreads] = useState<Set<string>>(() => new Set());
  const busy = !!thread && busyThreads.has(thread.id);
  useEffect(() => {
    if (!thread)
      void openConversation().catch(() =>
        toast("Your conversation could not be loaded."),
      );
  }, [thread, toast]);
  useEffect(() => {
    return () => {
      speechRequest.current += 1;
      activeSpeech.current = null;
      pauseRequest.current = null;
      void Speech.stop().catch(() => undefined);
    };
  }, [thread?.id]);
  const pending = thread?.messages.some(
    (message) => message.status === "pending",
  );
  function stopReading() {
    speechRequest.current += 1;
    activeSpeech.current = null;
    pauseRequest.current = null;
    setSpeakingMessage(null);
    void Speech.stop().catch(() => toast("Unable to stop reading."));
  }
  function pauseReading() {
    const current = activeSpeech.current;
    if (!current || current.paused) return;
    const request = speechRequest.current;
    current.paused = true;
    setSpeakingMessage({ ...current });
    const pending = Speech.pause();
    pauseRequest.current = pending;
    void pending.then(
      () => {
        if (pauseRequest.current === pending) pauseRequest.current = null;
      },
      () => {
        if (pauseRequest.current === pending) pauseRequest.current = null;
        if (speechRequest.current !== request || activeSpeech.current !== current)
          return;
        current.paused = false;
        setSpeakingMessage({ ...current });
        toast("Unable to pause reading.");
      },
    );
  }
  async function toggleReadResponse(messageId: string, text: string) {
    if (!thread) return;
    const current = activeSpeech.current;
    if (current?.threadId === thread.id && current.messageId === messageId) {
      if (current.paused) {
        const request = speechRequest.current;
        try {
          if (pauseRequest.current) await pauseRequest.current;
          if (speechRequest.current !== request || activeSpeech.current !== current)
            return;
          await Speech.resume();
          if (speechRequest.current !== request || activeSpeech.current !== current)
            return;
          current.paused = false;
          setSpeakingMessage({ ...current });
        } catch {
          if (speechRequest.current === request && activeSpeech.current === current)
            toast("Unable to resume reading.");
        }
        return;
      }
      stopReading();
      return;
    }

    const request = ++speechRequest.current;
    activeSpeech.current = null;
    pauseRequest.current = null;
    setSpeakingMessage(null);
    try {
      await Speech.stop();
      if (speechRequest.current !== request) return;
      const spokenText = spokenTextFromMarkdown(text);
      if (!spokenText) return;

      activeSpeech.current = { threadId: thread.id, messageId, paused: false };
      setSpeakingMessage({ ...activeSpeech.current });
      const finish = (failed = false) => {
        if (speechRequest.current !== request) return;
        activeSpeech.current = null;
        setSpeakingMessage(null);
        if (failed) toast("Unable to read this response aloud.");
      };
      Speech.speak(spokenText, {
        rate: data.settings.speed,
        onStart: () => {
          const current = activeSpeech.current;
          if (speechRequest.current !== request || !current?.paused) return;
          void Speech.pause().catch(() => {
            if (speechRequest.current !== request || activeSpeech.current !== current)
              return;
            current.paused = false;
            setSpeakingMessage({ ...current });
            toast("Unable to pause reading.");
          });
        },
        onDone: () => finish(),
        onStopped: () => finish(),
        onError: () => finish(true),
      });
    } catch {
      if (speechRequest.current === request) {
        activeSpeech.current = null;
        setSpeakingMessage(null);
        toast("Unable to read this response aloud.");
      }
    }
  }
  async function submit(text = thread?.draft ?? "", retryId?: string, consentAccepted = false) {
    if (!thread || busy || pending) return;
    if (data.aiConsent?.version !== 1 && !consentAccepted) {
      if (!retryId && thread.draft !== text) {
        try { await setDraft(thread.id, text); }
        catch { toast("Your draft could not be saved. Nothing was sent."); return; }
      }
      show({
        title: "Before we talk",
        text: "Your message and relevant recent conversation context go through our Cloudflare backend to Groq for an AI reply. An anonymous purchase ID and secure app-session information are used to check access. Replies are AI-generated, not literal messages from Jesus or professional advice. You can withdraw permission in Settings; earlier processing cannot be retracted. Your draft stays on this device if you choose Not now.",
        actions: [
          { label: "Agree and send", run: () => { void commit(current => ({ ...current, aiConsent: { version: 1, acceptedAt: Date.now() } }), { optimistic: false }).then(() => submit(text, retryId, true)).catch(() => toast("Your choice could not be saved. Nothing was sent.")); } },
          { label: "Read Privacy Policy", run: () => { void openLegalLink(legalLinks.privacy); } },
          { label: "Not now", run: () => undefined },
        ],
      });
      return;
    }
    const originId = thread.id;
    setBusyThreads((current) => new Set(current).add(originId));
    try {
      await send(thread.id, text, undefined, retryId, scenario);
    } catch (error) {
      toast(
        error instanceof Error
          ? error.message
          : "Your message is saved. Try again.",
      );
    } finally {
      setBusyThreads((current) => {
        const next = new Set(current);
        next.delete(originId);
        return next;
      });
    }
  }
  function reportResponse(reply: string) {
    show({
      title: "Report this response",
      text: "Choose what seems wrong. Only this response and your chosen reason will be placed in an email to support. Your other messages are not included.",
      actions: ["Unsafe or harmful advice", "Inaccurate scripture or religious claim", "Offensive content", "Something else"].map(reason => ({
        label: reason,
        run: () => show({
          title: "Share this response with support?",
          text: `Reason: ${reason}\n\nSelected response: ${reply}\n\nYour email app will open so you can review and send the report.`,
          confirm: { label: "Open email", run: () => {
            const subject = encodeURIComponent("Talk to Jesus response report");
            const body = encodeURIComponent(`Reason: ${reason}\n\nSelected AI response:\n${reply}`);
            void Linking.openURL(`mailto:vkmedia03@gmail.com?subject=${subject}&body=${body}`).catch(() => toast("Email could not be opened. Use Support in Settings."));
          } },
        }),
      })),
    });
  }
  async function newThread() {
    try {
      stopReading();
      await startNewConversation();
    } catch {
      toast("The new conversation could not be saved.");
    }
  }
  async function share() {
    try {
      const copied = await Clipboard.setStringAsync(
        thread?.messages
          .map(
            (message) =>
              `${message.sender === "jesus" ? "Jesus" : "You"}: ${message.text}`,
          )
          .join("\n\n") ?? "",
      );
      if (!copied) throw new Error("Clipboard write was not accepted.");
      toast("Conversation copied");
    } catch {
      toast("Unable to copy this conversation.");
    }
  }
  return (
    <Scene chat>
      <WebStatus chat />
      <View
        style={{
          minHeight: 67,
          paddingVertical: 7,
          paddingHorizontal: 10,
          gap: 9,
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "rgba(255,250,241,.92)",
          borderBottomWidth: 1,
          borderColor: colors.line,
        }}
      >
        <IconButton
          name="chevron-left"
          label="Back to home"
          onPress={() => router.replace("/Screens/Home")}
          style={{ width: 39, backgroundColor: "transparent" }}
        />
        <Avatar />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Copy style={{ fontFamily: fonts.bold, fontSize: 16 }}>Jesus</Copy>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              marginTop: 2,
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: "#63b981",
              }}
            />
            <Copy style={{ color: "#756b62", fontSize: 10 }}>
              AI text chat · tap to listen
            </Copy>
          </View>
        </View>
        <IconButton
          name="phone"
          label="Start voice call"
          color={colors.blueDark}
          onPress={() =>
            show({
              title: "Voice Call is coming soon",
              text: "The iOS MVP will keep natural realtime voice as a future feature. For now, you can continue your conversation in text. Photos and voice notes are also coming soon.",
            })
          }
          style={{
            width: 39,
            height: 39,
            backgroundColor: "rgba(255,255,255,.66)",
            boxShadow: "0 5px 16px rgba(57,39,25,.08)",
          }}
        />
        <IconButton
          name="more-vertical"
          label="Conversation options"
          color={colors.blueDark}
          style={{
            width: 39,
            height: 39,
            backgroundColor: "rgba(255,255,255,.66)",
            boxShadow: "0 5px 16px rgba(57,39,25,.08)",
          }}
          onPress={() =>
            show({
              title: "Conversation",
              sheet: true,
              actions: [
                {
                  label: "Start a new conversation",
                  icon: "edit",
                  run: () => {
                    void newThread();
                  },
                },
                {
                  label: "View history",
                  icon: "clock",
                  run: () => router.push("/Screens/history"),
                },
                {
                  label: "Copy conversation",
                  icon: "share-2",
                  run: () => {
                    void share();
                  },
                },
              ],
            })
          }
        />
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        {access !== "active" && !(__DEV__ && process.env.EXPO_PUBLIC_CHAT_MODE === "fixture") && (
          <View style={{ padding: 12, backgroundColor: colors.paper, gap: 7 }}>
            <Copy>{access === "expired" ? "Your subscription needs renewal or Restore before new AI replies. Your history stays here." : access === "error" ? "Subscription check is unavailable. Your history stays here; try again." : "Checking your subscription…"}</Copy>
            {access === "expired" && <Button secondary onPress={() => { void presentOnboardingPaywall().then(() => refreshSubscriptionAccess()).catch(cause => toast(cause instanceof Error ? cause.message : "Purchase options are unavailable.")); }}>Renew or Restore</Button>}
            {access === "error" && <Button secondary onPress={() => { void refreshSubscriptionAccess(); }}>Retry access check</Button>}
          </View>
        )}
        <ScrollView
          ref={scroll}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 12, paddingBottom: 16, gap: 11 }}
          onContentSizeChange={() =>
            scroll.current?.scrollToEnd({ animated: false })
          }
        >
          <Copy
            style={{
              alignSelf: "center",
              backgroundColor: "rgba(255,248,236,.76)",
              borderRadius: 15,
              paddingVertical: 5,
              paddingHorizontal: 11,
              fontSize: 10,
            }}
          >
            Today
          </Copy>
          {thread?.messages.map((message) => (
            <View
              key={message.id}
              style={{
                flexDirection: "row",
                gap: 7,
                alignItems: "flex-end",
                justifyContent:
                  message.sender === "user" ? "flex-end" : "flex-start",
              }}
            >
              {message.sender === "jesus" && <Avatar size={27} />}
              <View
                style={{
                  maxWidth: message.sender === "user" ? "69%" : "79%",
                  paddingTop: 18,
                  paddingHorizontal: 22,
                  paddingBottom: 15,
                }}
              >
                <Image
                  source={message.sender === "user" ? art.bluePaper : art.paper}
                  contentFit="fill"
                  style={[
                    StyleSheet.absoluteFill,
                    { top: -5, right: -5, bottom: -5, left: -5 },
                  ]}
                />
                {message.sender === "jesus" ? (
                  <AssistantText text={message.text} />
                ) : (
                  <Copy
                    selectable
                    style={{ color: "#3a3029", fontSize: 13, lineHeight: 19 }}
                  >
                    {message.text}
                  </Copy>
                )}
                <View
                  style={{
                    flexDirection: "row",
                    gap: 4,
                    alignItems: "center",
                    justifyContent: "flex-end",
                    marginTop: 5,
                  }}
                >
                  <Copy style={{ fontSize: 9, color: "#756b62" }}>
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </Copy>
                  {message.sender === "jesus" && !!message.text.trim() && (
                    <ReadResponseButton
                      status={
                        speakingMessage?.threadId === thread.id &&
                        speakingMessage.messageId === message.id
                          ? speakingMessage.paused
                            ? "paused"
                            : "speaking"
                          : "idle"
                      }
                      onPress={() => {
                        void toggleReadResponse(message.id, message.text);
                      }}
                    />
                  )}
                  {message.sender === "jesus" && !!message.text.trim() && (
                    <Pressable accessibilityRole="button" accessibilityLabel="Report response" onPress={() => reportResponse(message.text)} style={{ paddingHorizontal: 5, paddingVertical: 3 }}>
                      <Copy style={{ fontSize: 9, color: colors.soft, textDecorationLine: "underline" }}>Report</Copy>
                    </Pressable>
                  )}
                  {message.sender === "user" ? (
                    <Copy style={{ color: colors.blueDark, fontSize: 9 }}>
                      {message.status === "pending"
                        ? "◷"
                        : message.status === "failed"
                          ? "!"
                          : "✓✓"}
                    </Copy>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      hitSlop={{ top: 12, bottom: 12, left: 3, right: 12 }}
                      accessibilityLabel={
                        message.saved ? "Unsave response" : "Save response"
                      }
                      onPress={() => {
                        void toggleHeart(thread.id, message.id).catch(() =>
                          toast("Your saved response could not be stored."),
                        );
                      }}
                      style={{
                        width: 22,
                        height: 20,
                        marginLeft: 3,
                        borderWidth: 1,
                        borderColor: "rgba(74,57,43,.18)",
                        borderRadius: 4,
                        backgroundColor: message.saved
                          ? "rgba(255,244,241,.60)"
                          : "rgba(255,255,255,.22)",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Copy
                        style={{ color: message.saved ? "#b75950" : "#77695e" }}
                      >
                        {message.saved ? "♥" : "♡"}
                      </Copy>
                    </Pressable>
                  )}
                </View>
                {message.status === "failed" && (
                  <View style={{ marginTop: 6, gap: 6 }}>
                    <Copy selectable style={{ fontSize: 11, color: "#a43f38" }}>
                      {message.error}
                    </Copy>
                    {message.retryable !== false && (
                      <Button
                        secondary
                        disabled={busy}
                        onPress={() => {
                          void submit("", message.id);
                        }}
                      >
                        Retry
                      </Button>
                    )}
                  </View>
                )}
              </View>
            </View>
          ))}
          {pending && (
            <View
              accessibilityLabel="AI is responding"
              style={{ flexDirection: "row", gap: 7, alignItems: "center" }}
            >
              <Avatar size={27} />
              <View style={{ padding: 18 }}>
                <Image
                  source={art.paper}
                  contentFit="fill"
                  style={StyleSheet.absoluteFill}
                />
                <Copy>•••</Copy>
              </View>
            </View>
          )}
        </ScrollView>
        {__DEV__ && process.env.EXPO_PUBLIC_CHAT_MODE === "fixture" && (
          <Copy
            style={{
              fontSize: 10,
              color: colors.soft,
              textAlign: "center",
              backgroundColor: "rgba(255,250,241,.85)",
            }}
          >
            Development preview · replies are simulated
            {scenario ? ` · ${scenario} fixture` : ""}
          </Copy>
        )}
        {error && (
          <Copy
            accessibilityRole="alert"
            style={{
              padding: 8,
              backgroundColor: colors.paper,
              color: "#a43f38",
              fontSize: 12,
            }}
          >
            {error}
          </Copy>
        )}
        {!thread?.draft && !pending && (
          <View
            style={{
              flexDirection: "row",
              gap: 4,
              paddingHorizontal: 8,
              paddingVertical: 6,
            }}
          >
            {suggestions.map((text) => (
              <Pressable
                key={text}
                accessibilityRole="button"
                accessibilityLabel={text}
                disabled={busy}
                onPress={() => {
                  void submit(text);
                }}
                style={{
                  flex: 1,
                  minHeight: 28,
                  justifyContent: "center",
                  paddingHorizontal: 2,
                }}
              >
                <Image
                  source={art.suggestion}
                  contentFit="fill"
                  style={StyleSheet.absoluteFill}
                />
                <Copy
                  numberOfLines={1}
                  style={{ color: "#201813", fontSize: 9, textAlign: "center" }}
                >
                  {text}
                </Copy>
              </Pressable>
            ))}
          </View>
        )}
        <View
          style={{
            paddingHorizontal: 9,
            paddingTop: 6,
            paddingBottom: 8 + Math.max(inset.bottom, 12),
            borderTopWidth: 1,
            borderColor: colors.line,
            backgroundColor: "rgba(255,250,241,.94)",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <IconButton
              name="plus"
              label="Add attachment"
              disabled={busy || !!pending}
              onPress={() =>
                show({
                  title: "Share something",
                  sheet: true,
                  actions: [
                    {
                      label: "Choose a photo",
                      icon: "image",
                      run: () => {
                        toast("Photos are coming soon");
                      },
                    },
                    {
                      label: "Open camera",
                      icon: "camera",
                      run: () => {
                        toast("Camera capture is coming soon");
                      },
                    },
                  ],
                })
              }
              style={{ width: 39, height: 39 }}
            />
            <TextInput
              accessibilityLabel="Message Jesus"
              placeholder="Message Jesus..."
              placeholderTextColor="#8c796a"
              value={thread?.draft ?? ""}
              onFocus={pauseReading}
              onChangeText={(text) => {
                pauseReading();
                if (thread)
                  void setDraft(thread.id, text).catch(() => undefined);
              }}
              onSubmitEditing={() => {
                void submit();
              }}
              style={{
                flex: 1,
                minWidth: 0,
                height: 42,
                paddingHorizontal: 14,
                borderWidth: 1,
                borderColor: colors.line,
                borderRadius: 22,
                backgroundColor: "#fff",
                color: colors.ink,
                fontFamily: fonts.body,
                fontSize: 15,
              }}
            />
            <IconButton
              name="mic"
              label="Record voice note"
              onPress={() => toast("Voice notes are coming soon")}
              style={{ width: 39, height: 39 }}
            />
            <IconButton
              name="arrow-up"
              label="Send message"
              disabled={busy || !!pending || !thread?.draft.trim()}
              onPress={() => {
                void submit();
              }}
              color="#fff"
              style={{ width: 39, height: 39, backgroundColor: "#3e83bb" }}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Scene>
  );
}
