import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const expensesTable = pgTable("expenses", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id"),
  category: text("category").notNull(),
  subcategory: text("subcategory"),
  description: text("description").notNull(),
  amount: real("amount").notNull(),
  expenseDate: text("expense_date"),
  codiceFiscale: text("codice_fiscale"),
  ocrAmount: real("ocr_amount"),
  ocrDescription: text("ocr_description"),
  validationStatus: text("validation_status").notNull().default("pending"),
  validationMessage: text("validation_message"),
  fiscalType: text("fiscal_type"),
  deductibleAmount: real("deductible_amount"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertExpenseSchema = createInsertSchema(expensesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Expense = typeof expensesTable.$inferSelect;
