import { 
  transactions,
  categories,
  userProfile,
  settings,
  type Transaction,
  type Category,
  type UserProfile,
  type Settings,
  type InsertTransaction,
  type InsertCategory,
  type InsertUserProfile,
  type InsertSettings,
  type TransactionSummary,
  type CategorySummary
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // Transactions
  getTransactions(year?: string): Promise<Transaction[]>;
  getTransaction(id: number): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: number, updates: Partial<InsertTransaction>): Promise<Transaction | undefined>;
  deleteTransaction(id: number): Promise<boolean>;
  
  // Categories
  getCategories(): Promise<Category[]>;
  getCategoriesByType(type: 'income' | 'expense'): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  deleteCategory(id: number): Promise<boolean>;
  
  // Reports
  getTransactionSummary(year?: string): Promise<TransactionSummary>;
  getCategorySummary(year?: string): Promise<CategorySummary[]>;
  
  // User profile
  getUserProfile(): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(updates: Partial<InsertUserProfile>): Promise<UserProfile | undefined>;
  
  // Settings
  getSettings(): Promise<Settings | undefined>;
  createSettings(settings: InsertSettings): Promise<Settings>;
  updateSettings(updates: Partial<InsertSettings>): Promise<Settings | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getTransactions(year?: string): Promise<Transaction[]> {
    if (year) {
      const startDate = `${year}-07-01`; // Australian financial year starts July 1
      const endDate = `${parseInt(year) + 1}-06-30`; // Ends June 30 next year
      return await db.select().from(transactions)
        .where(
          and(
            gte(transactions.date, startDate),
            lte(transactions.date, endDate)
          )
        )
        .orderBy(desc(transactions.date));
    }
    
    return await db.select().from(transactions).orderBy(desc(transactions.date));
  }

  async getTransaction(id: number): Promise<Transaction | undefined> {
    const result = await db.select().from(transactions).where(eq(transactions.id, id));
    return result[0];
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const result = await db.insert(transactions).values(transaction).returning();
    return result[0];
  }

  async updateTransaction(id: number, updates: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const result = await db
      .update(transactions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(transactions.id, id))
      .returning();
    return result[0];
  }

  async deleteTransaction(id: number): Promise<boolean> {
    const result = await db.delete(transactions).where(eq(transactions.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async getCategoriesByType(type: 'income' | 'expense'): Promise<Category[]> {
    return await db.select().from(categories)
      .where(eq(categories.type, type))
      .orderBy(categories.name);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const result = await db.insert(categories).values(category).returning();
    return result[0];
  }

  async deleteCategory(id: number): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getTransactionSummary(year?: string): Promise<TransactionSummary> {
    if (year) {
      const startDate = `${year}-07-01`;
      const endDate = `${parseInt(year) + 1}-06-30`;
      const result = await db.select({
        totalIncome: sql<number>`COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0)`,
        totalExpenses: sql<number>`COALESCE(SUM(CASE WHEN type = 'expense' THEN ABS(amount) ELSE 0 END), 0)`,
        transactionCount: sql<number>`COUNT(*)::int`
      }).from(transactions)
      .where(
        and(
          gte(transactions.date, startDate),
          lte(transactions.date, endDate)
        )
      );
      
      const summary = result[0];
      return {
        totalIncome: summary?.totalIncome || 0,
        totalExpenses: summary?.totalExpenses || 0,
        netProfit: (summary?.totalIncome || 0) - (summary?.totalExpenses || 0),
        transactionCount: summary?.transactionCount || 0
      };
    }

    const result = await db.select({
      totalIncome: sql<number>`COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0)`,
      totalExpenses: sql<number>`COALESCE(SUM(CASE WHEN type = 'expense' THEN ABS(amount) ELSE 0 END), 0)`,
      transactionCount: sql<number>`COUNT(*)::int`
    }).from(transactions);
    
    const summary = result[0];
    return {
      totalIncome: summary?.totalIncome || 0,
      totalExpenses: summary?.totalExpenses || 0,
      netProfit: (summary?.totalIncome || 0) - (summary?.totalExpenses || 0),
      transactionCount: summary?.transactionCount || 0
    };
  }

  async getCategorySummary(year?: string): Promise<CategorySummary[]> {
    if (year) {
      const startDate = `${year}-07-01`;
      const endDate = `${parseInt(year) + 1}-06-30`;
      const result = await db.select({
        category: transactions.category,
        type: transactions.type,
        total: sql<number>`COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE ABS(amount) END), 0)`,
        count: sql<number>`COUNT(*)::int`
      })
      .from(transactions)
      .where(
        and(
          gte(transactions.date, startDate),
          lte(transactions.date, endDate)
        )
      )
      .groupBy(transactions.category, transactions.type)
      .orderBy(sql`total DESC`);
      
      return result.map(row => ({
        category: row.category,
        total: row.total || 0,
        count: row.count || 0,
        type: row.type as 'income' | 'expense'
      }));
    }

    const result = await db.select({
      category: transactions.category,
      type: transactions.type,
      total: sql<number>`COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE ABS(amount) END), 0)`,
      count: sql<number>`COUNT(*)::int`
    })
    .from(transactions)
    .groupBy(transactions.category, transactions.type)
    .orderBy(sql`total DESC`);
    
    return result.map(row => ({
      category: row.category,
      total: row.total || 0,
      count: row.count || 0,
      type: row.type as 'income' | 'expense'
    }));
  }

  async getUserProfile(): Promise<UserProfile | undefined> {
    const result = await db.select().from(userProfile).limit(1);
    return result[0];
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const result = await db.insert(userProfile).values(profile).returning();
    return result[0];
  }

  async updateUserProfile(updates: Partial<InsertUserProfile>): Promise<UserProfile | undefined> {
    const result = await db
      .update(userProfile)
      .set({ ...updates, updatedAt: new Date() })
      .returning();
    return result[0];
  }

  async getSettings(): Promise<Settings | undefined> {
    const result = await db.select().from(settings).limit(1);
    return result[0];
  }

  async createSettings(settingsData: InsertSettings): Promise<Settings> {
    const result = await db.insert(settings).values(settingsData).returning();
    return result[0];
  }

  async updateSettings(updates: Partial<InsertSettings>): Promise<Settings | undefined> {
    const result = await db
      .update(settings)
      .set({ ...updates, updatedAt: new Date() })
      .returning();
    return result[0];
  }
}

// Create default storage instance
export const storage = new DatabaseStorage();