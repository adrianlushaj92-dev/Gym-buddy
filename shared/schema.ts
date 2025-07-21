import { pgTable, text, serial, integer, boolean, timestamp, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const workouts = pgTable("workouts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  day: integer("day").notNull(), // 1, 2, or 3
  exercises: jsonb("exercises").notNull().$type<Exercise[]>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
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

export const insertWorkoutSessionSchema = createInsertSchema(workoutSessions).omit({
  id: true,
  date: true,
});

export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type InsertWorkoutSession = z.infer<typeof insertWorkoutSessionSchema>;
export type Workout = typeof workouts.$inferSelect;
export type WorkoutSession = typeof workoutSessions.$inferSelect;
