import "server-only";
import fs from "node:fs";
import path from "node:path";
import { seedDb } from "./seed";
import type { Db } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let cache: Db | null = null;

function persist(db: Db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

function load(): Db {
  if (cache) return cache;
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    cache = JSON.parse(raw) as Db;
  } catch {
    cache = seedDb();
    persist(cache);
  }
  return cache;
}

export function readDb<T>(reader: (db: Db) => T): T {
  return reader(load());
}

/**
 * Mutates the in-memory database and writes it to disk.
 * The demo store is single-process; this is intentionally simple.
 */
export function mutateDb<T>(mutator: (db: Db) => T): T {
  const db = load();
  const result = mutator(db);
  persist(db);
  return result;
}

export function resetDb() {
  cache = seedDb();
  persist(cache);
}

export function newId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
