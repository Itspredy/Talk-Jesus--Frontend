import { Pressable, StyleSheet } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { Icon } from "./ui";

export function ReadResponseButton({
  status,
  onPress,
}: {
  status: "idle" | "speaking" | "paused";
  onPress: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const speaking = status === "speaking";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        speaking
          ? "Stop reading"
          : status === "paused"
            ? "Resume reading"
            : "Read response aloud"
      }
      accessibilityState={{ selected: speaking }}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 3 }}
      onPress={onPress}
      style={styles.hitArea}
    >
      <Animated.View
        style={[
          styles.button,
          speaking && styles.speaking,
          status === "paused" && styles.paused,
          {
            transform: [{ scale: speaking ? 1.08 : 1 }],
            transitionProperty: ["backgroundColor", "borderColor", "transform"],
            transitionDuration: reducedMotion ? 0 : 140,
            transitionTimingFunction: "ease-in-out",
          },
        ]}
      >
        <Icon
          name={speaking ? "square" : status === "paused" ? "play" : "volume-2"}
          size={13}
          color={status === "idle" ? "#8b663f" : "#8a501e"}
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
  paused: {
    borderColor: "rgba(201,139,50,.48)",
    backgroundColor: "rgba(255,248,233,.72)",
  },
});
