import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { env } from "../env";

declare global {
  // eslint-disable-next-line no-var
  var __obatcatatDb: InstanceType<typeof Database> | undefined;
}

function createConnection(): InstanceType<typeof Database> {
  const resolvedPath = path.resolve(process.cwd(), env.dbPath);
  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

  const db = new Database(resolvedPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  // process.cwd() stays stable across `next dev`/`next build`/`next start`;
  // __dirname is not, because API route modules get bundled into a
  // different file layout and schema.sql would not be found next to them.
  const schemaPath = path.join(process.cwd(), "src", "lib", "db", "schema.sql");
  db.exec(fs.readFileSync(schemaPath, "utf-8"));

  return db;
}

export function getDb(): InstanceType<typeof Database> {
  // Cached on globalThis so Next.js dev hot-reload doesn't open a second
  // handle on the same SQLite file, which leads to SQLITE_BUSY errors.
  if (!global.__obatcatatDb) {
    global.__obatcatatDb = createConnection();
  }
  return global.__obatcatatDb;
}
