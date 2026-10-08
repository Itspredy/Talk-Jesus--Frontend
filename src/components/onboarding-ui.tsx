import { useEffect, useState, type PropsWithChildren } from "react";
import { AccessibilityInfo, Platform, StyleSheet, TextInput, View } from "react-native";
import { Image } from "expo-image";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  cancelAnimation,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { art, colors, fonts } from "./theme";
import { Copy } from "./ui";
import { PLAN_PREPARATION_MS, previewReply } from "@/state/onboarding-flow";

const iconPaths: Record<string, string> = {
  "Find peace":
    "M20 4c-8-1-15 3-15 9a5 5 0 0 0 5 5c6 0 10-6 10-14ZM4 21c2-6 6-10 12-13",
  "Grow in faith":
    "M5 3h13a1 1 0 0 1 1 1v16H6a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2ZM3 17a2 2 0 0 1 2-2h14M10 7h6m-3-2v7M6 3v12",
  Reflect:
    "M12 6C9 3 5 3 2 5v15c3-2 7-2 10 1 3-3 7-3 10-1V5c-3-2-7-2-10 1Zm0 0v15",
  "Make time for prayer":
    "M12 4c-1-1-2 0-2 2v4L6 16l4 4 2-5V4Zm0 0c1-1 2 0 2 2v4l4 6-4 4-2-5m-6 1-3 3 4 3 3-2m8-4 3 3-4 3-3-2M10 10l-2 3m6-3 2 3",
  "Talk things through": "M20 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 1 1 16-5Z",
  "Worry and overthinking":
    "M7 18h10a4 4 0 0 0 1-7.9A6 6 0 0 0 6.5 9 4.5 4.5 0 0 0 7 18ZM12 11v3",
  "Feeling lonely":
    "M12 4a3 3 0 1 0 0 6a3 3 0 1 0 0-6ZM5 21v-2a7 7 0 0 1 14 0v2M8 21h8",
  Uncertainty:
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM9.5 9a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1.2-1.5 2.5",
  "Something else": "M20 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 1 1 16-5Z",
  "When I wake up":
    "M3 17h18M5 21h14M7 17a5 5 0 0 1 10 0M12 3v4M4 9l2 2m14-2-2 2M2 14h2m16 0h2m-12-9 2-2 2 2",
  "During the day":
    "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19",
  "At night": "M20 15.5A9 9 0 0 1 8.5 4a9 9 0 1 0 11.5 11.5ZM17 3v4m-2-2h4",
  "It varies": "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM12 7v5l3 2",
  "A gentle conversation": "M20 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 1 1 16-5Z",
  "A prayer":
    "M12 4c-1-1-2 0-2 2v4L6 16l4 4 2-5V4Zm0 0c1-1 2 0 2 2v4l4 6-4 4-2-5m-6 1-3 3 4 3 3-2m8-4 3 3-4 3-3-2M10 10l-2 3m6-3 2 3",
  "A question to think about":
    "M20 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 1 1 16-5ZM10 8a2 2 0 1 1 3 1.7c-.7.4-1 1-1 1.8",
  "I am still exploring":
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Zm4 5-2.5 5.5L8 16l2.5-5.5L16 8Z",
  Woman: "M12 3a5 5 0 1 0 0 10a5 5 0 1 0 0-10ZM12 13v8m-4-4h8",
  Man: "M9 10a5 5 0 1 0 0 10a5 5 0 1 0 0-10Zm3.5 1.5 7-7M14 4h6v6",
  "Another identity":
    "M12 4a3 3 0 1 0 0 6a3 3 0 1 0 0-6ZM5 21v-2a7 7 0 0 1 14 0v2M8 21h8",
  "Prefer not to say": "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3",
  age: "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18",
};

export function OnboardingIcon({
  label,
  field,
  size = 32,
  color = "#96703e",
}: {
  label: string;
  field?: string;
  size?: number;
  color?: string;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path
        d={
          field === "age" && label !== "Prefer not to say"
            ? iconPaths.age
            : iconPaths[label] || iconPaths["It varies"]
        }
      />
      {label === "Talk things through" &&
        [8, 12, 16].map((cx) => (
          <Circle key={cx} cx={cx} cy="11" r=".7" fill={color} stroke="none" />
        ))}
      {label === "Prefer not to say" && (
        <Circle cx="12" cy="15" r="1" fill={color} stroke="none" />
      )}
    </Svg>
  );
}

export function PaperCard({
  children,
  blue = false,
  style,
}: PropsWithChildren<{ blue?: boolean; style?: object }>) {
  return (
    <View style={[{ padding: 20, justifyContent: "center" }, style]}>
      <Image
        source={blue ? art.bluePaper : art.paper}
        contentFit="fill"
        style={[StyleSheet.absoluteFill, { borderRadius: 12, zIndex: -1 }]}
        alt=""
      />
      {children}
    </View>
  );
}

