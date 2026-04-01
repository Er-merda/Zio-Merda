import { sqliteTable, integer, text, real } from "drizzle-orm/sqlite-core";

export const expensesTable = sqliteTable("expenses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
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
  beneficiaryType: text("beneficiary_type").default("personale"),
  childCodiceFiscale: text("child_codice_fiscale"),
  splitPercentage: real("split_percentage").default(100),
  createdAt: text("created_at").notNull().default(new Date().toISOString()),
  updatedAt: text("updated_at").notNull().default(new Date().toISOString()),
});

export type Expense = typeof expensesTable.$inferSelect;
