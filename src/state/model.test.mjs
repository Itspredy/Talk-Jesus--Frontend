import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initialData,
  newConversation,
  restoreData,
  updateConversation,
} from "./model.ts";
test("fresh installs contain no fictional conversation history", () => {
  const data = initialData();
  assert.deepEqual(data.conversations, []);
  assert.equal(data.onboardingSeen, false);
});
test("a reply update stays in its originating thread", () => {
  const a = newConversation();
  const b = newConversation();
  const data = { ...initialData(), activeId: b.id, conversations: [a, b] };
  const next = updateConversation(data, a.id, (item) => ({
    ...item,
    draft: "Origin only",
  }));
  assert.equal(next.activeId, b.id);
  assert.equal(next.conversations[0].draft, "Origin only");
  assert.equal(next.conversations[1].draft, "");
});
test("interrupted sends retain request keys and media for explicit retry", () => {
  const conversation = newConversation();
  const media = { uri: "local-note", kind: "voice", duration: 8 };
  conversation.messages.push({
    id: "send",
    sender: "user",
    text: "Voice reflection",
    status: "pending",
    requestKey: "same-key",
    createdAt: 1,
    media,
  });
  conversation.draft = "Keep this draft";
  const data = restoreData(
    JSON.stringify({ ...initialData(), conversations: [conversation] }),
  );
  const message = data.conversations[0].messages.at(-1);
  assert.equal(message.status, "failed");
  assert.equal(message.requestKey, "same-key");
  assert.deepEqual(message.media, media);
  assert.equal(data.conversations[0].draft, "Keep this draft");
});
test("unreadable versions are rejected rather than silently replaced", () => {
  assert.throws(() => restoreData('{"version":2}'));
});

test("old saved app data gains onboarding progress without losing conversations", () => {
  const conversation = newConversation();
  const old = initialData();
  delete old.onboardingDraft;
  old.onboardingSeen = true;
  old.conversations = [conversation];
  const restored = restoreData(JSON.stringify(old));
  assert.equal(restored.onboardingSeen, true);
  assert.equal(restored.conversations[0].id, conversation.id);
  assert.equal(restored.onboardingDraft.step, 0);
});

test("an unfinished onboarding position and answers survive restore", () => {
  const saved = initialData();
  saved.onboardingDraft.step = 9;
  saved.onboardingDraft.answers = { goal: "Find peace", time: "14:00" };
  const restored = restoreData(JSON.stringify(saved));
  assert.equal(restored.onboardingDraft.step, 9);
  assert.deepEqual(
    restored.onboardingDraft.answers,
    saved.onboardingDraft.answers,
  );
});

test("a saved draft on the removed paywall resumes on the final benefit screen", () => {
  const saved = initialData();
  saved.onboardingDraft.step = 15;
  saved.onboardingDraft.benefitSeen = false;
  saved.onboardingDraft.answers = { goal: "Find peace" };
  const restored = restoreData(JSON.stringify(saved));
  assert.equal(restored.onboardingDraft.step, 14);
  assert.equal(restored.onboardingDraft.benefitSeen, true);
  assert.equal(restored.onboardingDraft.answers.goal, "Find peace");
});
