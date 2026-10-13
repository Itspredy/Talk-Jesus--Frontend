import CryptoKit
import DeviceCheck
import ExpoModulesCore
import Foundation

public class TalkJesusAppAttestModule: Module {
  private let service = DCAppAttestService.shared
  private let keyName = "TalkJesusAppAttestKeyId"

  public func definition() -> ModuleDefinition {
    Name("TalkJesusAppAttest")

    Function("isSupported") { service.isSupported }
    Function("getKeyId") { UserDefaults.standard.string(forKey: keyName) }
    Function("clearKeyId") { UserDefaults.standard.removeObject(forKey: keyName) }

    AsyncFunction("attest") { (challenge: String, promise: Promise) in
      guard service.isSupported else { promise.reject("UNSUPPORTED", "App Attest is unavailable"); return }
      service.generateKey { keyId, error in
        guard let keyId = keyId else { promise.reject("GENERATE_FAILED", error?.localizedDescription ?? "Could not generate key"); return }
        let hash = Data(SHA256.hash(data: Data(challenge.utf8)))
        self.service.attestKey(keyId, clientDataHash: hash) { attestation, error in
          guard let attestation = attestation else { promise.reject("ATTEST_FAILED", error?.localizedDescription ?? "Could not attest key"); return }
          UserDefaults.standard.set(keyId, forKey: self.keyName)
          promise.resolve(["keyId": keyId, "attestation": attestation.base64EncodedString()])
        }
      }
    }

    AsyncFunction("assert") { (payload: String, promise: Promise) in
      guard let keyId = UserDefaults.standard.string(forKey: keyName) else { promise.reject("UNKNOWN_KEY", "No App Attest key"); return }
      let hash = Data(SHA256.hash(data: Data(payload.utf8)))
      service.generateAssertion(keyId, clientDataHash: hash) { assertion, error in
        guard let assertion = assertion else { promise.reject("ASSERT_FAILED", error?.localizedDescription ?? "Could not sign request"); return }
        promise.resolve(assertion.base64EncodedString())
      }
    }
  }
}
