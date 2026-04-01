import { sqliteTable, integer, text, real } from "drizzle-orm/sqlite-core";

export const dependentsTable = sqliteTable("dependents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id"),
  nome: text("nome").notNull(),
  cognome: text("cognome").notNull(),
  codiceFiscale: text("codice_fiscale").notNull(),
  eta: integer("eta").notNull(),
  mesiCarico: integer("mesi_carico").notNull().default(12),
  percentualeCarico: real("percentuale_carico").notNull().default(100),
  relationship: text("relationship").notNull().default("figlio"),
  createdAt: text("created_at").notNull().default(new Date().toISOString()),
});

export type Dependent = typeof dependentsTable.$inferSelect;
