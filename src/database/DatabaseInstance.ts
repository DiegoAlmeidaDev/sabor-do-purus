import * as SQLite from 'expo-sqlite';

// Instância única do banco de dados SQLite
let db: SQLite.SQLiteDatabase | null = null;

export function getDatabase(): SQLite.SQLiteDatabase {
  if (!db) {
    db = SQLite.openDatabaseSync('sabordopurus.db');
  }
  return db;
}