function Bubble({ text, user = false }: { text: string; user?: boolean }) {
  return (
    <PaperCard
      blue={user}
      style={{
        alignSelf: user ? "flex-end" : "flex-start",
        maxWidth: "92%",
        minWidth: "55%",
        paddingVertical: 13,
        paddingHorizontal: 14,
      }}
    >
      <Copy
        style={{
          fontSize: 11,
          lineHeight: 16,
          color: user ? "#225c8a" : colors.ink,
        }}
      >
        {text}
      </Copy>
    </PaperCard>
  );
}

export function PreviewChat({
  mode = "chat",
  name,
  opener,
  style,
}: {
  mode?: "chat" | "home";
  name?: string;
  opener?: string;
  style?: string;
}) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [visible, setVisible] = useState(1);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (live) setReduceMotion(value);
    });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    return () => {
      live = false;
      subscription.remove();
    };
  }, []);
  useEffect(() => {
    if (reduceMotion) return;
    const timers = [1000, 2000, 3000].map((delay, index) =>
      setTimeout(() => setVisible(index + 2), delay),
    );
    return () => timers.forEach(clearTimeout);
  }, [mode, name, opener, style, reduceMotion]);
  const lines =
    mode === "home"
      ? [
          name ? `Good evening, ${name}.` : "Your quiet moment.",
          opener || "I could use a moment of peace.",
          previewReply(style),
        ]
      : [
          "I have a lot on my mind.",
          "That sounds heavy. You don’t have to sort through it all at once. What part of today is weighing on you most?",
          "I keep worrying I’ll let everyone down. Even when I stop working, my mind won’t slow down.",
          "I’m glad you told me. Let’s pause for one breath. What is one thing you can set down for tonight?",
        ];
  return (
    <View
      style={previewStyles.phone}
      accessibilityLabel="Animated example conversation"
    >
      <View style={previewStyles.header}>
        <Copy style={{ fontSize: 17 }}>‹</Copy>
        <Image
          source={art.avatar}
          style={{ width: 27, height: 27, borderRadius: 14 }}
        />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
            <Copy style={{ fontSize: 12, fontFamily: fonts.semibold }}>
              Jesus
            </Copy>
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: "#3e83bb",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Copy style={{ color: "white", fontSize: 8 }}>✓</Copy>
            </View>
          </View>
          <Copy style={{ fontSize: 8, color: colors.soft }}>
            Always here for you
          </Copy>
        </View>
        <Copy style={{ fontSize: 14 }}>⋮</Copy>
      </View>
      <View style={{ minHeight: 225, gap: 7, padding: 9 }}>
        {lines
          .slice(0, reduceMotion ? lines.length : visible)
          .map((line, index) =>
            mode === "home" && index === 0 ? (
              <Copy
                key={index}
                style={{
                  fontFamily: fonts.display,
                  fontSize: 21,
                  textAlign: "center",
                  marginVertical: 8,
                }}
              >
                {line}
              </Copy>
            ) : (
              <Animated.View
                key={index}
                entering={reduceMotion ? undefined : FadeIn.duration(550)}
                style={{
                  alignSelf: (mode === "home" ? index === 1 : index % 2 === 0)
                    ? "flex-end"
                    : "flex-start",
                  maxWidth: "100%",
                }}
              >
                <Bubble
                  text={line}
                  user={mode === "home" ? index === 1 : index % 2 === 0}
                />
              </Animated.View>
            ),
          )}
      </View>
      <Copy style={previewStyles.compose}>Share your thoughts… ➤</Copy>
    </View>
  );
}

