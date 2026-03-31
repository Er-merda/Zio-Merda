import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dependentsTable = pgTable("dependents", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id"),
  nome: text("nome").notNull(),
  cognome: text("cognome").notNull(),
  codiceFiscale: text("codice_fiscale").notNull(),
  eta: integer("eta").notNull(),
  mesiCarico: integer("mesi_carico").notNull().default(12),
  percentualeCarico: real("percentuale_carico").notNull().default(100),
  relationship: text("relationship").notNull().default("figlio"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDependentSchema = createInsertSchema(dependentsTable).omit({ id: true, createdAt: true });
export type InsertDependent = z.infer<typeof insertDependentSchema>;
export type Dependent = typeof dependentsTable.$inferSelect;
