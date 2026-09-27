import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { FeedbackOverlay } from "./feedback-overlay";
import { Button, Copy, Icon } from "./ui";
import { colors, fonts } from "./theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
type Action = {
  label: string;
  icon?: Parameters<typeof Icon>[0]["name"];
  run: () => void;
};
type Dialog = {
  title: string;
  text?: string;
  actions?: Action[];
  confirm?: { label: string; run: () => void };
  sheet?: boolean;
};
const Feedback = createContext<{
  toast: (message: string) => void;
  show: (dialog: Dialog) => void;
  close: () => void;
} | null>(null);
export function useFeedback() {
  const value = use(Feedback);
  if (!value) throw new Error("Feedback provider missing");
  return value;
}
export function FeedbackProvider({ children }: { children: ReactNode }) {
  const inset = useSafeAreaInsets();
  const [message, setMessage] = useState("");
  const [dialog, setDialog] = useState<Dialog | null>(null);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [message]);
  return (
    <Feedback
      value={{
        toast: setMessage,
        show: setDialog,
        close: () => setDialog(null),
      }}
    >
      {children}
      {message ? (
        <View
          accessibilityRole="alert"
          style={{
            pointerEvents: "none",
            position: "absolute",
            bottom: 110,
            left: 24,
            right: 24,
            borderRadius: 14,
            padding: 14,
            backgroundColor: "#33271f",
            zIndex: 60,
          }}
        >
          <Copy style={{ color: "#fff", textAlign: "center", fontSize: 12 }}>
            {message}
          </Copy>
        </View>
      ) : null}
      <FeedbackOverlay
        visible={!!dialog}
        onRequestClose={() => setDialog(null)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: dialog?.sheet ? "flex-end" : "center",
            alignItems: "center",
            backgroundColor: "rgba(28,23,19,.42)",
            padding: dialog?.sheet ? 0 : 24,
          }}
        >
          <Pressable
            accessibilityLabel="Dismiss dialog"
            accessibilityRole="button"
            onPress={() => setDialog(null)}
            style={{ position: "absolute", inset: 0 }}
          />
          <View
            accessibilityViewIsModal
            style={{
              width: "100%",
              maxWidth: 430,
              maxHeight: "90%",
              backgroundColor: colors.cream,
              borderRadius: dialog?.sheet ? 0 : 25,
              borderTopLeftRadius: dialog?.sheet ? 24 : 25,
              borderTopRightRadius: dialog?.sheet ? 24 : 25,
              overflow: "hidden",
            }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                padding: dialog?.sheet ? 18 : 24,
                paddingTop: dialog?.sheet ? 12 : 24,
                paddingBottom: dialog?.sheet ? 20 + inset.bottom : 24,
              }}
            >
              {dialog?.sheet && (
                <View
                  style={{
                    width: 42,
                    height: 4,
                    alignSelf: "center",
                    marginBottom: 16,
                    borderRadius: 4,
                    backgroundColor: "#d7cfc5",
                  }}
                />
              )}
              <Copy
                accessibilityRole="header"
                style={{
                  fontFamily: dialog?.sheet ? fonts.serif : fonts.display,
                  fontSize: dialog?.sheet ? 21 : 27,
                  fontWeight: dialog?.sheet ? "bold" : "normal",
                  marginBottom: 12,
                }}
              >
                {dialog?.title}
              </Copy>
              {dialog?.text ? (
                <Copy
                  selectable
                  style={{
                    color: colors.soft,
                    lineHeight: 22,
                    marginBottom: 20,
                  }}
                >
                  {dialog.text}
                </Copy>
              ) : null}
              {dialog?.actions?.map((action) => (
                <Pressable
                  key={action.label}
                  accessibilityRole="button"
                  onPress={() => {
                    setDialog(null);
                    action.run();
                  }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    minHeight: 48,
                    borderBottomWidth: 1,
                    borderColor: colors.line,
                  }}
                >
                  {action.icon && <Icon name={action.icon} size={19} />}
                  <Copy style={{ fontSize: 16 }}>{action.label}</Copy>
                </Pressable>
              ))}
              {!dialog?.actions && (
                <View style={{ flexDirection: "row", gap: 10 }}>
                  {dialog?.confirm && (
                    <Button
                      secondary
                      style={{ flex: 1 }}
                      onPress={() => setDialog(null)}
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    style={{ flex: 1 }}
                    onPress={() => {
                      const action = dialog?.confirm;
                      setDialog(null);
                      action?.run();
                    }}
                  >
                    {dialog?.confirm?.label ?? "Got it"}
                  </Button>
                </View>
              )}
              {dialog?.actions && !dialog.sheet && (
                <Button
                  secondary
                  onPress={() => setDialog(null)}
                  style={{ marginTop: 8 }}
                >
                  Close
                </Button>
              )}
            </ScrollView>
          </View>
        </View>
      </FeedbackOverlay>
    </Feedback>
  );
}
