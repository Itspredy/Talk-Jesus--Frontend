import { View } from "react-native";
import { BottomNav, Copy } from "./ui";
import { colors, fonts } from "./theme";
export function PendingScreen({ title }: { title: string }) {
  return (
    <View style={{ flex: 1, padding: 18, backgroundColor: colors.plain }}>
      <Copy style={{ fontFamily: fonts.display, fontSize: 34 }}>{title}</Copy>
      <Copy>This screen is next in the approved implementation sequence.</Copy>
      <BottomNav />
    </View>
  );
}
