import { Host, Switch } from "@expo/ui";
import { Picker, Text } from "@expo/ui/swift-ui";
import {
  accessibilityLabel,
  labelsHidden,
  pickerStyle,
  tag,
} from "@expo/ui/swift-ui/modifiers";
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
    <Host
      matchContents
      colorScheme="light"
      seedColor={colors.blueDark}
      style={{ width: 95 }}
    >
      <Picker
        selection={value}
        onSelectionChange={onChange}
        testID={testID}
        modifiers={[
          pickerStyle("menu"),
          labelsHidden(),
          accessibilityLabel(label),
        ]}
      >
        {options.map((option) => (
          <Text key={String(option.value)} modifiers={[tag(option.value)]}>
            {option.label}
          </Text>
        ))}
      </Picker>
    </Host>
  );
}
export function PreferenceToggle({
  label,
  value,
  onChange,
  testID,
}: PreferenceToggleProps) {
  return (
    <Host matchContents colorScheme="light" seedColor={colors.blueDark}>
      <Switch
        value={value}
        onValueChange={onChange}
        testID={testID}
        modifiers={[accessibilityLabel(label)]}
      />
    </Host>
  );
}
