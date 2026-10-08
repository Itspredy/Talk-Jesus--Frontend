import type {
  OnboardingAnswers,
  OnboardingDraft,
  OnboardingPlan,
} from "./model";

export type Question = {
  field: keyof OnboardingAnswers;
  tag: string;
  title: string;
  copy: string;
  options: readonly (readonly [string, string?])[];
  optional?: boolean;
};

export const onboardingQuestions: Partial<Record<number, Question>> = {
  1: {
    field: "goal",
    tag: "Your journey",
    title: "What brings you here?",
    copy: "Choose what feels right today.",
    options: [
      ["Find peace"],
      ["Grow in faith"],
      ["Make time for prayer"],
      ["Talk things through"],
    ],
  },
  2: {
    field: "gender",
    tag: "A little about you",
    title: "How do you identify?",
    copy: "Optional. Share only what feels comfortable.",
    options: [["Woman"], ["Man"], ["Another identity"], ["Prefer not to say"]],
    optional: true,
  },
  3: {
    field: "age",
    tag: "A little about you",
    title: "What is your age range?",
    copy: "Optional. You can keep this to yourself.",
    options: [
      ["18–24"],
      ["25–34"],
      ["35–44"],
      ["45–54"],
      ["55+"],
      ["Prefer not to say"],
    ],
    optional: true,
  },
  6: {
    field: "pain",
    tag: "What is on your heart",
    title: "What weighs on you?",
    copy: "You can keep this broad. There is no need to share details.",
    options: [
      ["Worry and overthinking"],
      ["Feeling lonely"],
      ["Uncertainty"],
      ["Something else"],
    ],
  },
  7: {
    field: "when",
    tag: "Your prayer rhythm",
    title: "When would you like to pray?",
    copy: "Choose a moment that fits naturally into your day.",
    options: [
      ["When I wake up"],
      ["During the day"],
      ["At night"],
      ["It varies"],
    ],
  },
  8: {
    field: "style",
    tag: "Your first conversation",
    title: "How would you like to begin?",
    copy: "Choose how you would like to start your first chat.",
    options: [
      ["A gentle conversation", "Talk about what’s on my mind"],
      ["A prayer", "Help me find words for a prayer"],
      ["A question to think about", "Ask me a thoughtful question"],
      ["I am still exploring", "I’m not sure yet"],
    ],
  },
};

export function buildPlan(a: OnboardingAnswers): OnboardingPlan {
  const rhythm =
    a.when === "When I wake up"
      ? "morning"
      : a.when === "During the day"
        ? "daytime"
        : a.when === "At night"
          ? "evening"
          : "flexible";
  const concern = a.pain || "what is on your mind";
  const opener =
    a.style === "A prayer"
      ? `Help me with ${concern.toLowerCase()} through a prayer.`
      : a.style === "A question to think about"
        ? `Give me a thoughtful question about ${concern.toLowerCase()}.`
        : `I would like to talk through ${concern.toLowerCase()}. Where can I begin?`;
  return {
    goal: a.goal || "Make space for reflection",
    concern,
    style: a.style || "A gentle conversation",
    rhythm,
    time: a.time || "20:30",
    opener,
  };
}

export const ONBOARDING_SCREEN_COUNT = 17;
export const PLAN_PREPARATION_MS = 4000;

export function visibleStep(draft: OnboardingDraft): number {
  const step = Math.max(0, Math.min(15, draft.step));
  if (step === 15) return 17;
  return step + 1 + (step === 14 && draft.benefitSeen ? 1 : 0);
}

export function formatPrayerTime(value: string): string {
  const [hour, minute] = value.split(":").map(Number);
  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  )
    return "8:30 PM";
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}

export function previewReply(style?: string): string {
  if (style === "A prayer")
    return "You could begin: “God, help me face what I cannot control with patience and courage.”";
  if (style === "A question to think about")
    return "What is one small thing within your control today?";
  return "What feels most difficult right now? We can take it one thought at a time.";
}

export function planRows(
  p: OnboardingPlan,
): readonly [string, string, string][] {
  const prayer = p.style === "A prayer";
  const styleTitle = prayer
    ? "Begin with a prayer"
    : p.style === "A question to think about"
      ? "Start with a thoughtful question"
      : "Start with a conversation";
  const styleCopy = prayer
    ? "Find words for what is on your heart."
    : p.style === "A question to think about"
      ? "Take a moment to think things through."
      : "Put your thoughts into words, one at a time.";
  const timeTitle = {
    morning: "Make a little time each morning",
    daytime: "Pause during your day",
    evening: "Set aside a quiet evening moment",
    flexible: "Choose a moment that suits you",
  }[p.rhythm];
  return [
    [p.goal, `A starting point for ${p.concern.toLowerCase()}.`, p.goal],
    [styleTitle, styleCopy, p.style],
    [
      timeTitle,
      "A simple routine to try, without pressure.",
      p.rhythm === "morning"
        ? "When I wake up"
        : p.rhythm === "daytime"
          ? "During the day"
          : p.rhythm === "evening"
            ? "At night"
            : "It varies",
    ],
  ];
}
