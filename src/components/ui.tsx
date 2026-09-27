import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, usePathname } from "expo-router";
import type { ComponentProps, ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, art } from "./theme";
export function Copy({
  children,
  style,
  ...props
}: ComponentProps<typeof Text>) {
  return (
    <Text
      {...props}
      style={[
        { fontFamily: fonts.body, color: colors.ink, fontSize: 14 },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Icon({
  name,
  size = 20,
  color = colors.ink,
}: {
  name: ComponentProps<typeof Feather>["name"];
  size?: number;
  color?: string;
}) {
  return <Feather name={name} size={size} color={color} />;
}
export function IconButton({
  name,
  label,
  onPress,
  disabled,
  style,
  color,
}: {
  name: ComponentProps<typeof Feather>["name"];
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        style,
        { opacity: disabled ? 0.45 : pressed ? 0.7 : 1 },
      ]}
    >
      <Icon name={name} color={color} />
    </Pressable>
  );
}
export function Button({
  children,
  onPress,
  secondary,
  style,
  textStyle,
  disabled,
  icon,
  iconSize = 16,
}: {
  children: ReactNode;
  onPress: () => void;
  secondary?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  icon?: ComponentProps<typeof Feather>["name"];
  iconSize?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        icon && { flexDirection: "row", gap: 7 },
        { opacity: disabled ? 0.45 : pressed ? 0.75 : 1 },
        style,
      ]}
    >
      {icon && (
        <Icon
          name={icon}
          size={iconSize}
          color={secondary ? colors.ink : "#fff"}
        />
      )}
      <Copy
        style={[
          {
            fontFamily: fonts.bold,
            color: secondary ? colors.ink : "#fff",
            textAlign: "center",
          },
          textStyle,
        ]}
      >
        {children}
      </Copy>
    </Pressable>
  );
}
export function Scene({
  children,
  chat = false,
}: {
  children: ReactNode;
  chat?: boolean;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Image
        source={art.sunrise}
        contentFit="cover"
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={
          chat
            ? [
                "rgba(221,239,249,.60)",
                "rgba(255,247,233,.22)",
                "rgba(56,38,26,.22)",
              ]
            : [
                "rgba(238,246,251,.28)",
                "rgba(255,248,232,.05)",
                "rgba(35,23,15,.68)",
              ]
        }
        locations={[0, 0.46, 1]}
        style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}
      />
      {children}
    </View>
  );
}
export function Avatar({ size = 43 }: { size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        boxShadow: "0 3px 12px rgba(64,43,25,.20)",
      }}
    >
      <Image
        source={art.avatar}
        contentFit="cover"
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: "#fff",
        }}
      />
    </View>
  );
}
export function BottomNav() {
  const pathname = usePathname();
  const inset = useSafeAreaInsets();
  return (
    <View style={[styles.nav, { bottom: 10 + Math.max(inset.bottom, 12) }]}>
      {(
        [
          ["/Screens/Home", "home", "Home"],
          ["/Screens/history", "clock", "History"],
          ["/Screens/daily", "book-open", "Daily"],
          ["/Screens/settings", "settings", "Settings"],
        ] as const
      ).map(([path, icon, label]) => (
        <Pressable
          key={path}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ selected: pathname === path }}
          onPress={() => router.replace(path)}
          style={[
            styles.navItem,
            pathname === path && { backgroundColor: "rgba(109,165,212,.14)" },
          ]}
        >
          <Icon
            name={icon}
            size={19}
            color={pathname === path ? colors.blueDark : "#76675c"}
          />
          <Copy
            style={{
              fontSize: 10,
              color: pathname === path ? colors.blueDark : "#76675c",
            }}
          >
            {label}
          </Copy>
        </Pressable>
      ))}
    </View>
  );
}
export const styles = StyleSheet.create({
  iconButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: "rgba(255,250,240,.8)",
  },
  button: {
    minHeight: 48,
    borderRadius: 15,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.blueDark,
    alignItems: "center",
    justifyContent: "center",
  },
  secondary: {
    backgroundColor: "#f3ece2",
    borderWidth: 1,
    borderColor: colors.line,
  },
  nav: {
    position: "absolute",
    left: 14,
    right: 14,
    height: 66,
    borderRadius: 28,
    flexDirection: "row",
    padding: 4,
    backgroundColor: "rgba(255,250,240,.94)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,.46)",
    boxShadow: "0 8px 30px rgba(41,28,19,.13)",
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    borderRadius: 22,
  },
});
