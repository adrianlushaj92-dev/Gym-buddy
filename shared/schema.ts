import { pgTable, text, serial, integer, boolean, timestamp, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const workouts = pgTable("workouts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  exercises: jsonb("exercises").notNull().$type<Exercise[]>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Junction table for workout-day assignments
export const workoutDays = pgTable("workout_days", {
  id: serial("id").primaryKey(),
  workoutId: integer("workout_id").notNull(),
  day: integer("day").notNull(), // Training day number (1, 2, 3, 4, etc.)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User settings table for storing week number and other preferences
export const userSettings = pgTable("user_settings", {
  id: serial("id").primaryKey(),
  currentWeek: integer("current_week").default(1).notNull(),
  maxDays: integer("max_days").default(3).notNull(),
  restDuration: integer("rest_duration").default(90).notNull(), // seconds
  autoStartRest: boolean("auto_start_rest").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// User profile table for storing personal information
export const userProfile = pgTable("user_profile", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  weight: real("weight").notNull(), // in kg
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const workoutSessions = pgTable("workout_sessions", {
  id: serial("id").primaryKey(),
  workoutId: integer("workout_id").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  duration: integer("duration").notNull(), // in seconds
  completed: boolean("completed").default(false).notNull(),
  exercises: jsonb("exercises").notNull().$type<SessionExercise[]>(),
});

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  targetSets: number;
  lastWeight?: number;
  lastReps?: number[];
}

export interface SessionExercise {
  id: string;
  name: string;
  muscleGroup: string;
  sets: WorkoutSet[];
  completed: boolean;
}

export interface WorkoutSet {
  setNumber: number;
  weight: number;
  reps: number;
  completed: boolean;
}

export const insertWorkoutSchema = createInsertSchema(workouts).omit({
  id: true,
  createdAt: true,
});

export const insertWorkoutDaySchema = createInsertSchema(workoutDays).omit({
  id: true,
  createdAt: true,
});

export const insertWorkoutSessionSchema = createInsertSchema(workoutSessions).omit({
  id: true,
  date: true,
});

export const insertUserProfileSchema = createInsertSchema(userProfile).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserSettingsSchema = createInsertSchema(userSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type InsertWorkoutDay = z.infer<typeof insertWorkoutDaySchema>;
export type InsertWorkoutSession = z.infer<typeof insertWorkoutSessionSchema>;
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
export type Workout = typeof workouts.$inferSelect;
export type WorkoutDay = typeof workoutDays.$inferSelect;
export type WorkoutSession = typeof workoutSessions.$inferSelect;
export type UserSettings = typeof userSettings.$inferSelect;
export type UserProfile = typeof userProfile.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;

// Extended workout type that includes assigned days
export interface WorkoutWithDays extends Workout {
  assignedDays: number[];
}

// Personal Best data structure
export interface PersonalBest {
  exerciseId: string;
  exerciseName: string;
  maxWeight: number;
  maxWeightReps: number;
  maxWeightDate: string;
  maxReps: number;
  maxRepsWeight: number;
  maxRepsDate: string;
}
