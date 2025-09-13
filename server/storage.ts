import { 
  workouts, 
  workoutDays, 
  workoutSessions, 
  userSettings,
  userProfile,
  type Workout, 
  type WorkoutWithDays,
  type WorkoutDay,
  type InsertWorkout, 
  type InsertWorkoutDay,
  type WorkoutSession, 
  type InsertWorkoutSession,
  type UserSettings,
  type InsertUserSettings,
  type UserProfile,
  type InsertUserProfile,
  type PersonalBest,
  type SessionExercise,
  type WorkoutSet,
  type Exercise
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, inArray, sql } from "drizzle-orm";

export interface IStorage {
  // Workouts
  getWorkouts(): Promise<WorkoutWithDays[]>;
  getWorkout(id: number): Promise<WorkoutWithDays | undefined>;
  createWorkout(workout: InsertWorkout, days: number[]): Promise<WorkoutWithDays>;
  updateWorkout(id: number, updates: Partial<InsertWorkout>): Promise<WorkoutWithDays | undefined>;
  deleteWorkout(id: number): Promise<boolean>;
  
  // Workout-Day assignments
  assignWorkoutToDay(workoutId: number, day: number): Promise<WorkoutDay>;
  removeWorkoutFromDay(workoutId: number, day: number): Promise<boolean>;
  getWorkoutsForDay(day: number): Promise<WorkoutWithDays[]>;
  
  // Workout sessions
  getWorkoutSessions(): Promise<WorkoutSession[]>;
  getWorkoutSession(id: number): Promise<WorkoutSession | undefined>;
  createWorkoutSession(session: InsertWorkoutSession): Promise<WorkoutSession>;
  updateWorkoutSession(id: number, updates: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined>;
  deleteWorkoutSession(id: number): Promise<boolean>;
  getWorkoutSessionsByWorkoutId(workoutId: number): Promise<WorkoutSession[]>;
  getLatestSessionByWorkoutId(workoutId: number): Promise<WorkoutSession | undefined>;
  
  // User settings
  getUserSettings(): Promise<UserSettings>;
  updateUserSettings(updates: Partial<InsertUserSettings>): Promise<UserSettings>;
  addTrainingDay(): Promise<UserSettings>;
  deleteTrainingDay(day: number): Promise<UserSettings | null>;
  
  // User profile
  getUserProfile(): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(updates: Partial<InsertUserProfile>): Promise<UserProfile | undefined>;
  
  // Personal bests
  getPersonalBests(): Promise<PersonalBest[]>;
}

export class DatabaseStorage implements IStorage {
  async getWorkouts(): Promise<WorkoutWithDays[]> {
    // Get all workouts
    const allWorkouts = await db.select().from(workouts);
    
    // Get all workout-day assignments
    const allAssignments = await db.select().from(workoutDays);
    
    // Group assignments by workout ID
    const assignmentsByWorkout = allAssignments.reduce((acc, assignment) => {
      if (!acc[assignment.workoutId]) {
        acc[assignment.workoutId] = [];
      }
      acc[assignment.workoutId].push(assignment.day);
      return acc;
    }, {} as Record<number, number[]>);
    
    // Combine workouts with their assigned days
    return allWorkouts.map(workout => ({
      ...workout,
      assignedDays: assignmentsByWorkout[workout.id] || []
    }));
  }

  async getWorkout(id: number): Promise<WorkoutWithDays | undefined> {
    const [workout] = await db.select().from(workouts).where(eq(workouts.id, id));
    if (!workout) return undefined;
    
    const assignments = await db.select().from(workoutDays).where(eq(workoutDays.workoutId, id));
    
    return {
      ...workout,
      assignedDays: assignments.map(a => a.day)
    };
  }

  async createWorkout(workout: InsertWorkout, days: number[] = []): Promise<WorkoutWithDays> {
    const [newWorkout] = await db.insert(workouts).values({
      name: workout.name,
      exercises: workout.exercises as Exercise[]
    }).returning();
    
    // Assign to specified days
    if (days.length > 0) {
      const assignments = days.map(day => ({
        workoutId: newWorkout.id,
        day
      }));
      await db.insert(workoutDays).values(assignments);
    }
    
    return {
      ...newWorkout,
      assignedDays: days
    };
  }

