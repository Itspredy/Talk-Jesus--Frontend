import { Stack, router, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from "@expo-google-fonts/dm-sans";
import { LibreCaslonDisplay_400Regular } from "@expo-google-fonts/libre-caslon-display";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Platform,
  View,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { commit, initialize, useAppStore } from "@/state/app-store";
import { Copy, Button } from "@/components/ui";
import { FeedbackProvider } from "@/components/feedback";
import { colors } from "@/components/theme";
import { hasSubscriptionAccess, initializeRevenueCat, subscribeCustomerInfo } from "@/services/revenuecat";
import { refreshSubscriptionAccess, setSubscriptionAccess } from "@/state/subscription-access";
import { clearStartingPathExport } from "@/services/export-cache";
import { completePaidOnboarding } from "@/state/onboarding-access";

function AppLayout() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    LibreCaslonDisplay_400Regular,
  });
  const store = useAppStore();
  const [onboardingReady, setOnboardingReady] = useState(false);
  const [startupError, setStartupError] = useState<string | null>(null);
  const [startupAttempt, setStartupAttempt] = useState(0);
  const startupStarted = useRef(false);
  const path = usePathname();
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  useEffect(() => {
    void initialize();
    if (Platform.OS === "ios") { try { clearStartingPathExport(); } catch { /* Retry cleanup on clear or next launch. */ } }
    // The onboarding paywall displays a retryable error if configuration fails.
    void initializeRevenueCat().catch(() => {});
    void refreshSubscriptionAccess();
    const listener = AppState.addEventListener("change", state => { if (state === "active") void refreshSubscriptionAccess(); });
    const unsubscribe = subscribeCustomerInfo(setSubscriptionAccess);
    return () => { listener.remove(); unsubscribe(); };
  }, []);
  useEffect(() => {
    if (!store.ready || startupStarted.current) return;
    startupStarted.current = true;
    // This runs once per cold launch, never on foreground/StoreKit events.
    void initialize()
      .then(async () => {
        const { data } = store;
        if (data.onboardingSeen || data.onboardingDraft.step !== 15) {
          setOnboardingReady(true);
          return;
        }
        if (await hasSubscriptionAccess()) {
          await completePaidOnboarding();
        } else {
          await commit(
            (current) => ({
              ...current,
              onboardingDraft: {
                ...current.onboardingDraft,
                step: 11,
                benefitSeen: false,
              },
            }),
            { optimistic: false },
          );
        }
        setOnboardingReady(true);
      })
      .catch((cause) => {
        setStartupError(
          cause instanceof Error
            ? cause.message
            : "Your subscription could not be checked. Please try again.",
        );
      });
  }, [store, startupAttempt]);
  useEffect(() => {
    if (
      store.ready &&
      fontsLoaded &&
      onboardingReady &&
      !store.data.onboardingSeen &&
      path !== "/Screens/onboarding-legacy" &&
      !path.startsWith("/Screens/Onboarding")
    )
      router.replace("/Screens/Onboarding");
  }, [
    store.ready,
    store.data.onboardingSeen,
    fontsLoaded,
    onboardingReady,
    path,
  ]);
  const desktop = Platform.OS === "web" && width > 500;
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#d8e1e8",
      }}
    >
      <View
        style={{
          width: desktop ? 430 : "100%",
          height: desktop ? Math.min(890, height - 36) : "100%",
          overflow: "hidden",
          borderWidth: desktop ? 8 : 0,
          borderRadius: desktop ? 48 : 0,
          borderColor: "#26221f",
          backgroundColor: colors.cream,
          paddingTop:
            Platform.OS === "web" || path === "/Screens/Home" ? 0 : inset.top,
        }}
      >
        <StatusBar
          style={
            path === "/Screens/Home" ||
            path === "/Screens/onboarding-legacy" ||
            path.startsWith("/Screens/Onboarding")
              ? "light"
              : "dark"
          }
        />
        {!fontsLoaded || !store.ready || !onboardingReady ? (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
              gap: 16,
            }}
          >
            {startupError || store.error || fontError ? (
              <>
                <Copy selectable>
                  {startupError ?? store.error ?? fontError?.message}
                </Copy>
                <Button
                  onPress={() => {
                    if (!store.ready) void initialize();
                    else {
                      setStartupError(null);
                      startupStarted.current = false;
                      setStartupAttempt((attempt) => attempt + 1);
                    }
                  }}
                >
                  Try again
                </Button>
              </>
            ) : (
              <ActivityIndicator color={colors.blueDark} />
            )}
          </View>
        ) : (
          <FeedbackProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: "none",
                contentStyle: { backgroundColor: colors.cream },
              }}
            >
              <Stack.Screen
                name="Screens/Onboarding"
                options={{ gestureEnabled: false }}
              />
            </Stack>
          </FeedbackProvider>
        )}
        {Platform.OS === "web" && (
          <View
            style={{
              pointerEvents: "none",
              position: "absolute",
              top: desktop ? 9 : 7,
              alignSelf: "center",
              width: 116,
              height: 30,
              borderRadius: 18,
              backgroundColor: "#171513",
              zIndex: 100,
            }}
          />
        )}
      </View>
    </View>
  );
}
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppLayout />
    </SafeAreaProvider>
  );
}
