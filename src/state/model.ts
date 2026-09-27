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
export type AppData = {
  version: 1;
  installationId: string;
  onboardingSeen: boolean;
  activeId: string | null;
  conversations: Conversation[];
  settings: Settings;
  verseSaved: boolean;
};
export const newId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
export const initialData = (): AppData => ({
  version: 1,
  installationId: newId(),
  onboardingSeen: false,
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
        text: "Peace be with you, Kunal. I'm glad you're here. What's on your heart today?",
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
