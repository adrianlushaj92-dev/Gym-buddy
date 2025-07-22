import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertTransactionSchema, 
  insertCategorySchema, 
  insertUserProfileSchema, 
  insertSettingsSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Transactions endpoints
  app.get("/api/transactions", async (req, res) => {
    try {
      const { year } = req.query;
      const transactions = await storage.getTransactions(year as string);
      res.json(transactions);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.get("/api/transactions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const transaction = await storage.getTransaction(id);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error) {
      console.error('Error fetching transaction:', error);
      res.status(500).json({ message: "Failed to fetch transaction" });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    try {
      const parseResult = insertTransactionSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: "Invalid transaction data", 
          errors: parseResult.error.errors 
        });
      }

      const transaction = await storage.createTransaction(parseResult.data);
      res.status(201).json(transaction);
    } catch (error) {
      console.error('Error creating transaction:', error);
      res.status(500).json({ message: "Failed to create transaction" });
    }
  });

  app.put("/api/transactions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const parseResult = insertTransactionSchema.partial().safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: "Invalid transaction data", 
          errors: parseResult.error.errors 
        });
      }

      const transaction = await storage.updateTransaction(id, parseResult.data);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error) {
      console.error('Error updating transaction:', error);
      res.status(500).json({ message: "Failed to update transaction" });
    }
  });

  app.delete("/api/transactions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteTransaction(id);
      if (!deleted) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json({ message: "Transaction deleted successfully" });
    } catch (error) {
      console.error('Error deleting transaction:', error);
      res.status(500).json({ message: "Failed to delete transaction" });
    }
  });

  // Categories endpoints
  app.get("/api/categories", async (req, res) => {
    try {
      const { type } = req.query;
      let categories;
      if (type && (type === 'income' || type === 'expense')) {
        categories = await storage.getCategoriesByType(type);
      } else {
        categories = await storage.getCategories();
      }
      res.json(categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    try {
      const parseResult = insertCategorySchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: "Invalid category data", 
          errors: parseResult.error.errors 
        });
      }

      const category = await storage.createCategory(parseResult.data);
      res.status(201).json(category);
    } catch (error) {
      console.error('Error creating category:', error);
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  app.delete("/api/categories/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteCategory(id);
      if (!deleted) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json({ message: "Category deleted successfully" });
    } catch (error) {
      console.error('Error deleting category:', error);
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Reports endpoints
  app.get("/api/reports/summary", async (req, res) => {
    try {
      const { year } = req.query;
      const summary = await storage.getTransactionSummary(year as string);
      res.json(summary);
    } catch (error) {
      console.error('Error fetching transaction summary:', error);
      res.status(500).json({ message: "Failed to fetch transaction summary" });
    }
  });

  app.get("/api/reports/categories", async (req, res) => {
    try {
      const { year } = req.query;
      const categorySummary = await storage.getCategorySummary(year as string);
      res.json(categorySummary);
    } catch (error) {
      console.error('Error fetching category summary:', error);
      res.status(500).json({ message: "Failed to fetch category summary" });
    }
  });

  // User profile endpoints
  app.get("/api/profile", async (req, res) => {
    try {
      const profile = await storage.getUserProfile();
      res.json(profile);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  app.post("/api/profile", async (req, res) => {
    try {
      const parseResult = insertUserProfileSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: "Invalid profile data", 
          errors: parseResult.error.errors 
        });
      }

      const profile = await storage.createUserProfile(parseResult.data);
      res.status(201).json(profile);
    } catch (error) {
      console.error('Error creating user profile:', error);
      res.status(500).json({ message: "Failed to create user profile" });
    }
  });

  app.put("/api/profile", async (req, res) => {
    try {
      const parseResult = insertUserProfileSchema.partial().safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: "Invalid profile data", 
          errors: parseResult.error.errors 
        });
      }

      const profile = await storage.updateUserProfile(parseResult.data);
      if (!profile) {
        return res.status(404).json({ message: "User profile not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error('Error updating user profile:', error);
      res.status(500).json({ message: "Failed to update user profile" });
    }
  });

  // Settings endpoints
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error) {
      console.error('Error fetching settings:', error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const parseResult = insertSettingsSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: "Invalid settings data", 
          errors: parseResult.error.errors 
        });
      }

      const settings = await storage.createSettings(parseResult.data);
      res.status(201).json(settings);
    } catch (error) {
      console.error('Error creating settings:', error);
      res.status(500).json({ message: "Failed to create settings" });
    }
  });

  app.put("/api/settings", async (req, res) => {
    try {
      const parseResult = insertSettingsSchema.partial().safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: "Invalid settings data", 
          errors: parseResult.error.errors 
        });
      }

      const settings = await storage.updateSettings(parseResult.data);
      if (!settings) {
        return res.status(404).json({ message: "Settings not found" });
      }
      res.json(settings);
    } catch (error) {
      console.error('Error updating settings:', error);
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}