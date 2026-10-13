const unsupported = {
  isSupported: () => false,
  getKeyId: () => null,
  clearKeyId: () => undefined,
  attest: async (_challenge: string): Promise<{ keyId: string; attestation: string }> => { throw new Error("App Attest is only available on iPhone."); },
  assert: async (_payload: string): Promise<string> => { throw new Error("App Attest is only available on iPhone."); },
};
export default unsupported;
