import { Redirect } from "expo-router";
import { useAppStore } from "@/state/app-store";

export default function Index() {
  const { data } = useAppStore();
  return (
    <Redirect
      href={data.onboardingSeen ? "/Screens/Home" : "/Screens/Onboarding"}
    />
  );
}
