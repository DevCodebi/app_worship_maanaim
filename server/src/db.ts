import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { JSONFilePreset } from "lowdb/node";
import type { DbSchema } from "./types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "..", "data");
mkdirSync(dataDir, { recursive: true });
const file = join(dataDir, "db.json");

const defaultData: DbSchema = { users: [], submissions: [] };

let dbPromise: ReturnType<typeof JSONFilePreset<DbSchema>> | null = null;

export async function getDb() {
  if (!dbPromise) {
    dbPromise = JSONFilePreset<DbSchema>(file, defaultData);
  }
  const db = await dbPromise;
  if (!db.data.users) db.data.users = [];
  if (!db.data.submissions) db.data.submissions = [];
  return db;
}
