import { workouts, workoutSessions, userSettings, type Workout, type WorkoutSession, type UserSettings, type InsertWorkout, type InsertWorkoutSession, type InsertUserSettings, type Exercise, type SessionExercise } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getWorkouts(): Promise<Workout[]>;
  getWorkout(id: number): Promise<Workout | undefined>;
  createWorkout(workout: InsertWorkout): Promise<Workout>;
  updateWorkout(id: number, workout: Partial<InsertWorkout>): Promise<Workout | undefined>;
  deleteWorkout(id: number): Promise<boolean>;
  
  getWorkoutSessions(): Promise<WorkoutSession[]>;
  getWorkoutSession(id: number): Promise<WorkoutSession | undefined>;
  getWorkoutSessionsByWorkoutId(workoutId: number): Promise<WorkoutSession[]>;
  createWorkoutSession(session: InsertWorkoutSession): Promise<WorkoutSession>;
  updateWorkoutSession(id: number, session: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined>;
  deleteWorkoutSession(id: number): Promise<boolean>;
  
  getUserSettings(): Promise<UserSettings>;
  updateUserSettings(settings: Partial<InsertUserSettings>): Promise<UserSettings>;
  addTrainingDay(): Promise<UserSettings>;
  
  getLatestSessionByWorkoutId(workoutId: number): Promise<WorkoutSession | undefined>;
}

export class DatabaseStorage implements IStorage {
  constructor() {
    // Initialize with default 3-day split on first run
    this.initializeDefaultWorkouts();
  }

  private async initializeDefaultWorkouts() {
    try {
      // Check if workouts already exist
      const existingWorkouts = await db.select().from(workouts);
      if (existingWorkouts.length > 0) return;

      // Create default workouts
      const defaultWorkouts = [
        {
          name: "Push + Quads",
          day: 1,
          exercises: [
            {
              id: "squat",
              name: "Squat",
              muscleGroup: "Quadriceps, Glutes",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [10, 8, 8]
            },
            {
              id: "bench-press",
              name: "Bench Press",
              muscleGroup: "Chest, Triceps",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [10, 8, 8]
            },
            {
              id: "bent-over-row",
              name: "Bent-Over Row",
              muscleGroup: "Back, Biceps",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [10, 8, 8]
            },
            {
              id: "triceps-pushdown",
              name: "Triceps Push-down",
              muscleGroup: "Triceps",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [12, 10, 10]
            },
            {
              id: "bicep-curl",
              name: "Bicep Curl",
              muscleGroup: "Biceps",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [12, 10, 10]
            }
          ]
        },
        {
          name: "Pull + Hamstrings",
          day: 2,
          exercises: [
            {
              id: "romanian-deadlift",
              name: "Romanian Deadlift",
              muscleGroup: "Hamstrings, Glutes",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [12, 10, 8]
            },
            {
              id: "lat-pulldown",
              name: "Lat Pulldown",
              muscleGroup: "Lats, Biceps",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [10, 8, 8]
            },
            {
              id: "overhead-press",
              name: "Overhead Press",
              muscleGroup: "Shoulders, Triceps",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [10, 8, 8]
            },
            {
              id: "chest-fly",
              name: "Chest Fly",
              muscleGroup: "Chest",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [12, 10, 10]
            },
            {
              id: "hammer-curl",
              name: "Hammer Curl",
              muscleGroup: "Biceps, Forearms",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [12, 10, 10]
            }
          ]
        },
        {
          name: "Shoulders + Arms",
          day: 3,
          exercises: [
            {
              id: "dumbbell-lunge",
              name: "Dumbbell Lunge",
              muscleGroup: "Quadriceps, Glutes",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [10, 8, 8]
            },
            {
              id: "incline-smith-machine-press",
              name: "Incline Smith Machine Press",
              muscleGroup: "Upper Chest, Shoulders",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [12, 10, 8]
            },
            {
              id: "seated-cable-row",
              name: "Seated Cable Row",
              muscleGroup: "Mid Back, Rear Delts",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [12, 10, 10]
            },
            {
              id: "lateral-raise",
              name: "Lateral Raise",
              muscleGroup: "Side Delts",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [15, 12, 12]
            },
            {
              id: "dips-or-skullcrushers",
              name: "Dips (or Skullcrushers)",
              muscleGroup: "Triceps, Chest",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [12, 10, 10]
            },
            {
              id: "ez-bar-curl",
              name: "EZ-Bar Curl",
              muscleGroup: "Biceps",
              targetSets: 3,
              lastWeight: 0,
              lastReps: [12, 10, 10]
            }
          ]
        }
      ];

      await db.insert(workouts).values(defaultWorkouts as InsertWorkout[]);
    } catch (error) {
      console.error("Error initializing default workouts:", error);
    }
  }

