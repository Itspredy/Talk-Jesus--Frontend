import { secureChatBody } from "./chat-session";

export type ChatRole = "user" | "jesus";

export type ChatContextMessage = {
  sender: ChatRole;
  text: string;
};

export type ChatProvider = "groq" | "mock" | "safety-fallback";

export type ChatReply = {
  requestId: string;
  provider: ChatProvider;
  model: string | null;
  reply: string;
  retryable: false;
};

export type ApiHealth = {
  requestId: string;
  ok: true;
  ready: boolean;
  environment: string;
  provider: "groq" | "unavailable";
  model: string | null;
};

export type ChatErrorCode =
  | "network_unavailable"
  | "invalid_response"
  | "invalid_request"
  | "invalid_message"
  | "message_too_long"
  | "body_too_large"
  | "coming_soon"
  | "rate_limited"
  | "provider_rate_limited"
  | "provider_timeout"
  | "provider_unavailable"
  | "temporarily_unavailable"
  | "not_found"
  | "subscription_required"
  | "session_expired"
  | "invalid_assertion"
  | "entitlement_unavailable"
  | "unknown_key"
  | "unknown_error";
const development = typeof __DEV__ !== "undefined" && __DEV__;

export class ChatApiError extends Error {
  readonly code: ChatErrorCode;
  readonly status: number;
  readonly retryable: boolean;
  readonly requestId?: string;

  constructor(input: {
    code: ChatErrorCode;
    message: string;
    status: number;
    retryable: boolean;
    requestId?: string;
  }) {
    super(input.message);
    this.name = "ChatApiError";
    this.code = input.code;
    this.status = input.status;
    this.retryable = input.retryable;
    this.requestId = input.requestId;
  }
}

type ChatClientOptions = {
  installationId: string;
  apiBaseUrl?: string;
  fetchImpl?: typeof fetch;
  secureBody?: typeof secureChatBody;
};

type ChatRequestOptions = {
  idempotencyKey: string;
  signal?: AbortSignal;
};

type ApiPayload = Record<string, unknown>;

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL;

function normalizeBaseUrl(value: string | undefined): string {
  const baseUrl = value?.trim().replace(/\/+$/, "");
  if (!baseUrl) {
    throw new ChatApiError({
      code: "temporarily_unavailable",
      message: "The chat service is not configured yet.",
      status: 0,
      retryable: false,
    });
  }
  if (!development && /staging/i.test(new URL(baseUrl).hostname)) {
    throw new ChatApiError({ code: "temporarily_unavailable", message: "The release chat service points to staging.", status: 0, retryable: false });
  }
  return baseUrl;
}

function isApiPayload(value: unknown): value is ApiPayload {
  return typeof value === "object" && value !== null;
}

function asChatErrorCode(value: string | undefined): ChatErrorCode {
  const knownCodes: ChatErrorCode[] = [
    "network_unavailable", "invalid_response", "invalid_request", "invalid_message",
    "message_too_long", "body_too_large", "coming_soon", "rate_limited",
    "provider_rate_limited", "provider_timeout", "provider_unavailable",
    "temporarily_unavailable", "not_found", "unknown_error",
    "subscription_required", "session_expired", "invalid_assertion", "entitlement_unavailable", "unknown_key",
  ];
  return knownCodes.includes(value as ChatErrorCode) ? value as ChatErrorCode : "unknown_error";
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new ChatApiError({
      code: "invalid_response",
      message: "The chat service returned an unreadable response.",
      status: response.status,
      retryable: true,
    });
  }
}

export function createChatClient(options: ChatClientOptions) {
  const baseUrl = normalizeBaseUrl(options.apiBaseUrl ?? configuredApiUrl);
  const fetcher = options.fetchImpl ?? fetch;

  async function getHealth(signal?: AbortSignal): Promise<ApiHealth> {
    let response: Response;
    try {
      response = await fetcher(`${baseUrl}/api/health`, { method: "GET", signal });
    } catch (error) {
      if (error instanceof ChatApiError) throw error;
      if (error instanceof Error && error.name === "AbortError") throw error;
      throw new ChatApiError({
        code: "network_unavailable",
        message: "You appear to be offline. Your message is still available to retry.",
        status: 0,
        retryable: true,
      });
    }

    const payload = await readJson(response);
    if (!response.ok || !isApiPayload(payload) || payload.ok !== true || typeof payload.requestId !== "string") {
      throw new ChatApiError({
        code: "invalid_response",
        message: "The chat service health check failed.",
        status: response.status,
        retryable: true,
      });
    }
    return payload as ApiHealth;
  }

  async function sendText(
    message: string,
    context: ChatContextMessage[],
    requestOptions: ChatRequestOptions,
  ): Promise<ChatReply> {
    if (!requestOptions.idempotencyKey.trim()) {
      throw new ChatApiError({
        code: "invalid_request",
        message: "A request key is required so a retry can safely reuse the same send.",
        status: 0,
        retryable: false,
      });
    }

    let secure: Awaited<ReturnType<typeof secureChatBody>>;
    try { secure = await (options.secureBody ?? secureChatBody)(message, context, requestOptions.idempotencyKey); }
    catch (error) {
      const code = error && typeof error === "object" && "code" in error && typeof error.code === "string" ? asChatErrorCode(error.code) : "temporarily_unavailable";
      throw new ChatApiError({ code, message: error instanceof Error ? error.message : "Secure chat is unavailable. Please retry.", status: 0, retryable: true });
    }
    let response: Response;
    try {
      response = await fetcher(`${baseUrl}/api/v1/chat`, {
        method: "POST",
        signal: requestOptions.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${secure.token}`,
          "Idempotency-Key": requestOptions.idempotencyKey,
        },
        body: JSON.stringify(secure.body),
      });
    } catch (error) {
      if (error instanceof ChatApiError) throw error;
      if (error instanceof Error && error.name === "AbortError") throw error;
      throw new ChatApiError({
        code: "network_unavailable",
        message: "You appear to be offline. Your message is still available to retry.",
        status: 0,
        retryable: true,
      });
    }

    const payload = await readJson(response);
    if (!response.ok) {
      const errorPayload = isApiPayload(payload) ? payload : {};
      throw new ChatApiError({
        code: asChatErrorCode(typeof errorPayload.error === "string" ? errorPayload.error : undefined),
        message: typeof errorPayload.message === "string" ? errorPayload.message : "The message could not be sent.",
        status: response.status,
        retryable: errorPayload.retryable === true,
        requestId: typeof errorPayload.requestId === "string" ? errorPayload.requestId : undefined,
      });
    }

    if (
      !isApiPayload(payload)
      || typeof payload.requestId !== "string"
      || typeof payload.reply !== "string"
      || !["groq", "mock", "safety-fallback"].includes(String(payload.provider))
      || !(typeof payload.model === "string" || payload.model === null || (payload.provider === "safety-fallback" && payload.model === undefined))
      || payload.retryable !== false
    ) {
      throw new ChatApiError({
        code: "invalid_response",
        message: "The chat service returned an incomplete response.",
        status: response.status,
        retryable: true,
      });
    }

    if (!development && payload.provider === "mock") {
      throw new ChatApiError({ code: "invalid_response", message: "The chat service returned a test reply. Your message is saved for retry.", status: response.status, retryable: true });
    }

    return { ...payload, model: payload.model ?? null } as ChatReply;
  }

  return { getHealth, sendText };
}
