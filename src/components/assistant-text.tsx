import { View } from "react-native";
import { Copy } from "./ui";
import { colors, fonts } from "./theme";

export function AssistantText({ text }: { text: string }) {
  const clean = text
    .replace(/\r/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*-{3,}\s*$/gm, "")
    .trim();
  const lines = clean
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const parts =
    lines.length > 1
      ? lines
      : clean
          .split(/(?=\b\d+\.\s+)/)
          .map((part) => part.trim())
          .filter(Boolean);
  const bullets = lines.some((line) => /^[-•]\s+/.test(line));
  return (
    <View style={{ gap: 8 }}>
      {parts.map((part, index) => {
        const normalized = part.replace(/^[-•]\s+/, "");
        const match = normalized.match(/^(\d+)[.)]\s*(.+)$/);
        const number =
          match?.[1] ??
          (parts.length > 1 && bullets ? String(index + 1) : undefined);
        return (
          <View key={index} style={{ flexDirection: "row", gap: 8 }}>
            {number && (
              <Copy
                style={{
                  fontSize: 13,
                  lineHeight: 19,
                  color: colors.blueDark,
                  fontFamily: fonts.bold,
                }}
              >
                {number}.
              </Copy>
            )}
            <Copy
              selectable
              style={{
                fontSize: 13,
                lineHeight: 19,
                color: "#3a3029",
                flexShrink: 1,
              }}
            >
              {match?.[2] ?? normalized}
            </Copy>
          </View>
        );
      })}
    </View>
  );
}
