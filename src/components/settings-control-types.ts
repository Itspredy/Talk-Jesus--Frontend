export type PreferencePickerProps<T extends string | number> = {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  testID: string;
};
export type PreferenceToggleProps = {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  testID: string;
};
