import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Modal, Pressable, View } from "react-native";
import { Copy } from "@/components/ui";
import { colors, fonts } from "@/components/theme";
import { OnboardingIcon, PaperCard } from "@/components/onboarding-ui";

const muted = colors.soft;

export function Heading({
  tag,
  title,
  copy,
  centered = false,
  titleSize = 40,
  copyMaxWidth,
}: {
  tag: string;
  title: string;
  copy?: string;
  centered?: boolean;
  titleSize?: number;
  copyMaxWidth?: number;
}) {
  return (
    <View style={{ marginBottom: 18 }}>
      <Copy
        style={{
          fontSize: 10,
          letterSpacing: 2,
          color: "#976329",
          fontFamily: fonts.bold,
          textTransform: "uppercase",
          textAlign: centered ? "center" : "left",
        }}
      >
        {tag}
      </Copy>
      <Copy
        accessibilityRole="header"
        style={{
          fontFamily: fonts.display,
          fontSize: titleSize,
          lineHeight: titleSize === 40 ? 43 : Math.round(titleSize * 1.04),
          marginTop: 12,
          marginBottom: 10,
          textAlign: centered ? "center" : "left",
        }}
      >
        {title}
      </Copy>
      {!!copy && (
        <Copy
          style={{
            fontSize: 13,
            lineHeight: 21,
            color: muted,
            textAlign: centered ? "center" : "left",
            maxWidth: copyMaxWidth,
            alignSelf: copyMaxWidth ? "center" : undefined,
          }}
        >
          {copy}
        </Copy>
      )}
    </View>
  );
}
export function Primary({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        minHeight: 53,
        borderRadius: 28,
        overflow: "hidden",
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <LinearGradient
        colors={["#4d8ec8", "#87bbe1"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 14,
        }}
      >
        <Copy
          style={{
            color: "white",
            fontFamily: fonts.semibold,
            fontSize: label === "Begin" ? 21 : 14,
          }}
        >
          {label}
        </Copy>
      </LinearGradient>
    </Pressable>
  );
}
export function TextAction({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ alignSelf: "center", padding: 7, marginTop: 6 }}
    >
      <Copy style={{ color: muted, fontSize: 12, textAlign: "center" }}>
        {label}
      </Copy>
    </Pressable>
  );
}
export function Choice({
  label,
  display,
  selected,
  onPress,
  field,
}: {
  label: string;
  display?: string;
  selected: boolean;
  onPress: () => void;
  field: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{ marginBottom: 9 }}
    >
      <PaperCard
        blue={selected}
        style={{
          minHeight: 70,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 18,
          gap: 12,
        }}
      >
        <OnboardingIcon
          label={label}
          field={field}
          color={selected ? "#225c8a" : "#96703e"}
        />
        <Copy
          style={{
            flex: 1,
            fontSize: 14,
            lineHeight: 19,
            color: selected ? "#225c8a" : colors.ink,
          }}
        >
          {display || label}
        </Copy>
        {selected && (
          <View
            style={{
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: colors.blueDark,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Copy style={{ color: "white", fontSize: 12 }}>✓</Copy>
          </View>
        )}
      </PaperCard>
    </Pressable>
  );
}
export function Story({
  image,
  name,
  quote,
  body,
}: {
  image: number;
  name: string;
  quote: string;
  body: string;
}) {
  return (
    <PaperCard style={{ padding: 24, marginVertical: 8 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 11,
          marginBottom: 14,
        }}
      >
        <Image
          source={image}
          style={{
            width: 43,
            height: 43,
            borderRadius: 22,
            borderWidth: 2,
            borderColor: "#fff9ec",
          }}
        />
        <Copy style={{ fontSize: 13, fontFamily: fonts.semibold }}>{name}</Copy>
      </View>
      <Copy style={{ fontFamily: fonts.display, fontSize: 23, lineHeight: 28 }}>
        {quote}
      </Copy>
      <Copy
        style={{ fontSize: 12, lineHeight: 20, color: muted, marginTop: 11 }}
      >
        {body}
      </Copy>
    </PaperCard>
  );
}
export function InfoModal({
  title,
  body,
  confirm,
  onClose,
  onConfirm,
}: {
  title: string;
  body: string;
  confirm?: string;
  onClose: () => void;
  onConfirm?: () => void;
}) {
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: "#2e211980",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <View
          style={{
            backgroundColor: colors.cream,
            borderRadius: 23,
            padding: 26,
          }}
        >
          <Copy
            style={{ fontFamily: fonts.display, fontSize: 31, lineHeight: 35 }}
          >
            {title}
          </Copy>
          <Copy
            style={{
              fontSize: 13,
              lineHeight: 22,
              color: muted,
              marginVertical: 15,
            }}
          >
            {body}
          </Copy>
          {confirm && onConfirm && (
            <Primary label={confirm} onPress={onConfirm} />
          )}
          <TextAction label={confirm ? "Cancel" : "Got it"} onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}
