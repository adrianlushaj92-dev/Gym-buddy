import { workouts, workoutSessions, type Workout, type WorkoutSession, type InsertWorkout, type InsertWorkoutSession } from "@shared/schema";

export interface IStorage {
  getWorkouts(): Promise<Workout[]>;
  getWorkout(id: number): Promise<Workout | undefined>;
  createWorkout(workout: InsertWorkout): Promise<Workout>;
  
  getWorkoutSessions(): Promise<WorkoutSession[]>;
  getWorkoutSession(id: number): Promise<WorkoutSession | undefined>;
  getWorkoutSessionsByWorkoutId(workoutId: number): Promise<WorkoutSession[]>;
  createWorkoutSession(session: InsertWorkoutSession): Promise<WorkoutSession>;
  updateWorkoutSession(id: number, session: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined>;
  
  getLatestSessionByWorkoutId(workoutId: number): Promise<WorkoutSession | undefined>;
}

export class MemStorage implements IStorage {
  private workouts: Map<number, Workout>;
  private workoutSessions: Map<number, WorkoutSession>;
  private workoutIdCounter: number;
  private sessionIdCounter: number;

  constructor() {
    this.workouts = new Map();
    this.workoutSessions = new Map();
    this.workoutIdCounter = 1;
    this.sessionIdCounter = 1;
    
    // Initialize with default 3-day split
    this.initializeDefaultWorkouts();
  }

  private initializeDefaultWorkouts() {
    // Day 1: Push + Quads
    const pushQuadsWorkout: Workout = {
      id: this.workoutIdCounter++,
      name: "Push + Quads",
      day: 1,
      exercises: [
        {
          id: "squat",
          name: "Squat",
          muscleGroup: "Quadriceps, Glutes",
          targetSets: 3,
          lastWeight: 135,
          lastReps: [10, 8, 8]
        },
        {
          id: "bench-press",
          name: "Bench Press",
          muscleGroup: "Chest, Triceps",
          targetSets: 3,
          lastWeight: 155,
          lastReps: [10, 8, 8]
        },
        {
          id: "bent-over-row",
          name: "Bent-Over Row",
          muscleGroup: "Back, Biceps",
          targetSets: 3,
          lastWeight: 115,
          lastReps: [10, 8, 8]
        },
        {
          id: "triceps-pushdown",
          name: "Triceps Push-down",
          muscleGroup: "Triceps",
          targetSets: 3,
          lastWeight: 80,
          lastReps: [12, 10, 10]
        },
        {
          id: "bicep-curl",
          name: "Bicep Curl",
          muscleGroup: "Biceps",
          targetSets: 3,
          lastWeight: 30,
          lastReps: [12, 10, 10]
        }
      ],
      createdAt: new Date()
    };

    // Day 2: Pull + Hamstrings
    const pullHamstringsWorkout: Workout = {
      id: this.workoutIdCounter++,
      name: "Pull + Hamstrings",
      day: 2,
      exercises: [
        {
          id: "romanian-deadlift",
          name: "Romanian Deadlift",
          muscleGroup: "Hamstrings, Glutes",
          targetSets: 3,
          lastWeight: 135,
          lastReps: [12, 10, 8]
        },
        {
          id: "lat-pulldown",
          name: "Lat Pulldown",
          muscleGroup: "Lats, Biceps",
          targetSets: 3,
          lastWeight: 120,
          lastReps: [10, 8, 8]
        },
        {
          id: "overhead-press",
          name: "Overhead Press",
          muscleGroup: "Shoulders, Triceps",
          targetSets: 3,
          lastWeight: 95,
          lastReps: [10, 8, 8]
        },
        {
          id: "chest-fly",
          name: "Chest Fly",
          muscleGroup: "Chest",
          targetSets: 3,
          lastWeight: 25,
          lastReps: [12, 10, 10]
        },
        {
          id: "hammer-curl",
          name: "Hammer Curl",
          muscleGroup: "Biceps, Forearms",
          targetSets: 3,
          lastWeight: 30,
          lastReps: [12, 10, 10]
        }
      ],
      createdAt: new Date()
    };

    // Day 3: Shoulders + Arms
    const shouldersArmsWorkout: Workout = {
      id: this.workoutIdCounter++,
      name: "Shoulders + Arms",
      day: 3,
      exercises: [
        {
          id: "dumbbell-lunge",
          name: "Dumbbell Lunge",
          muscleGroup: "Quadriceps, Glutes",
          targetSets: 3,
          lastWeight: 25,
          lastReps: [10, 8, 8]
        },
        {
          id: "incline-smith-machine-press",
          name: "Incline Smith Machine Press",
          muscleGroup: "Upper Chest, Shoulders",
          targetSets: 3,
          lastWeight: 135,
          lastReps: [12, 10, 8]
        },
        {
          id: "seated-cable-row",
          name: "Seated Cable Row",
          muscleGroup: "Mid Back, Rear Delts",
          targetSets: 3,
          lastWeight: 100,
          lastReps: [12, 10, 10]
        },
        {
          id: "lateral-raise",
          name: "Lateral Raise",
          muscleGroup: "Side Delts",
          targetSets: 3,
          lastWeight: 15,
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
          lastWeight: 60,
          lastReps: [12, 10, 10]
        }
      ],
      createdAt: new Date()
    };

    this.workouts.set(1, pushQuadsWorkout);
    this.workouts.set(2, pullHamstringsWorkout);
    this.workouts.set(3, shouldersArmsWorkout);
  }

  async getWorkouts(): Promise<Workout[]> {
    return Array.from(this.workouts.values());
  }

  async getWorkout(id: number): Promise<Workout | undefined> {
    return this.workouts.get(id);
  }

  async createWorkout(workout: InsertWorkout): Promise<Workout> {
    const id = this.workoutIdCounter++;
    const newWorkout: Workout = { 
      ...workout, 
      id, 
      createdAt: new Date()
    };
    this.workouts.set(id, newWorkout);
    return newWorkout;
  }

  async getWorkoutSessions(): Promise<WorkoutSession[]> {
    return Array.from(this.workoutSessions.values());
  }

  async getWorkoutSession(id: number): Promise<WorkoutSession | undefined> {
    return this.workoutSessions.get(id);
  }

  async getWorkoutSessionsByWorkoutId(workoutId: number): Promise<WorkoutSession[]> {
    return Array.from(this.workoutSessions.values()).filter(
      session => session.workoutId === workoutId
    );
  }

  async createWorkoutSession(session: InsertWorkoutSession): Promise<WorkoutSession> {
    const id = this.sessionIdCounter++;
    const newSession: WorkoutSession = { 
      ...session, 
      id, 
      date: new Date()
    };
    this.workoutSessions.set(id, newSession);
    return newSession;
  }

  async updateWorkoutSession(id: number, session: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined> {
    const existing = this.workoutSessions.get(id);
    if (!existing) return undefined;
    
    const updated: WorkoutSession = { ...existing, ...session };
    this.workoutSessions.set(id, updated);
    return updated;
  }

  async getLatestSessionByWorkoutId(workoutId: number): Promise<WorkoutSession | undefined> {
    const sessions = Array.from(this.workoutSessions.values())
      .filter(session => session.workoutId === workoutId)
      .sort((a, b) => b.date.getTime() - a.date.getTime());
    
    return sessions[0];
  }
}

export const storage = new MemStorage();
