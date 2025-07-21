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
          id: "barbell-bench-press",
          name: "Barbell Bench Press",
          muscleGroup: "Chest, Shoulders, Triceps",
          targetSets: 4,
          lastWeight: 185,
          lastReps: [8, 7, 6, 5]
        },
        {
          id: "incline-dumbbell-press",
          name: "Incline Dumbbell Press", 
          muscleGroup: "Upper Chest, Shoulders",
          targetSets: 3,
          lastWeight: 70,
          lastReps: [10, 9, 8]
        },
        {
          id: "leg-press",
          name: "Leg Press",
          muscleGroup: "Quadriceps, Glutes",
          targetSets: 4,
          lastWeight: 540,
          lastReps: [12, 10, 8, 6]
        },
        {
          id: "overhead-press",
          name: "Overhead Press",
          muscleGroup: "Shoulders, Triceps",
          targetSets: 4,
          lastWeight: 135,
          lastReps: [8, 7, 6, 5]
        },
        {
          id: "leg-extension",
          name: "Leg Extension",
          muscleGroup: "Quadriceps",
          targetSets: 3,
          lastWeight: 140,
          lastReps: [15, 12, 10]
        },
        {
          id: "dips",
          name: "Dips",
          muscleGroup: "Triceps, Chest",
          targetSets: 3,
          lastWeight: 0,
          lastReps: [12, 10, 8]
        },
        {
          id: "bulgarian-split-squats",
          name: "Bulgarian Split Squats",
          muscleGroup: "Quadriceps, Glutes",
          targetSets: 3,
          lastWeight: 40,
          lastReps: [12, 10, 8]
        },
        {
          id: "tricep-pushdowns",
          name: "Tricep Pushdowns",
          muscleGroup: "Triceps",
          targetSets: 3,
          lastWeight: 80,
          lastReps: [15, 12, 10]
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
          id: "deadlifts",
          name: "Deadlifts",
          muscleGroup: "Back, Hamstrings, Glutes",
          targetSets: 4,
          lastWeight: 225,
          lastReps: [8, 6, 5, 3]
        },
        {
          id: "pull-ups",
          name: "Pull-ups",
          muscleGroup: "Lats, Biceps",
          targetSets: 4,
          lastWeight: 0,
          lastReps: [10, 8, 6, 5]
        },
        {
          id: "romanian-deadlifts",
          name: "Romanian Deadlifts",
          muscleGroup: "Hamstrings, Glutes",
          targetSets: 4,
          lastWeight: 185,
          lastReps: [12, 10, 8, 6]
        },
        {
          id: "seated-cable-row",
          name: "Seated Cable Row",
          muscleGroup: "Mid Back, Rear Delts",
          targetSets: 3,
          lastWeight: 120,
          lastReps: [12, 10, 8]
        },
        {
          id: "leg-curls",
          name: "Leg Curls",
          muscleGroup: "Hamstrings",
          targetSets: 3,
          lastWeight: 90,
          lastReps: [15, 12, 10]
        },
        {
          id: "lat-pulldowns",
          name: "Lat Pulldowns",
          muscleGroup: "Lats, Biceps",
          targetSets: 3,
          lastWeight: 140,
          lastReps: [12, 10, 8]
        },
        {
          id: "face-pulls",
          name: "Face Pulls",
          muscleGroup: "Rear Delts, Traps",
          targetSets: 3,
          lastWeight: 60,
          lastReps: [15, 12, 10]
        },
        {
          id: "hammer-curls",
          name: "Hammer Curls",
          muscleGroup: "Biceps, Forearms",
          targetSets: 3,
          lastWeight: 35,
          lastReps: [12, 10, 8]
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
          id: "lateral-raises",
          name: "Lateral Raises",
          muscleGroup: "Side Delts",
          targetSets: 4,
          lastWeight: 25,
          lastReps: [15, 12, 10, 8]
        },
        {
          id: "barbell-curls",
          name: "Barbell Curls",
          muscleGroup: "Biceps",
          targetSets: 4,
          lastWeight: 65,
          lastReps: [12, 10, 8, 6]
        },
        {
          id: "rear-delt-flyes",
          name: "Rear Delt Flyes",
          muscleGroup: "Rear Delts",
          targetSets: 4,
          lastWeight: 20,
          lastReps: [15, 12, 10, 8]
        },
        {
          id: "close-grip-bench",
          name: "Close Grip Bench Press",
          muscleGroup: "Triceps, Chest",
          targetSets: 4,
          lastWeight: 155,
          lastReps: [10, 8, 6, 5]
        },
        {
          id: "front-raises",
          name: "Front Raises",
          muscleGroup: "Front Delts",
          targetSets: 3,
          lastWeight: 20,
          lastReps: [12, 10, 8]
        },
        {
          id: "preacher-curls",
          name: "Preacher Curls",
          muscleGroup: "Biceps",
          targetSets: 3,
          lastWeight: 45,
          lastReps: [12, 10, 8]
        },
        {
          id: "upright-rows",
          name: "Upright Rows",
          muscleGroup: "Traps, Side Delts",
          targetSets: 3,
          lastWeight: 65,
          lastReps: [12, 10, 8]
        },
        {
          id: "overhead-tricep-extension",
          name: "Overhead Tricep Extension",
          muscleGroup: "Triceps",
          targetSets: 3,
          lastWeight: 50,
          lastReps: [12, 10, 8]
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
