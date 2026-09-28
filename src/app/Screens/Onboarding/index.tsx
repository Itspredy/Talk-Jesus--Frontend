import { Redirect, useLocalSearchParams } from "expo-router";
import { useAppStore } from "@/state/app-store";
import { routeForDraft, routeForStep } from "@/state/onboarding-routes";

export default function OnboardingEntry() {
  const { data } = useAppStore();
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  if (replay === "1") {
    return (
      <Redirect
        href={{ pathname: routeForStep(1), params: { replay: "1" } }}
      />
    );
  }
  return <Redirect href={routeForDraft(data.onboardingDraft)} />;
}