  async updateWorkout(id: number, updates: Partial<InsertWorkout>): Promise<WorkoutWithDays | undefined> {
    const updateData: any = {};
    if (updates.name) updateData.name = updates.name;
    if (updates.exercises) updateData.exercises = updates.exercises as Exercise[];
    
    const [updatedWorkout] = await db.update(workouts)
      .set(updateData)
      .where(eq(workouts.id, id))
      .returning();
    
    if (!updatedWorkout) return undefined;
    
    const assignments = await db.select().from(workoutDays).where(eq(workoutDays.workoutId, id));
    
    return {
      ...updatedWorkout,
      assignedDays: assignments.map(a => a.day)
    };
  }

  async deleteWorkout(id: number): Promise<boolean> {
    // Delete all day assignments first
    await db.delete(workoutDays).where(eq(workoutDays.workoutId, id));
    
    // Delete the workout
    const result = await db.delete(workouts).where(eq(workouts.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async assignWorkoutToDay(workoutId: number, day: number): Promise<WorkoutDay> {
    // First, remove any existing workout assignment for this day
    await db.delete(workoutDays).where(eq(workoutDays.day, day));
    
    // Then assign the new workout to this day
    const [assignment] = await db.insert(workoutDays)
      .values({ workoutId, day })
      .returning();
    
    return assignment;
  }

  async removeWorkoutFromDay(workoutId: number, day: number): Promise<boolean> {
    const result = await db.delete(workoutDays)
      .where(sql`${workoutDays.workoutId} = ${workoutId} AND ${workoutDays.day} = ${day}`);
    
    return (result.rowCount ?? 0) > 0;
  }

  async getWorkoutsForDay(day: number): Promise<WorkoutWithDays[]> {
    const assignments = await db.select().from(workoutDays).where(eq(workoutDays.day, day));
    
    if (assignments.length === 0) return [];
    
    const workoutIds = assignments.map(a => a.workoutId);
    const dayWorkouts = await db.select().from(workouts).where(inArray(workouts.id, workoutIds));
    
    return dayWorkouts.map(workout => ({
      ...workout,
      assignedDays: [day] // We know they're assigned to this day
    }));
  }

  async getWorkoutSessions(): Promise<WorkoutSession[]> {
    return db.select().from(workoutSessions).orderBy(desc(workoutSessions.date));
  }

  async getWorkoutSession(id: number): Promise<WorkoutSession | undefined> {
    const [session] = await db.select().from(workoutSessions).where(eq(workoutSessions.id, id));
    return session || undefined;
  }

  async createWorkoutSession(session: InsertWorkoutSession): Promise<WorkoutSession> {
    const [newSession] = await db.insert(workoutSessions).values({
      workoutId: session.workoutId,
      duration: session.duration,
      completed: session.completed,
      exercises: session.exercises as SessionExercise[]
    }).returning();
    return newSession;
  }

  async updateWorkoutSession(id: number, updates: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined> {
    const updateData: any = {};
    if (updates.workoutId) updateData.workoutId = updates.workoutId;
    if (updates.duration !== undefined) updateData.duration = updates.duration;
    if (updates.completed !== undefined) updateData.completed = updates.completed;
    if (updates.exercises) updateData.exercises = updates.exercises as SessionExercise[];
    
    const [updatedSession] = await db.update(workoutSessions)
      .set(updateData)
      .where(eq(workoutSessions.id, id))
      .returning();
    
    return updatedSession || undefined;
  }

  async deleteWorkoutSession(id: number): Promise<boolean> {
    const result = await db.delete(workoutSessions).where(eq(workoutSessions.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getWorkoutSessionsByWorkoutId(workoutId: number): Promise<WorkoutSession[]> {
    return db.select().from(workoutSessions)
      .where(eq(workoutSessions.workoutId, workoutId))
      .orderBy(desc(workoutSessions.date));
  }

  async getLatestSessionByWorkoutId(workoutId: number): Promise<WorkoutSession | undefined> {
    const [session] = await db.select()
      .from(workoutSessions)
      .where(eq(workoutSessions.workoutId, workoutId))
      .orderBy(desc(workoutSessions.date))
      .limit(1);
    return session || undefined;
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

  async updateUserSettings(updates: Partial<InsertUserSettings>): Promise<UserSettings> {
    // Get existing settings first
    const currentSettings = await this.getUserSettings();
    
    const [updatedSettings] = await db
      .update(userSettings)
      .set(updates)
      .where(eq(userSettings.id, currentSettings.id))
      .returning();
    
    return updatedSettings;
  }

  async addTrainingDay(): Promise<UserSettings> {
    const currentSettings = await this.getUserSettings();
    const newMaxDays = currentSettings.maxDays + 1;
    
    return this.updateUserSettings({ maxDays: newMaxDays });
  }

  async deleteTrainingDay(day: number): Promise<UserSettings | null> {
    const currentSettings = await this.getUserSettings();
    
    // Can't delete if it would leave less than 1 day
    if (currentSettings.maxDays <= 1) {
      return null;
    }
    
    // Can't delete a day that doesn't exist
    if (day > currentSettings.maxDays || day < 1) {
      return null;
    }
    
    // Remove all workout assignments for this day
    await db.delete(workoutDays).where(eq(workoutDays.day, day));
    
    // Shift all days above this one down by 1
    const higherDays = await db.select().from(workoutDays).where(sql`${workoutDays.day} > ${day}`);
    
    for (const assignment of higherDays) {
      await db.update(workoutDays)
        .set({ day: assignment.day - 1 })
        .where(eq(workoutDays.id, assignment.id));
    }
    
    // Reduce maxDays by 1
    const newMaxDays = currentSettings.maxDays - 1;
    
    return this.updateUserSettings({ maxDays: newMaxDays });
  }

  async getUserProfile(): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfile).limit(1);
    return profile || undefined;
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [newProfile] = await db.insert(userProfile)
      .values(profile)
      .returning();
    return newProfile;
  }

  async updateUserProfile(updates: Partial<InsertUserProfile>): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfile).limit(1);
    if (!profile) return undefined;

    const [updatedProfile] = await db.update(userProfile)
      .set({ ...updates, updatedAt: sql`now()` })
      .where(eq(userProfile.id, profile.id))
      .returning();
    return updatedProfile;
  }

  async getPersonalBests(): Promise<PersonalBest[]> {
    // Get all completed workout sessions
    const sessions = await db.select().from(workoutSessions)
      .where(eq(workoutSessions.completed, true))
      .orderBy(desc(workoutSessions.date));

    // Create a map to track personal bests for each exercise
    const personalBests = new Map<string, PersonalBest>();

    // Process each session to find personal bests
    for (const session of sessions) {
      const exercises = session.exercises as SessionExercise[];
      
      for (const exercise of exercises) {
        if (!exercise.sets || exercise.sets.length === 0) continue;

        const exerciseId = exercise.id;
        const exerciseName = exercise.name;
        
        // Find the best set in this exercise session
        for (const set of exercise.sets) {
          if (!set.completed || set.weight <= 0 || set.reps <= 0) continue;

          const existing = personalBests.get(exerciseId);
          const sessionDate = new Date(session.date).toISOString().split('T')[0];

          if (!existing) {
            // First time seeing this exercise
            personalBests.set(exerciseId, {
              exerciseId,
              exerciseName,
              maxWeight: set.weight,
              maxWeightReps: set.reps,
              maxWeightDate: sessionDate,
              maxReps: set.reps,
              maxRepsWeight: set.weight,
              maxRepsDate: sessionDate
            });
          } else {
            // Update if this is a new max weight
            if (set.weight > existing.maxWeight) {
              existing.maxWeight = set.weight;
              existing.maxWeightReps = set.reps;
              existing.maxWeightDate = sessionDate;
            }
            
            // Update if this is a new max reps
            if (set.reps > existing.maxReps) {
              existing.maxReps = set.reps;
              existing.maxRepsWeight = set.weight;
              existing.maxRepsDate = sessionDate;
            }
          }
        }
      }
    }

    return Array.from(personalBests.values()).sort((a, b) => 
      a.exerciseName.localeCompare(b.exerciseName)
    );
  }
}

export const storage = new DatabaseStorage();