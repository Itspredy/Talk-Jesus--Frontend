import * as SQLite from "expo-sqlite";
let database: Promise<SQLite.SQLiteDatabase> | undefined;
async function db() {
  database ??= SQLite.openDatabaseAsync("talk-to-jesus.db").then(
    async (value) => {
      try {
        await value.execAsync(
          "PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY CHECK (id = 1), value TEXT NOT NULL);",
        );
      } catch (error) {
        await value.closeAsync().catch(() => undefined);
        throw error;
      }
      return value;
    },
  ).catch(error => { database = undefined; throw error; });
  return database;
}
export async function readState(): Promise<string | null> {
  return (
    (
      await (
        await db()
      ).getFirstAsync<{ value: string }>(
        "SELECT value FROM app_state WHERE id = 1",
      )
    )?.value ?? null
  );
}
export async function writeState(value: string): Promise<void> {
  await (
    await db()
  ).runAsync(
    "INSERT INTO app_state (id, value) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET value = excluded.value",
    value,
  );
}

export async function deleteState(): Promise<void> {
  const connection = await db();
  await connection.closeAsync();
  database = undefined;
  await SQLite.deleteDatabaseAsync("talk-to-jesus.db");
}
