import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userProfilesTable = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  nome: text("nome"),
  cognome: text("cognome"),
  codiceFiscale: text("codice_fiscale"),
  annoFiscale: integer("anno_fiscale").notNull().default(2025),
  redditoLavoro: real("reddito_lavoro"),
  redditoAffitti: real("reddito_affitti"),
  redditoAltro: real("reddito_altro"),
  email: text("email"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserProfileSchema = createInsertSchema(userProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfilesTable.$inferSelect;
