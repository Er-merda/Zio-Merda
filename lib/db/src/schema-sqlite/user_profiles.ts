import { sqliteTable, integer, text, real } from "drizzle-orm/sqlite-core";

export const userProfilesTable = sqliteTable("user_profiles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nome: text("nome"),
  cognome: text("cognome"),
  codiceFiscale: text("codice_fiscale"),
  annoFiscale: integer("anno_fiscale").notNull().default(2025),
  redditoLavoro: real("reddito_lavoro"),
  redditoAffitti: real("reddito_affitti"),
  redditoAltro: real("reddito_altro"),
  email: text("email"),
  createdAt: text("created_at").notNull().default(new Date().toISOString()),
  updatedAt: text("updated_at").notNull().default(new Date().toISOString()),
});

export type UserProfile = typeof userProfilesTable.$inferSelect;
