import { sqliteTable, integer, text, real } from "drizzle-orm/sqlite-core";

export const documentsTable = sqliteTable("documents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileData: text("file_data").notNull(),
  category: text("category").notNull(),
  ocrText: text("ocr_text"),
  ocrConfidence: real("ocr_confidence"),
  status: text("status").notNull().default("pending"),
  createdAt: text("created_at").notNull().default(new Date().toISOString()),
  updatedAt: text("updated_at").notNull().default(new Date().toISOString()),
});

export type Document = typeof documentsTable.$inferSelect;
