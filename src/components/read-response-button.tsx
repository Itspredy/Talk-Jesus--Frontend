import { Pressable, StyleSheet } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { Icon } from "./ui";

export function ReadResponseButton({
  speaking,
  onPress,
}: {
  speaking: boolean;
  onPress: () => void;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={speaking ? "Stop reading" : "Read response aloud"}
      accessibilityState={{ selected: speaking }}
      hitSlop={10}
      onPress={onPress}
      style={styles.hitArea}
    >
      <Animated.View
        style={[
          styles.button,
          speaking && styles.speaking,
          {
            transform: [{ scale: speaking ? 1.08 : 1 }],
            transitionProperty: ["backgroundColor", "borderColor", "transform"],
            transitionDuration: reducedMotion ? 0 : 140,
            transitionTimingFunction: "ease-in-out",
          },
        ]}
      >
        <Icon
          name={speaking ? "square" : "volume-2"}
          size={13}
          color={speaking ? "#8a501e" : "#8b663f"}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hitArea: { width: 25, height: 22, marginLeft: 3 },
  button: {
    width: 25,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 5,
    borderColor: "rgba(126,88,48,.25)",
    backgroundColor: "rgba(255,248,233,.48)",
  },
  speaking: {
    borderColor: "rgba(201,139,50,.48)",
    backgroundColor: "rgba(245,211,159,.66)",
  },
});
