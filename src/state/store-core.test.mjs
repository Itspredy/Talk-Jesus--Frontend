import { test } from "node:test";
import assert from "node:assert/strict";
import { createAppStore } from "./store-core.ts";
function deferred() {
  let resolve, reject;
  const promise = new Promise((a, b) => {
    resolve = a;
    reject = b;
  });
  return { promise, resolve, reject };
}
async function setup(reply) {
  let saved = null;
  let fail = false;
  const store = createAppStore({
    readState: async () => saved,
    writeState: async (value) => {
      if (fail) throw new Error("Storage denied");
      saved = value;
    },
    deleteState: async () => {
      if (fail) throw new Error("Storage denied");
      saved = null;
    },
    reply,
  });
  await store.initialize();
  const id = await store.openConversation();
  return {
    store,
    id,
    saved: () => JSON.parse(saved),
    failStorage: () => {
      fail = true;
    },
  };
}
test("duplicate sends are prevented and replies stay in their original thread", async () => {
  const response = deferred();
  let calls = 0;
  const { store, id } = await setup(async () => {
    calls++;
    return response.promise;
  });
  const first = store.send(id, "First message");
  await store.send(id, "Duplicate tap");
  const other = await store.startNewConversation();
  await new Promise((resolve) => setImmediate(resolve));
  response.resolve("Reply for first thread");
  await first;
  const data = store.getSnapshot().data;
  assert.equal(calls, 1);
  assert.equal(data.activeId, other);
  assert.equal(
    data.conversations.find((t) => t.id === id).messages.at(-1).text,
    "Reply for first thread",
  );
  assert.equal(
    data.conversations.find((t) => t.id === other).messages.length,
    1,
  );
});
test("failed send survives persistence and retry reuses message and request identity", async () => {
  const requests = [];
  const { store, id, saved } = await setup(async (request) => {
    requests.push(request.message);
    if (requests.length === 1) throw new Error("Timed out");
    return "Recovered reply";
  });
  await store.setDraft(id, "Keep my words");
  await assert.rejects(store.send(id, "Keep my words"), /Timed out/);
  const failed = saved().conversations[0].messages.at(-1);
  assert.equal(failed.status, "failed");
  assert.equal(failed.text, "Keep my words");
  await store.send(id, "", undefined, failed.id);
  assert.equal(requests[0].id, requests[1].id);
  assert.equal(requests[0].requestKey, requests[1].requestKey);
  assert.equal(
    saved().conversations[0].messages.filter((m) => m.sender === "user").length,
    1,
  );
  assert.equal(
    saved().conversations[0].messages.at(-1).text,
    "Recovered reply",
  );
});
test("clearing data invalidates a pending reply and resets saved user state", async () => {
  const response = deferred();
  const { store, id, saved } = await setup(() => response.promise);
  const send = store.send(id, "Disposable pending message");
  await new Promise((resolve) => setImmediate(resolve));
  await store.clearLocalData();
  response.resolve("Late reply");
  await send;
  assert.deepEqual(store.getSnapshot().data.conversations, []);
  assert.deepEqual(saved().conversations, []);
  assert.equal(saved().verseSaved, false);
  assert.equal(saved().settings.autoplay, false);
});
test("failed deletion preserves existing local content and reports failure", async () => {
  const { store, id, failStorage } = await setup(async () => "Reply");
  await store.setDraft(id, "Do not lose this");
  failStorage();
  await assert.rejects(store.clearLocalData(), /Storage denied/);
  assert.equal(
    store.getSnapshot().data.conversations[0].draft,
    "Do not lose this",
  );
  assert.match(store.getSnapshot().error, /could not be cleared/);
});
test("storage failure prevents contacting the reply service and retains the unsent message", async () => {
  let calls = 0;
  const { store, id, failStorage } = await setup(async () => {
    calls++;
    return "Reply";
  });
  failStorage();
  await assert.rejects(store.send(id, "Retain this message"));
  assert.equal(calls, 0);
  const failed = store.getSnapshot().data.conversations[0].messages.at(-1);
  assert.equal(failed.text, "Retain this message");
  assert.equal(failed.status, "failed");
  assert.ok(failed.requestKey);
});
