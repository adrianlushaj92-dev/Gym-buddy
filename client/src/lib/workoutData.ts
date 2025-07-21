import type { Exercise, SessionExercise, WorkoutSet } from "@shared/schema";

export function createSessionExerciseFromExercise(exercise: Exercise): SessionExercise {
  const sets: WorkoutSet[] = [];
  
  for (let i = 1; i <= exercise.targetSets; i++) {
    sets.push({
      setNumber: i,
      weight: exercise.lastWeight || 0,
      reps: 0,
      completed: false
    });
  }

  return {
    id: exercise.id,
    name: exercise.name,
    muscleGroup: exercise.muscleGroup,
    sets,
    completed: false
  };
}

export function calculateWorkoutProgress(exercises: SessionExercise[]): {
  completedExercises: number;
  totalExercises: number;
  completedSets: number;
  totalSets: number;
  percentage: number;
} {
  const totalExercises = exercises.length;
  const completedExercises = exercises.filter(ex => ex.completed).length;
  
  const totalSets = exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const completedSets = exercises.reduce((acc, ex) => 
    acc + ex.sets.filter(set => set.completed).length, 0);

  const percentage = totalExercises > 0 ? (completedExercises / totalExercises) * 100 : 0;

  return {
    completedExercises,
    totalExercises,
    completedSets,
    totalSets,
    percentage
  };
}

export function calculateTotalVolume(exercises: SessionExercise[]): number {
  return exercises.reduce((total, exercise) => {
    return total + exercise.sets.reduce((exerciseTotal, set) => {
      return set.completed ? exerciseTotal + (set.weight * set.reps) : exerciseTotal;
    }, 0);
  }, 0);
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

export function formatTimer(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}
