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
  type InsertUserProfile
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, inArray, sql } from "drizzle-orm";

export interface IStorage {
  // Workouts
  getWorkouts(userId: string): Promise<WorkoutWithDays[]>;
  getWorkout(id: number, userId: string): Promise<WorkoutWithDays | undefined>;
  createWorkout(workout: InsertWorkout, days: number[], userId: string): Promise<WorkoutWithDays>;
  updateWorkout(id: number, updates: Partial<InsertWorkout>, userId: string): Promise<WorkoutWithDays | undefined>;
  deleteWorkout(id: number, userId: string): Promise<boolean>;
  
  // Workout-Day assignments
  assignWorkoutToDay(workoutId: number, day: number, userId: string): Promise<WorkoutDay>;
  removeWorkoutFromDay(workoutId: number, day: number, userId: string): Promise<boolean>;
  getWorkoutsForDay(day: number, userId: string): Promise<WorkoutWithDays[]>;
  
  // Workout sessions
  getWorkoutSessions(userId: string): Promise<WorkoutSession[]>;
  getWorkoutSession(id: number, userId: string): Promise<WorkoutSession | undefined>;
  createWorkoutSession(session: InsertWorkoutSession, userId: string): Promise<WorkoutSession>;
  updateWorkoutSession(id: number, updates: Partial<InsertWorkoutSession>, userId: string): Promise<WorkoutSession | undefined>;
  deleteWorkoutSession(id: number, userId: string): Promise<boolean>;
  getWorkoutSessionsByWorkoutId(workoutId: number, userId: string): Promise<WorkoutSession[]>;
  getLatestSessionByWorkoutId(workoutId: number, userId: string): Promise<WorkoutSession | undefined>;
  
  // User settings
  getUserSettings(userId: string): Promise<UserSettings>;
  updateUserSettings(updates: Partial<InsertUserSettings>, userId: string): Promise<UserSettings>;
  addTrainingDay(userId: string): Promise<UserSettings>;
  deleteTrainingDay(day: number, userId: string): Promise<UserSettings | null>;
  
  // User profile
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile, userId: string): Promise<UserProfile>;
  updateUserProfile(updates: Partial<InsertUserProfile>, userId: string): Promise<UserProfile | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getWorkouts(userId: string): Promise<WorkoutWithDays[]> {
    // Get all workouts for this user
    const allWorkouts = await db.select().from(workouts).where(eq(workouts.userId, userId));
    
    // Get all workout-day assignments for this user's workouts
    const workoutIds = allWorkouts.map(w => w.id);
    const allAssignments = workoutIds.length > 0 
      ? await db.select().from(workoutDays).where(inArray(workoutDays.workoutId, workoutIds))
      : [];
    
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

  async getWorkout(id: number, userId: string): Promise<WorkoutWithDays | undefined> {
    const [workout] = await db.select().from(workouts)
      .where(sql`${workouts.id} = ${id} AND ${workouts.userId} = ${userId}`);
    if (!workout) return undefined;
    
    const assignments = await db.select().from(workoutDays).where(eq(workoutDays.workoutId, id));
    
    return {
      ...workout,
      assignedDays: assignments.map(a => a.day)
    };
  }

  async createWorkout(workout: InsertWorkout, days: number[], userId: string): Promise<WorkoutWithDays> {
    const [newWorkout] = await db.insert(workouts).values({ ...workout, userId }).returning();
    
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

  async updateWorkout(id: number, updates: Partial<InsertWorkout>, userId: string): Promise<WorkoutWithDays | undefined> {
    const [updatedWorkout] = await db.update(workouts)
      .set(updates)
      .where(sql`${workouts.id} = ${id} AND ${workouts.userId} = ${userId}`)
      .returning();
    
    if (!updatedWorkout) return undefined;
    
    const assignments = await db.select().from(workoutDays).where(eq(workoutDays.workoutId, id));
    
    return {
      ...updatedWorkout,
      assignedDays: assignments.map(a => a.day)
    };
  }

  async deleteWorkout(id: number, userId: string): Promise<boolean> {
    // Verify the workout belongs to this user first
    const [workout] = await db.select().from(workouts)
      .where(sql`${workouts.id} = ${id} AND ${workouts.userId} = ${userId}`);
    
    if (!workout) return false;
    
    // Delete all day assignments first
    await db.delete(workoutDays).where(eq(workoutDays.workoutId, id));
    
    // Delete the workout
    const result = await db.delete(workouts).where(eq(workouts.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async assignWorkoutToDay(workoutId: number, day: number, userId: string): Promise<WorkoutDay> {
    // Verify the workout belongs to this user
    const [workout] = await db.select().from(workouts)
      .where(sql`${workouts.id} = ${workoutId} AND ${workouts.userId} = ${userId}`);
    
    if (!workout) throw new Error("Workout not found or access denied");
    
    // First, remove any existing workout assignment for this day (for this user's workouts only)
    const userWorkouts = await db.select({ id: workouts.id }).from(workouts).where(eq(workouts.userId, userId));
    const userWorkoutIds = userWorkouts.map(w => w.id);
    
    if (userWorkoutIds.length > 0) {
      await db.delete(workoutDays)
        .where(sql`${workoutDays.day} = ${day} AND ${workoutDays.workoutId} IN (${userWorkoutIds.join(',')})`);
    }
    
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
    const [newSession] = await db.insert(workoutSessions).values(session).returning();
    return newSession;
  }

  async updateWorkoutSession(id: number, updates: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined> {
    const [updatedSession] = await db.update(workoutSessions)
      .set(updates)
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

  async removeWorkoutFromDay(workoutId: number, day: number): Promise<boolean> {
    const result = await db.delete(workoutDays)
      .where(sql`${workoutDays.workoutId} = ${workoutId} AND ${workoutDays.day} = ${day}`);
    
    return (result.rowCount ?? 0) > 0;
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
}

export const storage = new DatabaseStorage();