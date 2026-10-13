import assert from "node:assert/strict";
import test from "node:test";
import { ChatApiError, createChatClient } from "./chat-api.ts";

const baseOptions = { apiBaseUrl: "https://api.example.test/", installationId: "installation-test", secureBody: async (message, messages, requestKey) => ({ token: "signed-session", body: { message, messages, modality: "text", requestKey } }) };

test("sends text to the versioned API without exposing a provider secret", async () => {
  let sentUrl = "";
  let sentOptions;
  const client = createChatClient({
    ...baseOptions,
    fetchImpl: async (url, options) => {
      sentUrl = String(url);
      sentOptions = options;
      return Response.json({ requestId: "req-1", provider: "groq", model: "test", reply: "A calm reply.", retryable: false });
    },
  });

  const reply = await client.sendText("I feel worried.", [{ sender: "user", text: "Hello" }], { idempotencyKey: "send-1" });

  assert.equal(sentUrl, "https://api.example.test/api/v1/chat");
  assert.equal(reply.reply, "A calm reply.");
  assert.equal(sentOptions.headers["X-Installation-Id"], undefined);
  assert.equal(sentOptions.headers["Idempotency-Key"], "send-1");
  assert.equal(sentOptions.headers.Authorization, "Bearer signed-session");
  assert.deepEqual(JSON.parse(sentOptions.body), {
    message: "I feel worried.",
    messages: [{ sender: "user", text: "Hello" }],
    modality: "text",
    requestKey: "send-1",
  });
});

test("keeps retry identity stable when the caller retries a failed send", async () => {
  const keys = [];
  let attempt = 0;
  const client = createChatClient({
    ...baseOptions,
    fetchImpl: async (_url, options) => {
      keys.push(options.headers["Idempotency-Key"]);
      attempt += 1;
      if (attempt === 1) throw new TypeError("offline");
      return Response.json({ requestId: "req-2", provider: "groq", model: "test", reply: "Try again gently.", retryable: false });
    },
  });

  await assert.rejects(client.sendText("Draft retained", [], { idempotencyKey: "same-send" }), {
    code: "network_unavailable",
    retryable: true,
  });
  const reply = await client.sendText("Draft retained", [], { idempotencyKey: "same-send" });

  assert.deepEqual(keys, ["same-send", "same-send"]);
  assert.equal(reply.reply, "Try again gently.");
});

test("maps API errors into typed, user-safe errors", async () => {
  const client = createChatClient({
    ...baseOptions,
    fetchImpl: async () => Response.json({ error: "provider_timeout", message: "Please try again.", retryable: true, requestId: "req-3" }, { status: 504 }),
  });

  await assert.rejects(client.sendText("Hello", [], { idempotencyKey: "send-3" }), (error) => {
    assert.ok(error instanceof ChatApiError);
    assert.equal(error.code, "provider_timeout");
    assert.equal(error.status, 504);
    assert.equal(error.retryable, true);
    assert.equal(error.requestId, "req-3");
    return true;
  });
});

test("maps unsupported voice and image responses without retrying", async () => {
  const client = createChatClient({
    ...baseOptions,
    fetchImpl: async () => Response.json({ error: "coming_soon", message: "Voice notes and image messages are coming soon.", retryable: false }, { status: 409 }),
  });

  await assert.rejects(client.sendText("voice payload", [], { idempotencyKey: "send-4" }), {
    code: "coming_soon",
    retryable: false,
  });
});

test("health check returns safe service status", async () => {
  const client = createChatClient({
    ...baseOptions,
    fetchImpl: async () => Response.json({ requestId: "req-health", ok: true, environment: "staging", provider: "groq", model: "test" }),
  });

  assert.equal((await client.getHealth()).environment, "staging");
});

test("release client refuses mock replies", async () => {
  const client = createChatClient({
    ...baseOptions,
    fetchImpl: async () => Response.json({ requestId: "mock", provider: "mock", model: null, reply: "Canned text", retryable: false }),
  });
  await assert.rejects(client.sendText("Hello", [], { idempotencyKey: "mock-check" }), { code: "invalid_response" });
});
