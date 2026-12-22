import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import * as schema from "./schema";

export const DATA_DIR = resolve(process.env.DATA_DIR ?? "./data");
mkdirSync(`${DATA_DIR}/images`, { recursive: true });

const sqlite = new Database(`${DATA_DIR}/scribe.db`, { create: true });
sqlite.run("PRAGMA journal_mode = WAL");
sqlite.run("PRAGMA foreign_keys = ON");

export const db = drizzle(sqlite, { schema });
migrate(db, { migrationsFolder: resolve("./drizzle") });

// first admin, only when there are no users
if ((await db.select().from(schema.users).limit(1)).length === 0) {
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) throw new Error("Set ADMIN_USERNAME and ADMIN_PASSWORD");
  await db.insert(schema.users).values({
    username: ADMIN_USERNAME,
    passwordHash: await Bun.password.hash(ADMIN_PASSWORD),
    role: "admin",
  });
}