const key = "ttj_native_state_v1";
export async function readState(): Promise<string | null> {
  return localStorage.getItem(key);
}
export async function writeState(value: string): Promise<void> {
  localStorage.setItem(key, value);
}
