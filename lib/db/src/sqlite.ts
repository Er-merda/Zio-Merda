import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema-sqlite";
import path from "path";

const dbPath = process.env.SQLITE_PATH || path.join(process.cwd(), "modello730.db");

const client = createClient({ url: `file:${dbPath}` });
export const db = drizzle(client, { schema });

export * from "./schema-sqlite";
