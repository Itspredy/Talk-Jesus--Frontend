import { useSyncExternalStore } from "react";
import { deleteState, readState, writeState } from "@/platform/storage";
import { createAppStore } from "./store-core";
import { ChatApiError, createChatClient } from "@/services/chat-api";
import { requireSubscriptionAccess } from "./subscription-access";
import { clearStartingPathExport } from "@/services/export-cache";
import { clearSession } from "@/services/chat-session";
import appAttest from "@/services/app-attest";
function fixtureReply(text: string) {
  if (/pray|prayer/i.test(text))
    return "Prayer can begin simply. Tell me what is on your heart, and we can take one gentle step together.";
  if (/strength|overwhelm|anxious|stress|afraid/i.test(text))
    return "Take one slow breath. You are not failing because you feel tired. Let us name what can wait, what needs care today, and who might help you carry it.";
  return "I hear you. You do not have to solve everything at once. What would feel like the kindest, most honest next step for you today?";
}
const failedFixtureKeys = new Set<string>();
const store = createAppStore({
  readState,
  writeState,
  deleteState,
  reply: async ({ message, conversation, installationId, scenario }) => {
    if (!__DEV__ || process.env.EXPO_PUBLIC_CHAT_MODE !== "fixture") {
      await requireSubscriptionAccess();
      const client = createChatClient({ installationId });
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);
      const messageIndex = conversation.messages.findIndex(item => item.id === message.id);
      const context = (messageIndex >= 0 ? conversation.messages.slice(0, messageIndex) : conversation.messages)
        .filter(item => item.text.trim() && !item.media && item.status !== "failed" && item.status !== "pending")
        .slice(-24)
        .map(item => ({ sender: item.sender, text: item.text }));
      try {
        const response = await client.sendText(message.text, context, {
          idempotencyKey: message.requestKey ?? message.id,
          signal: controller.signal,
        });
        return response.reply;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          throw new ChatApiError({ code: "provider_timeout", message: "The reply took too long. Your message is saved for retry.", status: 0, retryable: true });
        }
        throw error;
      } finally {
        clearTimeout(timeout);
      }
    }
    await new Promise((resolve) =>
      setTimeout(resolve, scenario === "slow" ? 4000 : 650),
    );
    const failures: Record<string, string> = {
      offline:
        "You appear to be offline. Your message is saved. Try again when connected.",
      timeout: "The reply took too long. Your message is saved for retry.",
      "rate-limit":
        "The service is busy. Please wait before retrying your saved message.",
      "invalid-response":
        "The service returned an unreadable response. Your message is saved for retry.",
    };
    if (
      scenario &&
      failures[scenario] &&
      !failedFixtureKeys.has(message.requestKey!)
    ) {
      failedFixtureKeys.add(message.requestKey!);
      throw new Error(failures[scenario]);
    }
    if (scenario === "safety")
      return "If you are in immediate danger, contact local emergency services now. Reach out to someone you trust who can stay with you. This AI conversation cannot replace urgent professional help.";
    return fixtureReply(message.text);
  },
});
export const {
  initialize,
  commit,
  openConversation,
  startNewConversation,
  setDraft,
  toggleHeart,
  clearLocalData: clearStoreData,
  deleteGuestProfile: deleteStoreGuestProfile,
  send,
} = store;
export async function clearLocalData() {
  await clearStoreData();
  clearStartingPathExport();
}
export async function deleteGuestProfile() {
  clearStartingPathExport();
  await deleteStoreGuestProfile();
  clearSession();
  appAttest.clearKeyId();
}
export function useAppStore() {
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );
}
