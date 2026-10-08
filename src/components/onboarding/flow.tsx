import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { File, Paths } from "expo-file-system";
import * as Notifications from "expo-notifications";
import * as Sharing from "expo-sharing";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Copy } from "@/components/ui";
import { art, colors } from "@/components/theme";
import { useFeedback } from "@/components/feedback";
import { commit, useAppStore } from "@/state/app-store";
import {
  initialOnboardingDraft,
  type OnboardingAnswers,
  type OnboardingDraft,
  type OnboardingPlan,
} from "@/state/model";
import {
  buildPlan,
  ONBOARDING_SCREEN_COUNT,
  PLAN_PREPARATION_MS,
  onboardingQuestions,
  visibleStep,
} from "@/state/onboarding-flow";
import { routeForStep } from "@/state/onboarding-routes";
import { InfoModal, Primary, TextAction } from "./shared";
import { completePaidOnboarding } from "@/state/onboarding-access";

type ScreenContext = {
  draft: OnboardingDraft;
  plan: OnboardingPlan;
  name: string;
  prepared: boolean;
  preparationError: string | null;
  retryPreparation: () => void;
  expanded: boolean;
  setExpanded: Dispatch<SetStateAction<boolean>>;
  answer: (field: keyof OnboardingAnswers, value: string) => void;
  restart: () => void;
  exportPath: () => Promise<void>;
  finish: () => Promise<void>;
};
const FlowContext = createContext<ScreenContext | null>(null);
export function useOnboardingScreen() {
  const context = useContext(FlowContext);
  if (!context) throw new Error("Onboarding screen is outside its flow");
  return context;
}

const muted = colors.soft;

