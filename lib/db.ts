import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS ratings (
  username TEXT NOT NULL, mode TEXT NOT NULL, rating INTEGER NOT NULL,
  wins INTEGER NOT NULL, losses INTEGER NOT NULL, draws INTEGER NOT NULL,
  PRIMARY KEY (username, mode)
);
-- One row per member per game, seen from that member's side.
CREATE TABLE IF NOT EXISTS games (
  username TEXT NOT NULL, id TEXT NOT NULL, mode TEXT NOT NULL, rated INTEGER NOT NULL,
  end_time INTEGER NOT NULL, color TEXT NOT NULL, opponent TEXT NOT NULL COLLATE NOCASE,
  rating INTEGER NOT NULL, result TEXT NOT NULL, opening TEXT, url TEXT NOT NULL,
  PRIMARY KEY (username, id)
);
CREATE INDEX IF NOT EXISTS games_by_time ON games (end_time);
CREATE INDEX IF NOT EXISTS games_by_player ON games (username, mode, end_time);
CREATE TABLE IF NOT EXISTS months (username TEXT NOT NULL, month TEXT NOT NULL, PRIMARY KEY (username, month));
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS tournaments (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, date TEXT NOT NULL, time_control TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS pairings (
  id INTEGER PRIMARY KEY,
  tournament_id INTEGER NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  round INTEGER NOT NULL, white TEXT NOT NULL, black TEXT NOT NULL,
  result TEXT CHECK (result IN ('1-0', '0-1', 'draw'))
);
`;

const store = globalThis as unknown as { chessDb?: DatabaseSync };

export function db(): DatabaseSync {
  if (!store.chessDb) {
    const path = resolve(/*turbopackIgnore: true*/ process.env.DATABASE_PATH || "data/chess.db");
    mkdirSync(dirname(path), { recursive: true });
    store.chessDb = new DatabaseSync(path);
    store.chessDb.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
    store.chessDb.exec(SCHEMA);
  }
  return store.chessDb;
}

export function all<T>(sql: string, ...params: (string | number | null)[]): T[] {
  return db().prepare(sql).all(...params).map((row) => ({ ...row }) as T);
}

export function run(sql: string, ...params: (string | number | null)[]) {
  return db().prepare(sql).run(...params);
}

export function transaction<T>(work: () => T): T {
  db().exec("BEGIN IMMEDIATE");
  try {
    const value = work();
    db().exec("COMMIT");
    return value;
  } catch (error) {
    db().exec("ROLLBACK");
    throw error;
  }
}
