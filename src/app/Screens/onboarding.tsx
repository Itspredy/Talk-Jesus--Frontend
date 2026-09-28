import { useEffect, useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Copy } from "@/components/ui";
import { art, colors, fonts } from "@/components/theme";
import {
  GraphIllustration,
  OnboardingIcon,
  PaperCard,
  PreparationAnimation,
  PreviewChat,
} from "@/components/onboarding-ui";
import { OnboardingTimePicker } from "@/components/onboarding-time-picker";
import { useFeedback } from "@/components/feedback";
import { commit, useAppStore } from "@/state/app-store";
import {
  initialOnboardingDraft,
  type OnboardingAnswers,
  type OnboardingDraft,
} from "@/state/model";
import {
  buildPlan,
  formatPrayerTime,
  onboardingQuestions,
  planRows,
  visibleStep,
} from "@/state/onboarding-flow";

const sarah = require("../../../assets/app/review-sarah-v1.png");
const daniel = require("../../../assets/app/review-daniel-v1.png");
const muted = colors.soft;

function Heading({
  tag,
  title,
  copy,
  centered = false,
  titleSize = 40,
  copyMaxWidth,
}: {
  tag: string;
  title: string;
  copy?: string;
  centered?: boolean;
  titleSize?: number;
  copyMaxWidth?: number;
}) {
  return (
    <View style={{ marginBottom: 18 }}>
      <Copy
        style={{
          fontSize: 10,
          letterSpacing: 2,
          color: "#976329",
          fontFamily: fonts.bold,
          textTransform: "uppercase",
          textAlign: centered ? "center" : "left",
        }}
      >
        {tag}
      </Copy>
      <Copy
        accessibilityRole="header"
        style={{
          fontFamily: fonts.display,
          fontSize: titleSize,
          lineHeight: titleSize === 40 ? 43 : Math.round(titleSize * 1.04),
          marginTop: 12,
          marginBottom: 10,
          textAlign: centered ? "center" : "left",
        }}
      >
        {title}
      </Copy>
      {!!copy && (
        <Copy
          style={{
            fontSize: 13,
            lineHeight: 21,
            color: muted,
            textAlign: centered ? "center" : "left",
            maxWidth: copyMaxWidth,
            alignSelf: copyMaxWidth ? "center" : undefined,
          }}
        >
          {copy}
        </Copy>
      )}
    </View>
  );
}
function Primary({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        minHeight: 53,
        borderRadius: 28,
        overflow: "hidden",
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <LinearGradient
        colors={["#4d8ec8", "#87bbe1"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 14,
        }}
      >
        <Copy
          style={{
            color: "white",
            fontFamily: fonts.semibold,
            fontSize: label === "Begin" ? 21 : 14,
          }}
        >
          {label}
        </Copy>
      </LinearGradient>
    </Pressable>
  );
}
function TextAction({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ alignSelf: "center", padding: 7, marginTop: 6 }}
    >
      <Copy style={{ color: muted, fontSize: 12, textAlign: "center" }}>
        {label}
      </Copy>
    </Pressable>
  );
}
function Choice({
  label,
  display,
  selected,
  onPress,
  field,
}: {
  label: string;
  display?: string;
  selected: boolean;
  onPress: () => void;
  field: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{ marginBottom: 9 }}
    >
      <PaperCard
        blue={selected}
        style={{
          minHeight: 70,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 18,
          gap: 12,
        }}
      >
        <OnboardingIcon
          label={label}
          field={field}
          color={selected ? "#225c8a" : "#96703e"}
        />
        <Copy
          style={{
            flex: 1,
            fontSize: 14,
            lineHeight: 19,
            color: selected ? "#225c8a" : colors.ink,
          }}
        >
          {display || label}
        </Copy>
        {selected && (
          <View
            style={{
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: colors.blueDark,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Copy style={{ color: "white", fontSize: 12 }}>✓</Copy>
          </View>
        )}
      </PaperCard>
    </Pressable>
  );
}
function Story({
  image,
  name,
  quote,
  body,
}: {
  image: number;
  name: string;
  quote: string;
  body: string;
}) {
  return (
    <PaperCard style={{ padding: 24, marginVertical: 8 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 11,
          marginBottom: 14,
        }}
      >
        <Image
          source={image}
          style={{
            width: 43,
            height: 43,
            borderRadius: 22,
            borderWidth: 2,
            borderColor: "#fff9ec",
          }}
        />
        <Copy style={{ fontSize: 13, fontFamily: fonts.semibold }}>{name}</Copy>
      </View>
      <Copy style={{ fontFamily: fonts.display, fontSize: 23, lineHeight: 28 }}>
        {quote}
      </Copy>
      <Copy
        style={{ fontSize: 12, lineHeight: 20, color: muted, marginTop: 11 }}
      >
        {body}
      </Copy>
    </PaperCard>
  );
}
function InfoModal({
  title,
  body,
  confirm,
  onClose,
  onConfirm,
}: {
  title: string;
  body: string;
  confirm?: string;
  onClose: () => void;
  onConfirm?: () => void;
}) {
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: "#2e211980",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <View
          style={{
            backgroundColor: colors.cream,
            borderRadius: 23,
            padding: 26,
          }}
        >
          <Copy
            style={{ fontFamily: fonts.display, fontSize: 31, lineHeight: 35 }}
          >
            {title}
          </Copy>
          <Copy
            style={{
              fontSize: 13,
              lineHeight: 22,
              color: muted,
              marginVertical: 15,
            }}
          >
            {body}
          </Copy>
          {confirm && onConfirm && (
            <Primary label={confirm} onPress={onConfirm} />
          )}
          <TextAction label={confirm ? "Cancel" : "Got it"} onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

export default function Onboarding() {
  const { data } = useAppStore();
  const draft = data.onboardingDraft || initialOnboardingDraft();
  const { toast } = useFeedback();
  const inset = useSafeAreaInsets();
  const [prepared, setPrepared] = useState(false);
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [modal, setModal] = useState<{
    title: string;
    body: string;
    confirm?: string;
    onConfirm?: () => void;
  } | null>(null);
  const plan = useMemo(
    () => draft.plan || buildPlan(draft.answers),
    [draft.plan, draft.answers],
  );
  const name = (draft.answers.name || "").trim();
  const hero =
    draft.step === 0 ||
    draft.step === 13 ||
    (draft.step === 14 && !draft.benefitSeen);
  const current = visibleStep(draft);
  const question = onboardingQuestions[draft.step];
  const resetCompletedReplay = useRef(data.onboardingSeen && draft.step === 15);

  useEffect(() => {
    if (!resetCompletedReplay.current) return;
    resetCompletedReplay.current = false;
    void commit((d) => ({
      ...d,
      onboardingDraft: { ...d.onboardingDraft, step: 0, benefitSeen: false },
    })).catch(() =>
      toast("Your introduction could not be opened. Please try again."),
    );
  }, [toast]);

  useEffect(() => {
    if (draft.step !== 10) return;
    const timer = setTimeout(() => {
      void commit((d) => ({
        ...d,
        onboardingDraft: {
          ...d.onboardingDraft,
          plan: buildPlan(d.onboardingDraft.answers),
        },
      }))
        .then(() => setPrepared(true))
        .catch(() => toast("Your plan could not be saved. Please try again."));
    }, 6000);
    return () => clearTimeout(timer);
  }, [draft.step, toast]);

  function save(update: (value: OnboardingDraft) => OnboardingDraft) {
    void commit((d) => ({
      ...d,
      onboardingDraft: update(d.onboardingDraft || initialOnboardingDraft()),
    })).catch(() =>
      toast("Your progress could not be saved. Please try again."),
    );
  }
  function answer(field: keyof OnboardingAnswers, value: string) {
    save((d) => ({
      ...d,
      answers: { ...d.answers, [field]: value },
      plan: null,
    }));
  }
  function go(step: number, benefitSeen?: boolean) {
    save((d) => ({
      ...d,
      step,
      benefitSeen:
        benefitSeen ??
        (step === 14 && d.step !== 14 ? d.step > 14 : d.benefitSeen),
    }));
    setExpanded(false);
    if (step === 10 || draft.step === 10) setPrepared(false);
  }
  function back() {
    if (draft.step === 14 && draft.benefitSeen) {
      save((d) => ({ ...d, benefitSeen: false }));
      return;
    }
    if (draft.step > 0) go(draft.step === 11 ? 9 : draft.step - 1);
  }
  function next() {
    if (draft.step === 14 && !draft.benefitSeen) {
      save((d) => ({ ...d, benefitSeen: true }));
      return;
    }
    if (
      draft.step === 9 &&
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.answers.time || "20:30")
    ) {
      toast("Choose a valid prayer time.");
      return;
    }
    if (draft.step < 15) go(draft.step + 1);
  }
  function skip() {
    if (question) answer(question.field, "Prefer not to say");
    if (draft.step === 5) answer("name", "");
    go(draft.step + 1);
  }
  function restart() {
    setModal({
      title: "Start again?",
      body: "This clears the answers and starting path saved by this onboarding. Your conversations will stay as they are.",
      confirm: "Clear answers and restart",
      onConfirm: () => {
        save(() => initialOnboardingDraft());
        setPrepared(false);
        setModal(null);
      },
    });
  }
  async function finish() {
    if (busy) return;
    setBusy(true);
    try {
      await commit((d) => ({
        ...d,
        onboardingSeen: true,
        onboardingDraft: {
          ...d.onboardingDraft,
          plan: d.onboardingDraft.plan || buildPlan(d.onboardingDraft.answers),
        },
        settings: {
          ...d.settings,
          reminderTime: d.onboardingDraft.answers.time || "20:30",
        },
      }));
      router.replace("/Screens/Home");
    } catch {
      toast("Your introduction could not be saved. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function exportPath() {
    const contents = JSON.stringify(
      {
        name: name || null,
        preferences: draft.answers,
        startingPath: plan,
        previewOnly: false,
      },
      null,
      2,
    );
    try {
      if (Platform.OS === "web") {
        const url = URL.createObjectURL(
          new Blob([contents], { type: "application/json" }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = "my-reflection-starting-path.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        const file = new File(Paths.cache, "my-reflection-starting-path.json");
        file.create({ overwrite: true });
        file.write(contents);
        if (!(await Sharing.isAvailableAsync()))
          throw new Error("Sharing is unavailable");
        await Sharing.shareAsync(file.uri, {
          mimeType: "application/json",
          dialogTitle: "Save my starting path",
        });
      }
    } catch {
      toast("Your starting path could not be saved. Please try again.");
    }
  }
  function info(kind: "restore" | "terms" | "privacy") {
    setModal(
      {
        restore: {
          title: "Restore purchases",
          body: "There are no purchases to restore yet. Subscription billing has not been connected.",
        },
        terms: {
          title: "Terms",
          body: "Membership pricing, billing terms, cancellation details, and the final Terms of Use will be available before purchases are enabled.",
        },
        privacy: {
          title: "Your privacy",
          body: "Your onboarding answers and conversations are saved on this device. Start again clears onboarding answers. When you send a chat message, the message and relevant recent context go to the configured AI backend to generate a reply. No reminder is scheduled from your preferred prayer time.",
        },
      }[kind],
    );
  }

  function screenContent() {
    if (question)
      return (
        <>
          <Heading
            tag={question.tag}
            title={
              draft.step === 6 && name
                ? `${name}, what weighs on you?`
                : draft.step === 8 && name
                  ? `How would you like to begin, ${name}?`
                  : question.title
            }
            copy={question.copy}
          />
          {question.options.map(([label, display]) => (
            <Choice
              key={label}
              label={label}
              display={display}
              field={question.field}
              selected={draft.answers[question.field] === label}
              onPress={() => answer(question.field, label)}
            />
          ))}
        </>
      );
    switch (draft.step) {
      case 0:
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
      case 4:
        return (
          <>
            <Heading
              tag="A little time, each day"
              title={"Make prayer part\nof your day."}
              copy="A regular prayer time gives you a moment to pause, even on busy days."
            />
            <View
              style={{
                borderRadius: 18,
                backgroundColor: "#e9f2f8",
                padding: 16,
              }}
            >
              <Copy style={{ fontSize: 11, color: muted }}>
                A regular prayer time No set time
              </Copy>
              <GraphIllustration />
              <Copy style={{ textAlign: "center", fontSize: 10, color: muted }}>
                Illustration of a routine · not measured results
              </Copy>
            </View>
            <PaperCard style={{ marginTop: 16 }}>
              <Copy style={{ fontFamily: fonts.semibold, fontSize: 15 }}>
                A moment you can return to.
              </Copy>
              <Copy style={{ fontSize: 13, lineHeight: 21 }}>
                Pick a time that suits you. Use it to talk about your day, pray,
                or think things through.
              </Copy>
            </PaperCard>
          </>
        );
      case 5:
        return (
          <>
            <Heading
              tag="Make this space yours"
              title="What should we call you?"
              copy="A first name or nickname is enough. This is optional."
            />
            <Copy style={{ fontSize: 12, marginBottom: 9 }}>Your name</Copy>
            <TextInput
              accessibilityLabel="Your name"
              value={draft.answers.name || ""}
              onChangeText={(value) => answer("name", value.slice(0, 40))}
              maxLength={40}
              placeholder="Your first name"
              autoComplete="given-name"
              style={{
                borderWidth: 1,
                borderColor: "#d9cab6",
                borderRadius: 13,
                padding: 18,
                backgroundColor: "#fffdf6",
                fontFamily: fonts.body,
                color: colors.ink,
                fontSize: 18,
              }}
            />
            <Copy
              style={{
                fontSize: 10,
                lineHeight: 16,
                textAlign: "center",
                color: muted,
                marginTop: 14,
              }}
            >
              Answers stay on this device. You can clear them with Start again.
            </Copy>
          </>
        );
      case 9:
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
          </>
        );
      case 10:
        return (
          <>
            <Heading
              tag="Bringing your answers together"
              title={
                prepared
                  ? name
                    ? `${name}, your plan is ready.`
                    : "Your plan is ready."
                  : name
                    ? `Shaping your starting path, ${name}.`
                    : "Shaping your starting path."
              }
            />
            <PreparationAnimation prepared={prepared} />
            {[
              ["Your goal", draft.answers.goal],
              ["Your concern", draft.answers.pain],
              ["Your time", draft.answers.when],
              ["Your style", draft.answers.style],
            ].map(([key, value]) => (
              <Copy key={key} style={{ fontSize: 13, lineHeight: 27 }}>
                <Copy style={{ color: colors.gold }}>✓ </Copy>
                {key}: {value || "Flexible"}
              </Copy>
            ))}
            <PaperCard style={{ marginTop: 22 }}>
              <Copy
                style={{ textAlign: "center", fontSize: 13, lineHeight: 20 }}
              >
                {prepared
                  ? "Your answers have been brought together into a personal starting path."
                  : "Organizing your answers into a suggested routine. No diagnosis or personal analysis."}
              </Copy>
            </PaperCard>
          </>
        );
      case 11:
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
                  This is a suggested routine. Scheduled reminders are not
                  connected. Age and gender do not change the routine.
                </Copy>
              </>
            )}
          </>
        );
      case 12:
        return (
          <>
            <Heading
              tag="Shared moments"
              title={"A little space.\nA meaningful moment."}
            />
            <Story
              image={sarah}
              name="Sarah"
              quote="“A simple way to put my thoughts into words.”"
              body="I opened the chat after a busy day. Having a gentle question to start with made it easier to talk about what was on my mind."
            />
            <Story
              image={daniel}
              name="Daniel"
              quote="“Helpful when I don’t know how to begin a prayer.”"
              body="I liked having a starting point for my own prayer. The paper-style conversation feels warm and easy to read."
            />
          </>
        );
      case 13:
        return (
          <>
            <Heading
              tag="A moment of calm"
              title="Turn a busy evening into a moment to reflect."
              copy="Put words to what is on your mind."
              centered
            />
            <View style={{ flex: 1, justifyContent: "flex-end" }}>
              <PreviewChat />
            </View>
          </>
        );
      case 14:
        return draft.benefitSeen ? (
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
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
              >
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
        ) : (
          <>
            <Heading
              tag="A rhythm of your own"
              title={
                name
                  ? `Build a rhythm that feels like yours, ${name}.`
                  : "Build a rhythm that feels like yours."
              }
              copy="One conversation at a time."
              centered
            />
            <View style={{ flex: 1, justifyContent: "flex-end" }}>
              <PreviewChat
                mode="home"
                name={name}
                opener={plan.opener}
                style={plan.style}
              />
            </View>
          </>
        );
      case 15:
        return (
          <>
            <Image
              source={art.avatar}
              style={{
                width: 98,
                height: 98,
                borderRadius: 49,
                borderWidth: 2,
                borderColor: "#d7a653",
                alignSelf: "center",
                marginVertical: 15,
              }}
            />
            <Heading
              tag="Membership preview"
              title={
                name
                  ? `${name}, make space for daily reflection.`
                  : "Make space for daily reflection."
              }
              copy="A starting path inspired by your answers."
              centered
            />
            <PaperCard>
              <Copy style={{ fontFamily: fonts.semibold, fontSize: 13 }}>
                {plan.goal}
              </Copy>
              <Copy style={{ fontSize: 12, marginTop: 6 }}>
                {plan.style} · {plan.rhythm} rhythm
              </Copy>
            </PaperCard>
            <Copy
              style={{
                fontSize: 10,
                color: muted,
                textAlign: "center",
                marginTop: 14,
              }}
            >
              Paid benefits are still to be confirmed.
            </Copy>
            <View style={{ flexDirection: "row", gap: 10, marginTop: 20 }}>
              {(["monthly", "yearly"] as const).map((value) => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: draft.membership === value }}
                  onPress={() => save((d) => ({ ...d, membership: value }))}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor:
                      draft.membership === value ? colors.blueDark : "#d9cab6",
                    backgroundColor:
                      draft.membership === value ? "#eaf4fc" : colors.cream,
                    borderRadius: 13,
                    padding: 15,
                  }}
                >
                  <Copy style={{ textTransform: "capitalize", fontSize: 12 }}>
                    {value}
                  </Copy>
                  <Copy style={{ fontSize: 10, color: muted }}>
                    Price pending
                  </Copy>
                </Pressable>
              ))}
            </View>
            <Copy
              style={{
                fontSize: 10,
                color: muted,
                textAlign: "center",
                marginTop: 15,
              }}
            >
              Payments and subscriptions are not connected yet.
            </Copy>
          </>
        );
      default:
        return null;
    }
  }

  const nextDisabled =
    !!question && !question.optional && !draft.answers[question.field];
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: colors.cream }}
    >
      <StatusBar style={hero ? "light" : "dark"} />
      {hero && (
        <>
          <Image
            source={art.sunrise}
            contentFit="cover"
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
            }}
          />
          <LinearGradient
            colors={["#fff8e8a6", "transparent", "#23170f9c"]}
            locations={[0, 0.4, 1]}
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
            }}
          />
        </>
      )}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          paddingHorizontal: 22,
          paddingTop: 8,
          paddingBottom: 15,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous screen"
          disabled={draft.step === 0}
          onPress={back}
          style={{
            width: 35,
            height: 35,
            borderRadius: 18,
            backgroundColor: "#fff4e3",
            alignItems: "center",
            justifyContent: "center",
            opacity: draft.step === 0 ? 0 : 1,
          }}
        >
          <Copy style={{ fontSize: 23 }}>‹</Copy>
        </Pressable>
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 1, max: 17, now: current }}
          style={{
            flex: 1,
            height: 4,
            borderRadius: 4,
            backgroundColor: hero ? "#fff8e899" : "#e9dfd0",
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${(current / 17) * 100}%`,
              height: "100%",
              backgroundColor: colors.blue,
            }}
          />
        </View>
        <Copy style={{ fontSize: 10, color: hero ? "white" : muted }}>
          {current} of 17
        </Copy>
      </View>
      <ScrollView
        key={`${draft.step}-${draft.benefitSeen}`}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 25,
          paddingTop: 8,
          paddingBottom: 22,
        }}
      >
        {screenContent()}
      </ScrollView>
      <View
        style={{
          paddingHorizontal: 23,
          paddingTop: 12,
          paddingBottom: 16 + Math.max(inset.bottom, 9),
          backgroundColor: hero ? "transparent" : colors.cream,
        }}
      >
        {draft.step === 15 ? (
          <>
            <Primary
              label="Subscription coming soon"
              disabled
              onPress={() => {}}
            />
            <TextAction
              label="Continue to the app →"
              onPress={() => {
                void finish();
              }}
            />
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                gap: 13,
              }}
            >
              {(["restore", "terms", "privacy"] as const).map((kind) => (
                <TextAction
                  key={kind}
                  label={
                    kind === "restore"
                      ? "Restore purchases"
                      : kind === "terms"
                        ? "Terms"
                        : "Privacy"
                  }
                  onPress={() => info(kind)}
                />
              ))}
            </View>
            <TextAction
              label="Save my starting path"
              onPress={() => {
                void exportPath();
              }}
            />
            <TextAction label="Start again" onPress={restart} />
          </>
        ) : (
          <>
            <Primary
              label={
                draft.step === 0
                  ? "Begin"
                  : draft.step === 9
                    ? "Save prayer time"
                    : draft.step === 10
                      ? prepared
                        ? "Show my plan"
                        : "Preparing your plan…"
                      : draft.step === 14
                        ? draft.benefitSeen
                          ? "See plans"
                          : "Get started"
                        : "Continue"
              }
              disabled={
                nextDisabled || (draft.step === 10 && !prepared) || busy
              }
              onPress={next}
            />
            {[2, 3, 5, 9].includes(draft.step) && (
              <TextAction label="Skip for now" onPress={skip} />
            )}
            {draft.step === 10 && (
              <Copy
                style={{
                  fontSize: 10,
                  color: muted,
                  textAlign: "center",
                  marginTop: 11,
                }}
              >
                {prepared
                  ? "Ready when you are."
                  : "Bringing your answers together…"}
              </Copy>
            )}
            {draft.step === 8 && (
              <Copy
                style={{
                  fontSize: 9,
                  color: muted,
                  textAlign: "center",
                  marginTop: 9,
                }}
              >
                Conversations are AI-generated and inspired by Jesus’ teachings.
                They are not divine messages or professional support.
              </Copy>
            )}
            {draft.step === 14 && draft.benefitSeen && (
              <Copy
                style={{
                  fontSize: 9,
                  color: muted,
                  textAlign: "center",
                  marginTop: 9,
                }}
              >
                AI-generated conversations inspired by Jesus’ teachings.
              </Copy>
            )}
            {draft.step === 0 && (
              <Copy
                style={{
                  fontSize: 10,
                  color: "white",
                  textAlign: "center",
                  marginTop: 12,
                }}
              >
                No account required
              </Copy>
            )}
          </>
        )}
      </View>
      {modal && <InfoModal {...modal} onClose={() => setModal(null)} />}
    </KeyboardAvoidingView>
  );
}
