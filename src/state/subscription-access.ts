import { useSyncExternalStore } from "react";
import { hasSubscriptionAccess } from "@/services/revenuecat";

type Access = "loading" | "active" | "expired" | "error";
let access: Access = "loading";
const listeners = new Set<() => void>();
function set(value: Access) { access = value; listeners.forEach(listener => listener()); }
export function useSubscriptionAccess() { return useSyncExternalStore(listener => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => access, () => access); }
export function setSubscriptionAccess(active: boolean) { set(active ? "active" : "expired"); }
export async function refreshSubscriptionAccess() {
  try { setSubscriptionAccess(await hasSubscriptionAccess()); }
  catch { set("error"); }
  return access;
}
export async function requireSubscriptionAccess() {
  const result = await refreshSubscriptionAccess();
  if (result === "expired") throw new Error("Your subscription needs to be renewed or restored before sending. Your message is saved.");
  if (result !== "active") throw new Error("Your subscription could not be checked. Your message is saved; please retry.");
}
