import {
  type AppData,
  initialData,
  newConversation,
  restoreData,
  updateConversation,
  type Message,
  newId,
  type Media,
  type Conversation,
} from "./model.ts";

export type StoreDependencies = {
  readState: () => Promise<string | null>;
  writeState: (value: string) => Promise<void>;
  deleteState: () => Promise<void>;
  reply: (request: {
    message: Message;
    conversation: Conversation;
    installationId: string;
    scenario?: string;
  }) => Promise<string>;
};
export function createAppStore(dependencies: StoreDependencies) {
  const { readState, writeState, deleteState } = dependencies;
  type Snapshot = { data: AppData; ready: boolean; error: string | null };
  let snapshot: Snapshot = { data: initialData(), ready: false, error: null };
  const listeners = new Set<() => void>();
  let writes = Promise.resolve();
  let initialization: Promise<void> | undefined;
  let clearing = false;
  function publish(next: Snapshot) {
    snapshot = next;
    listeners.forEach((listener) => listener());
  }
  function initialize() {
    initialization ??= (async () => {
      try {
        const raw = await readState();
        const data = raw ? restoreData(raw) : initialData();
        await writeState(JSON.stringify(data));
        publish({ data, ready: true, error: null });
      } catch (error) {
        publish({
          ...snapshot,
          error:
            error instanceof Error
              ? error.message
              : "Your local storage is unavailable.",
        });
        initialization = undefined;
      }
    })();
    return initialization;
  }
  function commit(
    update: (data: AppData) => AppData,
    { optimistic = true }: { optimistic?: boolean } = {},
  ): Promise<void> {
    if (clearing)
      return Promise.reject(
        new Error("Local data is being cleared. Please wait."),
      );
    const data = update(snapshot.data);
    const consentChanged = snapshot.data.aiConsent?.acceptedAt !== data.aiConsent?.acceptedAt;
    if (optimistic) publish({ ...snapshot, data });
    const value = JSON.stringify(data);
    const result = writes.then(() => writeState(value));
    writes = result.catch(() => undefined);
    return result.then(
      () => {
        if (consentChanged) contentEpoch += 1;
        publish({ ...snapshot, ...(optimistic ? {} : { data }), error: null });
      },
      () => {
        publish({
          ...snapshot,
          error:
            "Your changes could not be saved. Keep this app open and try again.",
        });
        throw new Error("Your changes could not be saved.");
      },
    );
  }
  async function openConversation(id?: string) {
    if (id && snapshot.data.conversations.some((item) => item.id === id)) {
      await commit((data) => ({ ...data, activeId: id }));
      return id;
    }
    if (
      !id &&
      snapshot.data.activeId &&
      snapshot.data.conversations.some(
        (item) => item.id === snapshot.data.activeId,
      )
    )
      return snapshot.data.activeId;
    const conversation = newConversation();
    await commit((data) => ({
      ...data,
      activeId: conversation.id,
      conversations: [...data.conversations, conversation],
    }));
    return conversation.id;
  }
  async function startNewConversation() {
    const conversation = newConversation();
    await commit((data) => ({
      ...data,
      activeId: conversation.id,
      conversations: [...data.conversations, conversation],
    }));
    return conversation.id;
  }
  function setDraft(id: string, draft: string) {
    return commit((data) =>
      updateConversation(data, id, (conversation) => ({
        ...conversation,
        draft,
      })),
    );
  }
  function toggleHeart(id: string, messageId: string) {
    return commit((data) =>
      updateConversation(data, id, (conversation) => ({
        ...conversation,
        messages: conversation.messages.map((message) =>
          message.id === messageId
            ? { ...message, saved: !message.saved }
            : message,
        ),
      })),
    );
  }
  const sending = new Set<string>();
  let contentEpoch = 0;
  async function resetLocalData(onboardingSeen: boolean, deletePersisted = false) {
    if (clearing) throw new Error("Local data is already being cleared.");
    clearing = true;
    // Invalidate pending replies before replacing the saved state.
    contentEpoch += 1;
    try {
      await writes;
      const data = { ...initialData(), onboardingSeen };
      if (deletePersisted) await deleteState();
      else await writeState(JSON.stringify(data));
      publish({ data, ready: true, error: null });
    } catch (error) {
      // Failed deletion must keep the user's existing content visible.
      publish({
        ...snapshot,
        data: restoreData(JSON.stringify(snapshot.data)),
        error:
          deletePersisted
            ? "Guest profile could not be fully deleted. Please try again."
            : "Local data could not be cleared. Your content is still available.",
      });
      throw error;
    } finally {
      clearing = false;
    }
  }
  function clearLocalData() { return resetLocalData(true); }
  function deleteGuestProfile() { return resetLocalData(false, true); }
  async function send(
    id: string,
    text: string,
    media?: Media,
    retryId?: string,
    scenario?: string,
  ) {
    if (sending.has(id) || (!text.trim() && !media && !retryId)) return;
    if (snapshot.data.aiConsent?.version !== 1) throw new Error("Agree to AI sharing before sending. Your draft is saved.");
    sending.add(id);
    const epoch = contentEpoch;
    const conversation = snapshot.data.conversations.find(
      (item) => item.id === id,
    );
    if (!conversation) {
      sending.delete(id);
      throw new Error("This conversation is unavailable.");
    }
    const retry = conversation?.messages.find((item) => item.id === retryId);
    if (
      retryId &&
      (!retry ||
        retry.sender !== "user" ||
        retry.status !== "failed" ||
        retry.retryable === false)
    ) {
      sending.delete(id);
      throw new Error("This message cannot be retried.");
    }
    if (media || retry?.media) {
      sending.delete(id);
      throw new Error("Photos and voice notes are coming soon.");
    }
    const message: Message = retry
      ? { ...retry, status: "pending", error: undefined }
      : {
          id: newId(),
          sender: "user",
          text: text.trim(),
          media,
          createdAt: Date.now(),
          status: "pending",
          requestKey: newId(),
        };
    let replyReceived = false;
    try {
      await commit((data) =>
        updateConversation(data, id, (thread) => ({
          ...thread,
          draft: retry ? thread.draft : "",

          title:
            thread.title === "New conversation"
              ? message.text.slice(0, 34)
              : thread.title,
          updatedAt: Date.now(),
          messages: retry
            ? thread.messages.map((item) =>
                item.id === retry.id ? message : item,
              )
            : [...thread.messages, message],
        })),
      );
      const reply = await dependencies.reply({
        message,
        conversation: conversation!,
        installationId: snapshot.data.installationId,
        scenario,
      });
      replyReceived = true;
      if (epoch !== contentEpoch) return;
      await commit((data) =>
        updateConversation(data, id, (thread) => ({
          ...thread,
          updatedAt: Date.now(),
          messages: [
            ...thread.messages.map((item) =>
              item.id === message.id
                ? { ...item, status: "sent" as const }
                : item,
            ),
            {
              id: newId(),
              sender: "jesus",
              text: reply,
              createdAt: Date.now(),
            },
          ],
        })),
      );
      return reply;
    } catch (error) {
      if (epoch !== contentEpoch) return;
      // The reply is already visible in the optimistic state. A persistence
      // failure must not turn it into a failed send and offer a duplicate retry.
      if (replyReceived) throw error;
      await commit((data) =>
        updateConversation(data, id, (thread) => ({
          ...thread,
          messages: thread.messages.map((item) =>
            item.id === message.id
              ? {
                  ...item,
                  status: "failed",
                  retryable: !(error instanceof Error && "retryable" in error && error.retryable === false),
                  error:
                    error instanceof Error
                      ? error.message
                      : "The message could not be sent.",
                }
              : item,
          ),
        })),
      ).catch(() => undefined);
      throw error;
    } finally {
      sending.delete(id);
    }
  }
  return {
    initialize,
    commit,
    openConversation,
    startNewConversation,
    setDraft,
    toggleHeart,
    clearLocalData,
    deleteGuestProfile,
    send,
    getSnapshot: () => snapshot,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
