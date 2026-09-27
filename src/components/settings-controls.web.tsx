import { Pressable, View } from "react-native";
import { colors } from "./theme";
import type {
  PreferencePickerProps,
  PreferenceToggleProps,
} from "./settings-control-types";

export function PreferencePicker<T extends string | number>({
  label,
  value,
  options,
  onChange,
  testID,
}: PreferencePickerProps<T>) {
  return (
    <select
      aria-label={label}
      data-testid={testID}
      value={String(value)}
      onChange={(event) => {
        const selected = options.find(
          (option) => String(option.value) === event.target.value,
        );
        if (selected) onChange(selected.value);
      }}
      style={{
        width: 95,
        flexShrink: 0,
        border: 0,
        borderRadius: 8,
      }}
    >
      {options.map((option) => (
        <option key={String(option.value)} value={String(option.value)}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
export function PreferenceToggle({
  label,
  value,
  onChange,
  testID,
}: PreferenceToggleProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      aria-checked={value}
      testID={testID}
      onPress={() => onChange(!value)}
      style={{
        width: 44,
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: 44,
          height: 26,
          borderRadius: 14,
          padding: 3,
          backgroundColor: value ? colors.blueDark : "#d2cbc3",
        }}
      >
        <View
          style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: "#fff",
            transform: [{ translateX: value ? 18 : 0 }],
          }}
        />
      </View>
    </Pressable>
  );
}
