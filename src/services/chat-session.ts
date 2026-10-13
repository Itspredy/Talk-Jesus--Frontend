export async function secureChatBody(_message: string, _messages: { sender: string; text: string }[], _requestKey: string): Promise<{ body: object; token: string }> {
  throw new Error("Secure AI chat is available in the iPhone app.");
}
export function clearSession() {}
