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
import { useEffect } from "react";
import {
  ActivityIndicator,
  Platform,
  View,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { initialize, useAppStore } from "@/state/app-store";
import { Copy, Button } from "@/components/ui";
import { FeedbackProvider } from "@/components/feedback";
import { colors } from "@/components/theme";
import { initializeRevenueCat } from "@/services/revenuecat";

function AppLayout() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    LibreCaslonDisplay_400Regular,
  });
  const store = useAppStore();
  const path = usePathname();
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  useEffect(() => {
    void initialize();
    // The onboarding paywall displays a retryable error if configuration fails.
    void initializeRevenueCat().catch(() => {});
  }, []);
  useEffect(() => {
    if (
      store.ready &&
      !store.data.onboardingSeen &&
      path !== "/Screens/onboarding" &&
      !path.startsWith("/Screens/Onboarding")
    )
      router.replace("/Screens/Onboarding");
  }, [store.ready, store.data.onboardingSeen, path]);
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
            path === "/Screens/onboarding" ||
            path.startsWith("/Screens/Onboarding")
              ? "light"
              : "dark"
          }
        />
        {!fontsLoaded || !store.ready ? (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
              gap: 16,
            }}
          >
            {store.error || fontError ? (
              <>
                <Copy selectable>{store.error ?? fontError?.message}</Copy>
                <Button
                  onPress={() => {
                    void initialize();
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
            />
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
