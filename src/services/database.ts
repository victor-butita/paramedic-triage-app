import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'triage.db';

let database: SQLite.SQLiteDatabase | null = null;

const CREATE_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS triage_records (
    id TEXT PRIMARY KEY NOT NULL,
    patient_name TEXT NOT NULL,
    condition_description TEXT NOT NULL,
    priority_level INTEGER NOT NULL,
    status TEXT NOT NULL,
    sync_status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL,
    synced_at TEXT
  );
`;

export async function initDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (database) {
    return database;
  }

  database = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await database.execAsync(CREATE_TABLE_SQL);
  return database;
}

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  return database ?? initDatabase();
}