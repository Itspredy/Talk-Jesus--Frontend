import { File, Paths } from "expo-file-system";

export const startingPathFile = new File(Paths.cache, "my-reflection-starting-path.json");
export function clearStartingPathExport() {
  if (startingPathFile.exists) startingPathFile.delete();
}
