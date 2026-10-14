export type Media = { uri: string; kind: "photo" | "voice"; duration?: number };
export type Message = {
  id: string;
  sender: "user" | "jesus";
  text: string;
  createdAt: number;
  saved?: boolean;
  status?: "pending" | "sent" | "failed";
  requestKey?: string;
  error?: string;
  retryable?: boolean;
  media?: Media;
};
export type Conversation = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  draft: string;

  messages: Message[];
};
export type Settings = {
  voiceStyle: "Gentle" | "Calm" | "Warm";
  speed: number;
  autoplay: boolean;
  reminder: boolean;
  reminderTime: string;
};
export type OnboardingAnswers = Partial<
  Record<
    "goal" | "gender" | "age" | "name" | "pain" | "when" | "style" | "time",
    string
  >
>;
export type OnboardingPlan = {
  goal: string;
  concern: string;
  style: string;
  rhythm: "morning" | "daytime" | "evening" | "flexible";
  time: string;
  opener: string;
};
export type OnboardingDraft = {
  step: number;
  answers: OnboardingAnswers;
  plan: OnboardingPlan | null;
  benefitSeen: boolean;
};
export const initialOnboardingDraft = (): OnboardingDraft => ({
  step: 0,
  answers: {},
  plan: null,
  benefitSeen: false,
});
export type AppData = {
  version: 1;
  aiConsent?: { version: 1; acceptedAt: number } | null;
  installationId: string;
  onboardingSeen: boolean;
  onboardingDraft: OnboardingDraft;
  activeId: string | null;
  conversations: Conversation[];
  settings: Settings;
  verseSaved: boolean;
};
export const newId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
export const initialData = (): AppData => ({
  version: 1,
  aiConsent: null,
  installationId: newId(),
  onboardingSeen: false,
  onboardingDraft: initialOnboardingDraft(),
  activeId: null,
  conversations: [],
  settings: {
    voiceStyle: "Gentle",
    speed: 1,
    autoplay: false,
    reminder: true,
    reminderTime: "08:00",
  },
  verseSaved: false,
});
export function newConversation(): Conversation {
  const time = Date.now();
  return {
    id: newId(),
    title: "New conversation",
    createdAt: time,
    updatedAt: time,
    draft: "",
    messages: [
      {
        id: newId(),
        sender: "jesus",
        text: "Peace be with you. I'm glad you're here. What's on your heart today?",
        createdAt: time,
      },
    ],
  };
}
export function restoreData(raw: string): AppData {
  const data = JSON.parse(raw) as AppData;
  if (
    data.version !== 1 ||
    typeof data.installationId !== "string" ||
    !Array.isArray(data.conversations) ||
    !data.settings
  )
    throw new Error(
      "Saved data could not be read. Your stored copy has not been changed.",
    );
  const draft = data.onboardingDraft;
  data.aiConsent = data.aiConsent?.version === 1 && Number.isFinite(data.aiConsent.acceptedAt) ? data.aiConsent : null;
  data.onboardingDraft = {
    step: Number.isInteger(draft?.step)
      ? Math.max(0, Math.min(15, draft.step))
      : 0,
    answers:
      draft?.answers && typeof draft.answers === "object" ? draft.answers : {},
    plan: draft?.plan && typeof draft.plan === "object" ? draft.plan : null,
    benefitSeen:
      draft?.benefitSeen === true ||
      (Number.isInteger(draft?.step) && draft.step > 14),
  };
  for (const conversation of data.conversations) {
    if (
      typeof conversation.id !== "string" ||
      !Array.isArray(conversation.messages) ||
      typeof conversation.draft !== "string"
    )
      throw new Error(
        "Saved conversations could not be read. Your stored copy has not been changed.",
      );
    conversation.messages = conversation.messages.map((message) =>
      message.status === "pending"
        ? {
            ...message,
            status: "failed",
            error: "This send was interrupted. Tap Retry when you are ready.",
            retryable: true,
          }
        : message,
    );
  }
  return data;
}
export function updateConversation(
  data: AppData,
  id: string,
  update: (conversation: Conversation) => Conversation,
): AppData {
  return {
    ...data,
    conversations: data.conversations.map((conversation) =>
      conversation.id === id ? update(conversation) : conversation,
    ),
  };
}