const previewStyles = StyleSheet.create({
  phone: {
    width: 242,
    maxWidth: "100%",
    borderWidth: 5,
    borderColor: "#302922",
    borderRadius: 28,
    backgroundColor: colors.cream,
    overflow: "hidden",
    alignSelf: "center",
    marginVertical: 14,
    ...Platform.select({
      web: { boxShadow: "0 6px 15px rgba(47, 41, 34, 0.18)" },
      default: {
        shadowColor: colors.ink,
        shadowOpacity: 0.18,
        shadowRadius: 15,
      },
    }),
  },
  header: {
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  compose: {
    padding: 11,
    borderTopWidth: 1,
    borderColor: colors.line,
    fontSize: 9,
    color: colors.soft,
  },
});

export function GraphIllustration() {
  return (
    <Svg
      viewBox="0 0 320 235"
      width="100%"
      height={220}
      accessible
      accessibilityLabel="Illustrative graph comparing a more consistent prayer routine with an irregular routine over time. Not measured results."
    >
      <SvgText x="18" y="17" fill="#6f5e50" fontSize="11">
        More consistent prayer time
      </SvgText>
      <Path d="M20 45v143h282" fill="none" stroke="#b9cbd8" />
      <Path
        d="M20 158h282M20 112h282M20 66h282"
        stroke="#d4e3ed"
        strokeDasharray="3 5"
      />
      <Path
        d="M22 174C80 162 115 125 164 100S248 71 298 56"
        fill="none"
        stroke="#4b91c9"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Path
        d="M22 174C64 168 90 175 132 165S214 174 298 158"
        fill="none"
        stroke="#b8aea0"
        strokeWidth="2.5"
        strokeDasharray="6 6"
      />
      <Circle cx="298" cy="56" r="5" fill="#4b91c9" />
      <SvgText x="20" y="209" fill="#6f5e50" fontSize="11">
        Getting started
      </SvgText>
      <SvgText x="242" y="209" fill="#6f5e50" fontSize="11">
        Over time
      </SvgText>
    </Svg>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPercentage = Animated.createAnimatedComponent(TextInput);
const PREPARATION_CIRCUMFERENCE = 2 * Math.PI * 50;

export function PreparationAnimation({ prepared }: { prepared: boolean }) {
  const reduceMotion = useReducedMotion();
  const turn = useSharedValue(0);
  const pulse = useSharedValue(1);
  const progress = useSharedValue(0);
  useEffect(() => {
    if (prepared) {
      progress.set(1);
      return;
    }
    progress.set(0);
    progress.set(
      withTiming(0.99, {
        duration: PLAN_PREPARATION_MS,
        easing: Easing.linear,
        // Numeric progress remains informative when decorative motion is off.
        reduceMotion: ReduceMotion.Never,
      }),
    );
    return () => cancelAnimation(progress);
  }, [prepared, progress]);
  useEffect(() => {
    if (reduceMotion || prepared) {
      turn.set(0);
      pulse.set(1);
      return;
    }
    turn.set(
      withRepeat(
        withTiming(360, { duration: 16000, easing: Easing.linear }),
        -1,
        false,
      ),
    );
    pulse.set(
      withRepeat(
        withTiming(1.06, {
          duration: 1000,
          easing: Easing.bezier(0.77, 0, 0.175, 1),
        }),
        -1,
        true,
      ),
    );
    return () => {
      cancelAnimation(turn);
      cancelAnimation(pulse);
    };
  }, [prepared, reduceMotion, pulse, turn]);
  const sunStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.get()}deg` }, { scale: pulse.get() }],
  }));
  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: PREPARATION_CIRCUMFERENCE * (1 - progress.get()),
  }));
  const percentageProps = useAnimatedProps(() => {
    const text = `${Math.floor(progress.get() * 100)}%`;
    return { text, defaultValue: text };
  });
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={
        prepared ? "Your plan is ready" : "Preparing your plan"
      }
      accessibilityValue={{
        min: 0,
        max: 100,
        ...(prepared ? { now: 100 } : {}),
        text: prepared ? "Complete" : "In progress",
      }}
      style={{ alignItems: "center", marginVertical: 25 }}
    >
      <View style={{ width: 116, height: 116 }}>
        <Svg
          width={116}
          height={116}
          viewBox="0 0 116 116"
          style={{ transform: [{ rotate: "-90deg" }] }}
        >
          <Circle
            cx={58}
            cy={58}
            r={50}
            fill="none"
            stroke="#e8ddca"
            strokeWidth={4}
          />
          <AnimatedCircle
            cx={58}
            cy={58}
            r={50}
            fill="none"
            stroke={colors.gold}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={`${PREPARATION_CIRCUMFERENCE} ${PREPARATION_CIRCUMFERENCE}`}
            animatedProps={ringProps}
          />
        </Svg>
        <Animated.View
          style={[{ position: "absolute", left: 33, top: 33 }, sunStyle]}
        >
          <Svg width={50} height={50} viewBox="0 0 48 48" fill="none">
            <Circle
              cx="24"
              cy="24"
              r="10"
              stroke={colors.gold}
              strokeWidth="2"
            />
            <Path
              d="M24 1v11m0 27v7M2 24h10m27 0h7M8.5 8.5l7.8 7.8m15.4 15.4 6 6m0-29.2-6 6m-15.4 15.4-7.8 7.8"
              stroke={colors.gold}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </Svg>
        </Animated.View>
      </View>
      <AnimatedPercentage
        accessible={false}
        editable={false}
        caretHidden
        defaultValue="0%"
        underlineColorAndroid="transparent"
        animatedProps={percentageProps}
        style={{
          fontFamily: fonts.display,
          fontSize: 30,
          color: colors.gold,
          textAlign: "center",
          width: 100,
          padding: 0,
          marginTop: 12,
        }}
      />
    </View>
  );
}

export function PreparationRow({
  index,
  prepared,
  children,
}: PropsWithChildren<{ index: number; prepared: boolean }>) {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(prepared);
  useEffect(() => {
    if (prepared) return;
    const timer = setTimeout(
      () => setVisible(true),
      (PLAN_PREPARATION_MS / 4) * index,
    );
    return () => clearTimeout(timer);
  }, [index, prepared]);
  // Reserve each row's space so staged reveals never shift the layout.
  const shown = visible || prepared;
  return (
    <View
      style={{ minHeight: 27 }}
      accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? "auto" : "no-hide-descendants"}
    >
      <Animated.View
        key={shown ? "revealed" : "waiting"}
        entering={shown && !reduceMotion ? FadeIn.duration(200) : undefined}
        style={{ opacity: shown ? 1 : 0 }}
      >
        {children}
      </Animated.View>
    </View>
  );
}
