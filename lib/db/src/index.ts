import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzleSqlite } from "drizzle-orm/libsql";
import pg from "pg";
import { createClient } from "@libsql/client";
import * as pgSchema from "./schema";
import * as sqliteSchema from "./schema-sqlite";
import path from "path";

const { Pool } = pg;

let _db: any;

if (process.env.DATABASE_URL) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  _db = drizzlePg(pool, { schema: pgSchema });
} else {
  const dbPath = process.env.SQLITE_PATH || path.join(process.cwd(), "modello730.db");
  const client = createClient({ url: `file:${dbPath}` });
  _db = drizzleSqlite(client, { schema: sqliteSchema });
}

export const db: any = _db;

export * from "./schema";
export * from "./schema-sqlite";
