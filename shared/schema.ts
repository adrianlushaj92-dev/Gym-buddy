import { pgTable, text, serial, integer, boolean, timestamp, real, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Transactions table for all income and expense entries
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  description: text("description").notNull(),
  amount: real("amount").notNull(), // Positive for income, negative for expenses
  category: text("category").notNull(),
  date: date("date").notNull(),
  type: text("type").notNull(), // 'income' or 'expense'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Categories table for predefined categories
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'income' or 'expense'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User profile table for storing personal information
export const userProfile = pgTable("user_profile", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  businessName: text("business_name"),
  abn: text("abn"), // Australian Business Number
  tfn: text("tfn"), // Tax File Number
  financialYear: text("financial_year").default("2024-25").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Settings table for user preferences
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  currency: text("currency").default("AUD").notNull(),
  dateFormat: text("date_format").default("DD/MM/YYYY").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
  createdAt: true,
});

export const insertUserProfileSchema = createInsertSchema(userProfile).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type UserProfile = typeof userProfile.$inferSelect;
export type Settings = typeof settings.$inferSelect;

// Transaction summary interface for reports
export interface TransactionSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  transactionCount: number;
}

// Category summary interface for reports
export interface CategorySummary {
  category: string;
  total: number;
  count: number;
  type: 'income' | 'expense';
}
