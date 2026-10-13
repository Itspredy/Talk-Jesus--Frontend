import { requireNativeModule } from "expo";

type AppAttest = {
  isSupported(): boolean;
  getKeyId(): string | null;
  clearKeyId(): void;
  attest(challenge: string): Promise<{ keyId: string; attestation: string }>;
  assert(payload: string): Promise<string>;
};

export default requireNativeModule<AppAttest>("TalkJesusAppAttest");
