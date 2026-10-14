import Purchases from "react-native-purchases";
import appAttest from "./app-attest";
import { initializeRevenueCat } from "./revenuecat";

const baseUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "");
let cached: { value: string; expiresAt: number; appUserId: string } | null = null;

async function request(path: string, body?: object) {
  if (!baseUrl) throw new Error("The chat service is not configured.");
  const response = await fetch(`${baseUrl}${path}`, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error("Your subscription or secure session could not be verified. Please retry or Restore purchases."), { code: data.error });
  return data;
}

async function challenge(): Promise<string> {
  return (await request("/api/v1/session/challenge")).challenge;
}

async function session(appUserId: string) {
  if (cached?.appUserId === appUserId && cached.expiresAt > Date.now() + 15_000) return cached.value;
  let result;
  if (!appAttest.isSupported()) {
    result = await request("/api/v1/session/limited", { appUserId, attestSupported: false });
  } else {
    let keyId = appAttest.getKeyId();
    if (keyId) {
      const nonce = await challenge();
      const payload = JSON.stringify({ challenge: nonce, appUserId, keyId });
      const assertion = await appAttest.assert(payload);
      try {
        result = await request("/api/v1/session/renew", { challenge: nonce, appUserId, keyId, assertion });
      } catch (error) {
        if ((error as { code?: string }).code !== "unknown_key") throw error;
        appAttest.clearKeyId();
        keyId = null;
      }
    }
    if (!keyId) {
      const nonce = await challenge();
      const attested = await appAttest.attest(nonce);
      result = await request("/api/v1/session/attest", { challenge: nonce, appUserId, ...attested });
    }
  }
  if (typeof result?.token !== "string" || !Number.isFinite(result.expiresIn)) throw new Error("The secure session response was invalid.");
  cached = { value: result.token, appUserId, expiresAt: Date.now() + result.expiresIn * 1000 };
  return result.token;
}

export async function secureChatBody(message: string, messages: { sender: string; text: string }[], requestKey: string) {
  await initializeRevenueCat();
  const appUserId = await Purchases.getAppUserID();
  const token = await session(appUserId);
  const signed = {
    challenge: appAttest.isSupported() ? await challenge() : undefined,
    appUserId,
    keyId: appAttest.isSupported() ? appAttest.getKeyId() : undefined,
    message,
    messages,
    modality: "text",
    requestKey,
  };
  const body = appAttest.isSupported()
    ? { ...signed, assertion: await appAttest.assert(JSON.stringify(signed)) }
    : { ...signed, attestSupported: false };
  return { body, token };
}

export function clearSession() { cached = null; }
