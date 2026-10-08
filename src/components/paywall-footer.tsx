import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Copy } from "./ui";
import { colors } from "./theme";
import { legalLinks, openLegalLink } from "@/services/legal-links";

export function PaywallFooter({
  busy,
  error,
  onRestore,
  onRetry,
  onError,
}: {
  busy: boolean;
  error: string | null;
  onRestore?: () => void;
  onRetry: () => void;
  onError: (message: string) => void;
}) {
  const inset = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: Math.max(inset.bottom, 12),
        gap: 8,
        backgroundColor: colors.cream,
      }}
    >
      {error && (
        <>
          <Copy
            accessibilityRole="alert"
            style={{ color: "#a8443d", textAlign: "center", fontSize: 12 }}
          >
            {error}
          </Copy>
          <Button secondary disabled={busy} onPress={onRetry}>
            Try again
          </Button>
        </>
      )}
      {onRestore && (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={onRestore}
          style={{
            minHeight: 44,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Copy
            style={{
              color: colors.blueDark,
              fontSize: 13,
              opacity: busy ? 0.5 : 1,
            }}
          >
            Restore purchases
          </Copy>
        </Pressable>
      )}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        {(
          [
            ["Terms of Use", legalLinks.terms],
            ["Privacy Policy", legalLinks.privacy],
            ["Support", legalLinks.support],
          ] as const
        ).map(([label, url]) => (
          <Pressable
            key={label}
            accessibilityRole="link"
            onPress={() =>
              void openLegalLink(url).catch(() =>
                onError("Could not open the page. Please try again."),
              )
            }
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <Copy
              style={{
                color: colors.blueDark,
                textDecorationLine: "underline",
                fontSize: 12,
              }}
            >
              {label}
            </Copy>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
