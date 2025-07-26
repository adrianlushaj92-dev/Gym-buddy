import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWorkoutSessionSchema, insertWorkoutSchema, insertUserSettingsSchema, insertUserProfileSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all workouts with their assigned days
  app.get("/api/workouts", async (req, res) => {
    try {
      const workouts = await storage.getWorkouts();
      res.json(workouts);
    } catch (error) {
      console.error('Error fetching workouts:', error);
      res.status(500).json({ message: "Failed to fetch workouts" });
    }
  });

  // Create new workout
  app.post("/api/workouts", async (req, res) => {
    try {
      const { day, days, ...workoutData } = req.body;
      const parseResult = insertWorkoutSchema.safeParse(workoutData);
      if (!parseResult.success) {
        return res.status(400).json({ message: "Invalid workout data", errors: parseResult.error.errors });
      }

      // Handle both single day and multiple days
      const assignedDays = days ? days : (day ? [day] : []);
      
      const workout = await storage.createWorkout(parseResult.data, assignedDays);
      res.status(201).json(workout);
    } catch (error) {
      console.error('Error creating workout:', error);
      res.status(500).json({ message: "Failed to create workout" });
    }
  });

  // Delete workout
  app.delete("/api/workouts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteWorkout(id);
      if (!deleted) {
        return res.status(404).json({ message: "Workout not found" });
      }
      res.json({ message: "Workout deleted successfully" });
    } catch (error) {
      console.error('Error deleting workout:', error);
      res.status(500).json({ message: "Failed to delete workout" });
    }
  });

  // Update workout (for changing day assignment)
  app.put("/api/workouts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = req.body;
      
      const updatedWorkout = await storage.updateWorkout(id, updateData);
      if (!updatedWorkout) {
        return res.status(404).json({ message: "Workout not found" });
      }
      res.json(updatedWorkout);
    } catch (error) {
      console.error('Error updating workout:', error);
      res.status(500).json({ message: "Failed to update workout" });
    }
  });

  // Get specific workout
  app.get("/api/workouts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const workout = await storage.getWorkout(id);
      if (!workout) {
        return res.status(404).json({ message: "Workout not found" });
      }
      res.json(workout);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workout" });
    }
  });

  // Create workout session
  app.post("/api/workout-sessions", async (req, res) => {
    try {
      const sessionData = insertWorkoutSessionSchema.parse(req.body);
      const session = await storage.createWorkoutSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid session data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create workout session" });
    }
  });

  // Update workout session
  app.put("/api/workout-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const sessionData = insertWorkoutSessionSchema.partial().parse(req.body);
      const session = await storage.updateWorkoutSession(id, sessionData);
      if (!session) {
        return res.status(404).json({ message: "Workout session not found" });
      }
      res.json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid session data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update workout session" });
    }
  });

  // Delete workout session
  app.delete("/api/workout-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteWorkoutSession(id);
      if (!deleted) {
        return res.status(404).json({ message: "Workout session not found" });
      }
      res.json({ message: "Workout session deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete workout session" });
    }
  });

  // Get workout sessions
  app.get("/api/workout-sessions", async (req, res) => {
    try {
      const workoutId = req.query.workoutId ? parseInt(req.query.workoutId as string) : undefined;
      
      if (workoutId) {
        const sessions = await storage.getWorkoutSessionsByWorkoutId(workoutId);
        res.json(sessions);
      } else {
        const sessions = await storage.getWorkoutSessions();
        res.json(sessions);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workout sessions" });
    }
  });

  // Get latest session for a workout
  app.get("/api/workouts/:id/latest-session", async (req, res) => {
    try {
      const workoutId = parseInt(req.params.id);
      const session = await storage.getLatestSessionByWorkoutId(workoutId);
      if (!session) {
        return res.status(404).json({ message: "No sessions found for this workout" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch latest session" });
    }
  });

  // Get user settings
  app.get("/api/user-settings", async (req, res) => {
    try {
      const settings = await storage.getUserSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user settings" });
    }
  });

  // Update user settings
  app.put("/api/user-settings", async (req, res) => {
    try {
      const settingsData = insertUserSettingsSchema.partial().parse(req.body);
      const settings = await storage.updateUserSettings(settingsData);
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid settings data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update user settings" });
    }
  });

  // Add training day
  app.post("/api/add-training-day", async (req, res) => {
    try {
      const settings = await storage.addTrainingDay();
      res.json(settings);
    } catch (error) {
      console.error('Error adding training day:', error);
      res.status(500).json({ message: "Failed to add training day" });
    }
  });

  // Assign workout to day
  app.post("/api/workouts/:id/assign-day", async (req, res) => {
    try {
      const workoutId = parseInt(req.params.id);
      const { day } = req.body;
      
      if (!day || typeof day !== 'number') {
        return res.status(400).json({ message: "Day is required and must be a number" });
      }
      
      const assignment = await storage.assignWorkoutToDay(workoutId, day);
      res.status(201).json(assignment);
    } catch (error) {
      console.error('Error assigning workout to day:', error);
      res.status(500).json({ message: "Failed to assign workout to day" });
    }
  });

  // Get workouts for specific day
  app.get("/api/workouts/day/:day", async (req, res) => {
    try {
      const day = parseInt(req.params.day);
      const workouts = await storage.getWorkoutsForDay(day);
      res.json(workouts);
    } catch (error) {
      console.error('Error fetching workouts for day:', error);
      res.status(500).json({ message: "Failed to fetch workouts for day" });
    }
  });

  // Remove workout from day
  app.delete("/api/workouts/:id/day/:day", async (req, res) => {
    try {
      const workoutId = parseInt(req.params.id);
      const day = parseInt(req.params.day);
      
      const removed = await storage.removeWorkoutFromDay(workoutId, day);
      if (!removed) {
        return res.status(404).json({ message: "Workout assignment not found" });
      }
      
      res.json({ message: "Workout removed from day successfully" });
    } catch (error) {
      console.error('Error removing workout from day:', error);
      res.status(500).json({ message: "Failed to remove workout from day" });
    }
  });

  // Delete training day (removes all workouts from that day and reduces maxDays)
  app.delete("/api/training-day/:day", async (req, res) => {
    try {
      const day = parseInt(req.params.day);
      
      const result = await storage.deleteTrainingDay(day);
      if (!result) {
        return res.status(404).json({ message: "Training day not found or cannot be deleted" });
      }
      
      res.json(result);
    } catch (error) {
      console.error('Error deleting training day:', error);
      res.status(500).json({ message: "Failed to delete training day" });
    }
  });

  // Get user profile
  app.get("/api/profile", async (req, res) => {
    try {
      const profile = await storage.getUserProfile();
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error('Error fetching profile:', error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  // Create user profile
  app.post("/api/profile", async (req, res) => {
    try {
      const parseResult = insertUserProfileSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ message: "Invalid profile data", errors: parseResult.error.errors });
      }

      const profile = await storage.createUserProfile(parseResult.data);
      res.status(201).json(profile);
    } catch (error) {
      console.error('Error creating profile:', error);
      res.status(500).json({ message: "Failed to create profile" });
    }
  });

  // Update user profile
  app.put("/api/profile", async (req, res) => {
    try {
      const parseResult = insertUserProfileSchema.partial().safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ message: "Invalid profile data", errors: parseResult.error.errors });
      }

      const profile = await storage.updateUserProfile(parseResult.data);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }

      res.json(profile);
    } catch (error) {
      console.error('Error updating profile:', error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Get personal bests
  app.get("/api/personal-bests", async (req, res) => {
    try {
      const personalBests = await storage.getPersonalBests();
      res.json(personalBests);
    } catch (error) {
      console.error('Error fetching personal bests:', error);
      res.status(500).json({ message: "Failed to fetch personal bests" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
