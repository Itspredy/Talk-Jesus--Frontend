import { Platform, View } from "react-native";
import { Copy, Icon } from "./ui";
import { colors, fonts } from "./theme";
export function WebStatus({
  light = false,
  chat = false,
}: {
  light?: boolean;
  chat?: boolean;
}) {
  if (Platform.OS !== "web") return null;
  const color = light ? "#fff" : colors.ink;
  return (
    <View
      style={{
        height: chat ? 39 : 49,
        paddingHorizontal: chat ? 21 : 22,
        justifyContent: "space-between",
        flexDirection: "row",
        alignItems: chat ? "flex-end" : "flex-start",
        paddingTop: 14,
        paddingBottom: chat ? 7 : 0,
      }}
    >
      <Copy style={{ fontSize: chat ? 12 : 13, fontFamily: fonts.bold, color }}>
        9:41
      </Copy>
      <View style={{ flexDirection: "row", gap: 5 }}>
        {(["bar-chart-2", "wifi", "battery"] as const).map((name) => (
          <Icon key={name} name={name} size={15} color={color} />
        ))}
      </View>
    </View>
  );
}
