import { Host } from "@expo/ui";
import { DatePicker } from "@expo/ui/swift-ui";

export function OnboardingTimePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [hour, minute] = value.split(":").map(Number);
  const selection = new Date();
  selection.setHours(
    Number.isFinite(hour) ? hour : 20,
    Number.isFinite(minute) ? minute : 30,
    0,
    0,
  );
  return (
    <Host style={{ minHeight: 62, width: 225, alignSelf: "center" }}>
      <DatePicker
        title="Your prayer time"
        selection={selection}
        displayedComponents={["hourAndMinute"]}
        onDateChange={(date) =>
          onChange(
            `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`,
          )
        }
      />
    </Host>
  );
}
