import { TextInput } from "react-native";
import { colors, fonts } from "./theme";

export function OnboardingTimePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <TextInput
      accessibilityLabel="Your prayer time"
      value={value}
      onChangeText={onChange}
      maxLength={5}
      keyboardType="numbers-and-punctuation"
      placeholder="20:30"
      style={{
        width: 170,
        alignSelf: "center",
        padding: 12,
        borderWidth: 1,
        borderRadius: 12,
        borderColor: "#d8c9b3",
        backgroundColor: "#fffdf9",
        textAlign: "center",
        fontFamily: fonts.semibold,
        fontSize: 23,
        color: colors.ink,
      }}
    />
  );
}
