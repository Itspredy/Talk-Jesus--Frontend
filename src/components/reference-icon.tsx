import Svg, { Path } from "react-native-svg";

// Vector paths inspected from the running approved HTML MVP's Home buttons.
export function ReferenceIcon({
  name,
  size = 24,
  color = "#fff",
}: {
  name: "sparkles" | "message-circle-heart";
  size?: number;
  color?: string;
}) {
  const paths =
    name === "sparkles"
      ? [
          "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
          "M20 3v4",
          "M22 5h-4",
          "M4 17v2",
          "M5 18H3",
        ]
      : [
          "M7.9 20A9 9 0 1 0 4 16.1L2 22Z",
          "M15.8 9.2a2.5 2.5 0 0 0-3.5 0l-.3.4-.35-.3a2.42 2.42 0 1 0-3.2 3.6l3.6 3.5 3.6-3.5c1.2-1.2 1.1-2.7.2-3.7",
        ];
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={true}
    >
      {paths.map((path) => (
        <Path key={path} d={path} />
      ))}
    </Svg>
  );
}
