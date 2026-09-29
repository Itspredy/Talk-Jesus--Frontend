import { Linking } from "react-native";

const SITE = "https://talk-to-jesus-public.vercel.app";

export const legalLinks = {
  privacy: `${SITE}/privacy`,
  choices: `${SITE}/privacy#choices`,
  terms: `${SITE}/terms`,
  support: `${SITE}/support`,
} as const;

export function openLegalLink(url: (typeof legalLinks)[keyof typeof legalLinks]) {
  return Linking.openURL(url);
}
