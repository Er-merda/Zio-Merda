import { defineConfig } from "drizzle-kit";
import path from "path";

const dbPath = process.env.SQLITE_PATH || path.join(process.cwd(), "modello730.db");

export default defineConfig({
  schema: path.join(__dirname, "./src/schema-sqlite/index.ts"),
  dialect: "sqlite",
  dbCredentials: {
    url: dbPath,
  },
  out: path.join(__dirname, "./migrations-sqlite"),
});