export function OnboardingFlow({
  screen,
  Content,
}: {
  screen: number;
  Content: ComponentType;
}) {
  const { data } = useAppStore();
  const draft = data.onboardingDraft || initialOnboardingDraft();
  const { toast } = useFeedback();
  const inset = useSafeAreaInsets();
  const [prepared, setPrepared] = useState(false);
  const [preparationError, setPreparationError] = useState<string | null>(null);
  const [preparationAttempt, setPreparationAttempt] = useState(0);
  const preparationElapsed = useRef(false);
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
  const hero = screen === 1 || screen === 14 || screen === 15;
  const current = visibleStep(draft);
  const question = onboardingQuestions[draft.step];
  const [mountedStep] = useState(() => current);
  useEffect(() => {
    if (screen !== 17) return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => listener.remove();
  }, [screen]);
  useEffect(() => {
    if (screen !== mountedStep) router.replace(routeForStep(mountedStep));
  }, [screen, mountedStep]);

  useEffect(() => {
    if (screen !== 11 || draft.step !== 10) return;
    let active = true;
    const timer = setTimeout(() => {
      preparationElapsed.current = true;
      void commit((d) => ({
        ...d,
        onboardingDraft: {
          ...d.onboardingDraft,
          plan: buildPlan(d.onboardingDraft.answers),
        },
      }))
        .then(() => {
          if (active) setPrepared(true);
        })
        .catch(() => {
          if (active) {
            setPreparationError("Your plan could not be saved. Please try again.");
          }
        });
    }, preparationElapsed.current ? 0 : PLAN_PREPARATION_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [screen, draft.step, preparationAttempt]);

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
  function restoreDraft(previous: OnboardingDraft) {
    void commit((d) => ({ ...d, onboardingDraft: previous })).catch(() => undefined);
  }
  async function go(step: number, benefitSeen = false) {
    const previous = draft;
    try {
      await commit((d) => ({
        ...d,
        onboardingDraft: { ...d.onboardingDraft, step, benefitSeen },
      }));
      setExpanded(false);
      router.replace(routeForStep(step + 1 + (benefitSeen ? 1 : 0)));
    } catch {
      restoreDraft(previous);
      toast("Your progress could not be saved. Please try again.");
    }
  }
  function back() {
    if (draft.step === 14 && draft.benefitSeen) void go(14, false);
    else if (draft.step > 0) void go(draft.step === 11 ? 9 : draft.step - 1);
  }
  async function next() {
    if (busy) return;
    if (question && !draft.answers[question.field]) return;
    if (draft.step === 10 && !prepared) return;
    if (draft.step === 14) {
      if (draft.benefitSeen) void go(15);
      else void go(14, true);
      return;
    }
    if (
      draft.step === 9 &&
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.answers.time || "20:30")
    ) {
      toast("Choose a valid prayer time.");
      return;
    }
    if (draft.step === 9 && Platform.OS === "ios") {
      setBusy(true);
      try {
        await Notifications.requestPermissionsAsync({
          ios: { allowAlert: true, allowBadge: false, allowSound: false },
        });
      } catch {
        toast("Notification permission could not be requested. You can still continue.");
      } finally {
        setBusy(false);
      }
    }
    if (draft.step < 14) void go(draft.step + 1);
  }
  async function skip() {
    const previous = draft;
    try {
      const nextStep = draft.step + 1;
      await commit((d) => ({
        ...d,
        onboardingDraft: {
          ...d.onboardingDraft,
          answers: question
            ? {
                ...d.onboardingDraft.answers,
                [question.field]: "Prefer not to say",
              }
            : draft.step === 5
              ? { ...d.onboardingDraft.answers, name: "" }
              : d.onboardingDraft.answers,
          plan: null,
          step: nextStep,
          benefitSeen: false,
        },
      }));
      router.replace(routeForStep(nextStep + 1));
    } catch {
      restoreDraft(previous);
      toast("Your progress could not be saved. Please try again.");
    }
  }
  function restart() {
    setModal({
      title: "Start again?",
      body: "This clears the answers and starting path saved by this onboarding. Your conversations will stay as they are.",
      confirm: "Clear answers and restart",
      onConfirm: () => {
        const previous = draft;
        void commit((d) => ({
          ...d,
          onboardingDraft: initialOnboardingDraft(),
        }))
          .then(() => {
            setModal(null);
            router.replace(routeForStep(1));
          })
          .catch(() => {
            restoreDraft(previous);
            toast("Your progress could not be saved. Please try again.");
          });
      },
    });
  }
  async function finish() {
    if (busy) return;
    setBusy(true);
    try {
      await completePaidOnboarding();
      router.replace("/Screens/Home");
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
  const nextDisabled = !!question && !draft.answers[question.field];
  if (screen !== current) return null;
  return (
    <FlowContext.Provider
      value={{
        draft,
        plan,
        name,
        prepared,
        preparationError,
        retryPreparation: () => {
          setPreparationError(null);
          setPreparationAttempt((attempt) => attempt + 1);
        },
        expanded,
        setExpanded,
        answer,
        restart,
        exportPath,
        finish,
      }}
    >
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
        {screen !== 17 && <View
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
            accessibilityValue={{
              min: 1,
              max: ONBOARDING_SCREEN_COUNT,
              now: current,
            }}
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
                width: `${(current / ONBOARDING_SCREEN_COUNT) * 100}%`,
                height: "100%",
                backgroundColor: colors.blue,
              }}
            />
          </View>
          <Copy style={{ fontSize: 10, color: hero ? "white" : muted }}>
            {current} of {ONBOARDING_SCREEN_COUNT}
          </Copy>
        </View>}
        {screen === 17 ? (
          <Content />
        ) : <ScrollView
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
          <Content />
        </ScrollView>}
        {screen !== 17 && <View
          style={{
            paddingHorizontal: 23,
            paddingTop: 12,
            paddingBottom: 16 + Math.max(inset.bottom, 9),
            backgroundColor: hero ? "transparent" : colors.cream,
          }}
        >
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
                          ? "See subscription options →"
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
        </View>}
        {modal && <InfoModal {...modal} onClose={() => setModal(null)} />}
      </KeyboardAvoidingView>
    </FlowContext.Provider>
  );
}