  async getWorkouts(): Promise<Workout[]> {
    return await db.select().from(workouts);
  }

  async getWorkout(id: number): Promise<Workout | undefined> {
    const [workout] = await db.select().from(workouts).where(eq(workouts.id, id));
    return workout || undefined;
  }

  async createWorkout(workout: InsertWorkout): Promise<Workout> {
    const [newWorkout] = await db
      .insert(workouts)
      .values(workout)
      .returning();
    return newWorkout;
  }

  async updateWorkout(id: number, workout: Partial<InsertWorkout>): Promise<Workout | undefined> {
    const [updatedWorkout] = await db
      .update(workouts)
      .set(workout)
      .where(eq(workouts.id, id))
      .returning();
    return updatedWorkout || undefined;
  }

  async deleteWorkout(id: number): Promise<boolean> {
    const result = await db.delete(workouts).where(eq(workouts.id, id));
    return result.rowCount > 0;
  }

  async getWorkoutSessions(): Promise<WorkoutSession[]> {
    return await db.select().from(workoutSessions).orderBy(desc(workoutSessions.date));
  }

  async getWorkoutSession(id: number): Promise<WorkoutSession | undefined> {
    const [session] = await db.select().from(workoutSessions).where(eq(workoutSessions.id, id));
    return session || undefined;
  }

  async getWorkoutSessionsByWorkoutId(workoutId: number): Promise<WorkoutSession[]> {
    return await db
      .select()
      .from(workoutSessions)
      .where(eq(workoutSessions.workoutId, workoutId))
      .orderBy(desc(workoutSessions.date));
  }

  async createWorkoutSession(session: InsertWorkoutSession): Promise<WorkoutSession> {
    const [newSession] = await db
      .insert(workoutSessions)
      .values(session)
      .returning();
    return newSession;
  }

  async updateWorkoutSession(id: number, session: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined> {
    const [updatedSession] = await db
      .update(workoutSessions)
      .set(session)
      .where(eq(workoutSessions.id, id))
      .returning();
    return updatedSession || undefined;
  }

  async deleteWorkoutSession(id: number): Promise<boolean> {
    const result = await db.delete(workoutSessions).where(eq(workoutSessions.id, id));
    return result.length > 0;
  }

  async getUserSettings(): Promise<UserSettings> {
    // Get the first (and only) user settings record, or create default one
    const [settings] = await db.select().from(userSettings).limit(1);
    
    if (!settings) {
      // Create default settings if none exist
      const [newSettings] = await db
        .insert(userSettings)
        .values({ currentWeek: 1, maxDays: 3 })
        .returning();
      return newSettings;
    }
    
    return settings;
  }

  async updateUserSettings(settingsData: Partial<InsertUserSettings>): Promise<UserSettings> {
    // Get existing settings or create default
    const existingSettings = await this.getUserSettings();
    
    // Update the existing settings
    const [updatedSettings] = await db
      .update(userSettings)
      .set({ ...settingsData, updatedAt: new Date() })
      .where(eq(userSettings.id, existingSettings.id))
      .returning();
    
    return updatedSettings;
  }

  async getLatestSessionByWorkoutId(workoutId: number): Promise<WorkoutSession | undefined> {
    const [session] = await db
      .select()
      .from(workoutSessions)
      .where(eq(workoutSessions.workoutId, workoutId))
      .orderBy(desc(workoutSessions.date))
      .limit(1);
    return session || undefined;
  }

  async addTrainingDay(): Promise<UserSettings> {
    const currentSettings = await this.getUserSettings();
    const newMaxDays = currentSettings.maxDays + 1;
    
    return this.updateUserSettings({ maxDays: newMaxDays });
  }
}

export const storage = new DatabaseStorage();
