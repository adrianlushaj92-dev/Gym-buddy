import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { WorkoutHeader } from "@/components/WorkoutHeader";
import { WorkoutTabs } from "@/components/WorkoutTabs";
import { ExerciseCard } from "@/components/ExerciseCard";
import { SimpleRestTimer } from "@/components/SimpleRestTimer";
import { RestTimerSettings } from "@/components/RestTimerSettings";
import { BottomNavigation } from "@/components/BottomNavigation";
import { SwipeableWorkoutCard } from "@/components/SwipeableWorkoutCard";
import { WeekEditor } from "@/components/WeekEditor";
import { WorkoutPreview } from "@/components/WorkoutPreview";
import { useWorkoutTimer } from "@/hooks/useTimer";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  createSessionExerciseFromExercise, 
  calculateWorkoutProgress, 
  calculateTotalVolume,
  formatDuration
} from "@/lib/workoutData";
import type { WorkoutWithDays, WorkoutSession, SessionExercise } from "@shared/schema";

export default function WorkoutPage() {
  const [, setLocation] = useLocation();
  const [activeDay, setActiveDay] = useState(1);
  const [currentSession, setCurrentSession] = useState<WorkoutSession | null>(null);
  const [sessionExercises, setSessionExercises] = useState<SessionExercise[]>([]);
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [restTimerDuration, setRestTimerDuration] = useState(90);
  const [restTimerAutoStart, setRestTimerAutoStart] = useState(true);
  const { duration, isActive, startWorkout, finishWorkout } = useWorkoutTimer();
  const { toast } = useToast();

  // Fetch workouts
  const { data: workouts } = useQuery<WorkoutWithDays[]>({
    queryKey: ['/api/workouts']
  });

  // Get workouts for current day (should only be one per day)
  const currentDayWorkouts = workouts?.filter(w => w.assignedDays.includes(activeDay)) || [];
  const currentWorkout = currentDayWorkouts[0]; // Each day has exactly one workout

  // Fetch user settings
  const { data: userSettings, isLoading: isSettingsLoading } = useQuery({
    queryKey: ['/api/user-settings']
  });

  const maxDays = (userSettings as any)?.maxDays || 3;
  
  // Update rest timer duration and auto-start when settings change
  useEffect(() => {
    if ((userSettings as any)?.restDuration) {
      setRestTimerDuration((userSettings as any).restDuration);
    }
    if ((userSettings as any)?.autoStartRest !== undefined) {
      setRestTimerAutoStart((userSettings as any).autoStartRest);
    }
  }, [userSettings]);

  // Fetch in-progress sessions for swipe-to-delete
  const { data: inProgressSessions } = useQuery<WorkoutSession[]>({
    queryKey: ['/api/workout-sessions'],
    enabled: !currentSession // Only fetch when no current session
  });

  // Create workout session mutation
  const createSessionMutation = useMutation({
    mutationFn: async (workoutId: number) => {
      const sessionData = {
        workoutId,
        duration: 0,
        completed: false,
        exercises: currentWorkout?.exercises.map(createSessionExerciseFromExercise) || []
      };
      
      const response = await apiRequest('POST', '/api/workout-sessions', sessionData);
      return response.json();
    },
    onSuccess: (session: WorkoutSession) => {
      setCurrentSession(session);
      setSessionExercises(session.exercises);
      startWorkout();
      queryClient.invalidateQueries({ queryKey: ['/api/workout-sessions'] });
      toast({
        title: "Workout Started!",
        description: "Let's crush this session 💪"
      });
    }
  });

  // Update workout session mutation
  const updateSessionMutation = useMutation({
    mutationFn: async (sessionData: Partial<WorkoutSession>) => {
      if (!currentSession) return;
      
      const response = await apiRequest('PUT', `/api/workout-sessions/${currentSession.id}`, sessionData);
      return response.json();
    },
    onSuccess: (session: WorkoutSession) => {
      setCurrentSession(session);
      queryClient.invalidateQueries({ queryKey: ['/api/workout-sessions'] });
    }
  });

  // Delete workout session mutation
  const deleteSessionMutation = useMutation({
    mutationFn: async (sessionId: number) => {
      const response = await apiRequest('DELETE', `/api/workout-sessions/${sessionId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/workout-sessions'] });
      toast({
        title: "Workout Deleted",
        description: "The workout session has been removed"
      });
    }
  });

  // Initialize workout session
  const startNewWorkout = () => {
    if (!currentWorkout) return;
    createSessionMutation.mutate(currentWorkout.id);
  };

  // Handle set completion
  const handleSetComplete = (exerciseId: string, setIndex: number) => {
    let updatedExercises: SessionExercise[] = [];
    
    setSessionExercises(prev => {
      const updated = prev.map(exercise => {
        if (exercise.id === exerciseId) {
          const updatedSets = exercise.sets.map((set, idx) => 
            idx === setIndex ? { ...set, completed: true } : set
          );
          
          const isExerciseComplete = updatedSets.every(set => set.completed);
          
          return {
            ...exercise,
            sets: updatedSets,
            completed: isExerciseComplete
          };
        }
        return exercise;
      });
      
      updatedExercises = updated;
      
      // Save to server
      updateSessionMutation.mutate({
        exercises: updated,
        duration: duration
      });
      
      return updated;
    });
    
    // Show rest timer after completing any set (based on user setting)
    if (restTimerAutoStart) {
      console.log('Setting showRestTimer to true');
      setShowRestTimer(true);
    }
  };

  // Handle set update
  const handleSetUpdate = (exerciseId: string, setIndex: number, field: 'weight' | 'reps', value: number) => {
    setSessionExercises(prev => {
      const updated = prev.map(exercise => {
        if (exercise.id === exerciseId) {
          const updatedSets = exercise.sets.map((set, idx) => 
            idx === setIndex ? { ...set, [field]: value } : set
          );
          
          return {
            ...exercise,
            sets: updatedSets
          };
        }
        return exercise;
      });
      
      // Debounced save to server
      setTimeout(() => {
        updateSessionMutation.mutate({
          exercises: updated,
          duration: duration
        });
      }, 500);
      
      return updated;
    });
  };

  // Handle add drop set
  const handleAddDropSet = (exerciseId: string) => {
    setSessionExercises(prev => {
      const updated = prev.map(exercise => {
        if (exercise.id === exerciseId) {
          const newDropSet = {
            setNumber: exercise.sets.length + 1,
            weight: 0, // Start with empty weight
            reps: 0,
            completed: false
          };
          
          return {
            ...exercise,
            sets: [...exercise.sets, newDropSet]
          };
        }
        return exercise;
      });
      
      // Save to server immediately
      updateSessionMutation.mutate({
        exercises: updated,
        duration: duration
      });
      
      return updated;
    });
  };

  // Handle exercise change
  const handleExerciseChange = (exerciseId: string, newExercise: any) => {
    setSessionExercises(prev => {
      const updated = prev.map(exercise => {
        if (exercise.id === exerciseId) {
          return {
            ...exercise,
            id: newExercise.id,
            name: newExercise.name,
            muscleGroup: newExercise.muscleGroup,
            // Keep existing sets but reset them if needed
            sets: exercise.sets.map(set => ({
              ...set,
              weight: 0,
              reps: 0,
              completed: false
            }))
          };
        }
        return exercise;
      });
      
      // Save to server immediately
      updateSessionMutation.mutate({
        exercises: updated,
        duration: duration
      });
      
      return updated;
    });
  };

  // Comprehensive exercise library with all common gym exercises
  const getAllAvailableExercises = () => {
    // Start with exercises from existing workouts
    const workoutExercises: any[] = [];
    if (workouts) {
      workouts.forEach(workout => {
        workout.exercises.forEach(exercise => {
          if (!workoutExercises.find(ex => ex.id === exercise.id)) {
            workoutExercises.push(exercise);
          }
        });
      });
    }

    // Add comprehensive exercise library
    const exerciseLibrary = [
      // Chest
      { id: 'bench-press', name: 'Bench Press', muscleGroup: 'Chest' },
      { id: 'incline-bench-press', name: 'Incline Bench Press', muscleGroup: 'Chest' },
      { id: 'decline-bench-press', name: 'Decline Bench Press', muscleGroup: 'Chest' },
      { id: 'dumbbell-press', name: 'Dumbbell Press', muscleGroup: 'Chest' },
      { id: 'incline-dumbbell-press', name: 'Incline Dumbbell Press', muscleGroup: 'Chest' },
      { id: 'dumbbell-flyes', name: 'Dumbbell Flyes', muscleGroup: 'Chest' },
      { id: 'cable-crossovers', name: 'Cable Crossovers', muscleGroup: 'Chest' },
      { id: 'push-ups', name: 'Push-ups', muscleGroup: 'Chest' },
      { id: 'dips', name: 'Dips', muscleGroup: 'Chest' },
      
      // Back
      { id: 'deadlift', name: 'Deadlift', muscleGroup: 'Back' },
      { id: 'pull-ups', name: 'Pull-ups', muscleGroup: 'Back' },
      { id: 'chin-ups', name: 'Chin-ups', muscleGroup: 'Back' },
      { id: 'bent-over-row', name: 'Bent-over Row', muscleGroup: 'Back' },
      { id: 'barbell-row', name: 'Barbell Row', muscleGroup: 'Back' },
      { id: 'dumbbell-row', name: 'Dumbbell Row', muscleGroup: 'Back' },
      { id: 'lat-pulldown', name: 'Lat Pulldown', muscleGroup: 'Back' },
      { id: 'seated-cable-row', name: 'Seated Cable Row', muscleGroup: 'Back' },
      { id: 't-bar-row', name: 'T-Bar Row', muscleGroup: 'Back' },
      
      // Shoulders
      { id: 'overhead-press', name: 'Overhead Press', muscleGroup: 'Shoulders' },
      { id: 'military-press', name: 'Military Press', muscleGroup: 'Shoulders' },
      { id: 'dumbbell-shoulder-press', name: 'Dumbbell Shoulder Press', muscleGroup: 'Shoulders' },
      { id: 'lateral-raises', name: 'Lateral Raises', muscleGroup: 'Shoulders' },
      { id: 'front-raises', name: 'Front Raises', muscleGroup: 'Shoulders' },
      { id: 'rear-delt-flyes', name: 'Rear Delt Flyes', muscleGroup: 'Shoulders' },
      { id: 'upright-rows', name: 'Upright Rows', muscleGroup: 'Shoulders' },
      { id: 'arnold-press', name: 'Arnold Press', muscleGroup: 'Shoulders' },
      
      // Legs
      { id: 'squat', name: 'Squat', muscleGroup: 'Legs' },
      { id: 'front-squat', name: 'Front Squat', muscleGroup: 'Legs' },
      { id: 'leg-press', name: 'Leg Press', muscleGroup: 'Legs' },
      { id: 'lunges', name: 'Lunges', muscleGroup: 'Legs' },
      { id: 'bulgarian-split-squats', name: 'Bulgarian Split Squats', muscleGroup: 'Legs' },
      { id: 'leg-extension', name: 'Leg Extension', muscleGroup: 'Legs' },
      { id: 'leg-curl', name: 'Leg Curl', muscleGroup: 'Legs' },
      { id: 'romanian-deadlift', name: 'Romanian Deadlift', muscleGroup: 'Legs' },
      { id: 'stiff-leg-deadlift', name: 'Stiff Leg Deadlift', muscleGroup: 'Legs' },
      { id: 'calf-raises', name: 'Calf Raises', muscleGroup: 'Legs' },
      
      // Arms
      { id: 'bicep-curls', name: 'Bicep Curls', muscleGroup: 'Arms' },
      { id: 'hammer-curls', name: 'Hammer Curls', muscleGroup: 'Arms' },
      { id: 'preacher-curls', name: 'Preacher Curls', muscleGroup: 'Arms' },
      { id: 'cable-curls', name: 'Cable Curls', muscleGroup: 'Arms' },
      { id: 'tricep-dips', name: 'Tricep Dips', muscleGroup: 'Arms' },
      { id: 'tricep-pushdowns', name: 'Tricep Pushdowns', muscleGroup: 'Arms' },
      { id: 'overhead-tricep-extension', name: 'Overhead Tricep Extension', muscleGroup: 'Arms' },
      { id: 'close-grip-bench-press', name: 'Close Grip Bench Press', muscleGroup: 'Arms' },
      { id: 'diamond-push-ups', name: 'Diamond Push-ups', muscleGroup: 'Arms' },
      
      // Core
      { id: 'plank', name: 'Plank', muscleGroup: 'Core' },
      { id: 'crunches', name: 'Crunches', muscleGroup: 'Core' },
      { id: 'sit-ups', name: 'Sit-ups', muscleGroup: 'Core' },
      { id: 'russian-twists', name: 'Russian Twists', muscleGroup: 'Core' },
      { id: 'leg-raises', name: 'Leg Raises', muscleGroup: 'Core' },
      { id: 'mountain-climbers', name: 'Mountain Climbers', muscleGroup: 'Core' },
      { id: 'bicycle-crunches', name: 'Bicycle Crunches', muscleGroup: 'Core' },
      { id: 'dead-bug', name: 'Dead Bug', muscleGroup: 'Core' },
    ];

    // Combine and deduplicate
    const allExercises = [...workoutExercises];
    exerciseLibrary.forEach(exercise => {
      if (!allExercises.find(ex => ex.id === exercise.id)) {
        allExercises.push(exercise);
      }
    });

    return allExercises.sort((a, b) => a.name.localeCompare(b.name));
  };

  // Finish workout
  const handleFinishWorkout = () => {
    if (!currentSession) return;
    
    const finalDuration = finishWorkout();
    const isFullyCompleted = sessionExercises.every(ex => ex.completed);
    
    updateSessionMutation.mutate({
      exercises: sessionExercises,
      duration: finalDuration,
      completed: true // Always mark as completed when user finishes
    }, {
      onSuccess: () => {
        // Reset session state after successful update
        setCurrentSession(null);
        setSessionExercises([]);
        
        // Invalidate queries to refresh all data
        queryClient.invalidateQueries({ queryKey: ['/api/workout-sessions'] });
        
        // Auto-advance to next day
        const nextDay = activeDay >= maxDays ? 1 : activeDay + 1;
        setActiveDay(nextDay);
        
        toast({
          title: isFullyCompleted ? "Workout Complete! 🎉" : "Workout Finished",
          description: isFullyCompleted 
            ? `Great job! Moving to Day ${nextDay} workout`
            : `Workout saved! Ready for Day ${nextDay}`
        });
      }
    });
  };

  // Calculate progress
  const progress = calculateWorkoutProgress(sessionExercises);
  const totalVolume = calculateTotalVolume(sessionExercises);

  // Determine which exercises are unlocked (sequential unlock)
  const getUnlockedExercises = () => {
    const unlocked = new Set<string>();
    
    for (let i = 0; i < sessionExercises.length; i++) {
      const exercise = sessionExercises[i];
      
      if (i === 0) {
        unlocked.add(exercise.id);
      } else {
        const previousExercise = sessionExercises[i - 1];
        if (previousExercise.completed) {
          unlocked.add(exercise.id);
        }
      }
    }
    
    return unlocked;
  };

  // Start workout from preview
  const startWorkoutFromPreview = (workoutId: number) => {
    const workout = workouts?.find(w => w.id === workoutId);
    if (!workout) return;
    
    // Switch to the workout's day
    setActiveDay(workout.assignedDays[0] || 1);
    
    // Start the workout
    createSessionMutation.mutate(workoutId);
  };

  // Delete workout mutation
  const deleteWorkoutMutation = useMutation({
    mutationFn: async (workoutId: number) => {
      const response = await fetch(`/api/workouts/${workoutId}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        throw new Error('Failed to delete workout');
      }
    },
    onSuccess: () => {
      // Invalidate workouts query to refresh the list
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      toast({
        title: "Workout Deleted",
        description: "The workout has been successfully deleted."
      });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Something went wrong while deleting the workout."
      });
    }
  });

  // Assign workout to additional day
  const assignWorkoutToDayMutation = useMutation({
    mutationFn: async ({ workoutId, newDay }: { workoutId: number, newDay: number }) => {
      const response = await fetch(`/api/workouts/${workoutId}/assign-day`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ day: newDay })
      });
      if (!response.ok) {
        throw new Error('Failed to assign workout to day');
      }
      return response.json();
    },
    onSuccess: (assignment) => {
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      const workout = workouts?.find(w => w.id === assignment.workoutId);
      toast({
        title: "Workout Assigned",
        description: `"${workout?.name}" is now assigned to Day ${assignment.day}`
      });
    },
    onError: () => {
      toast({
        title: "Assignment Failed",
        description: "Something went wrong while assigning the workout."
      });
    }
  });

  // Remove workout from specific day
  const removeWorkoutFromDayMutation = useMutation({
    mutationFn: async ({ workoutId, day }: { workoutId: number, day: number }) => {
      const response = await fetch(`/api/workouts/${workoutId}/day/${day}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        throw new Error('Failed to remove workout from day');
      }
      return response.json();
    },
    onSuccess: (_, { workoutId, day }) => {
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user-settings'] });
      const workout = workouts?.find(w => w.id === workoutId);
      toast({
        title: "Workout Removed",
        description: `"${workout?.name}" removed from Day ${day}`
      });
    },
    onError: () => {
      toast({
        title: "Remove Failed",
        description: "Something went wrong while removing the workout."
      });
    }
  });

  // Delete training day
  const deleteTrainingDayMutation = useMutation({
    mutationFn: async (day: number) => {
      const response = await fetch(`/api/training-day/${day}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        throw new Error('Failed to delete training day');
      }
      return response.json();
    },
    onSuccess: (settings, day) => {
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user-settings'] });
      // Switch to Day 1 if we deleted the current active day
      if (activeDay >= settings.maxDays + 1) {
        setActiveDay(1);
      }
      toast({
        title: "Training Day Deleted",
        description: `Day ${day} has been removed`
      });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Cannot delete the last remaining training day."
      });
    }
  });

  // Add training day mutation
  const addDayMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/add-training-day', {
        method: 'POST'
      });
      if (!response.ok) {
        throw new Error('Failed to add training day');
      }
      return response.json();
    },
    onSuccess: () => {
      // Invalidate user settings query to refresh maxDays
      queryClient.invalidateQueries({ queryKey: ['/api/user-settings'] });
      toast({
        title: "Training Day Added",
        description: `Day ${((userSettings as any)?.maxDays || 3) + 1} is now available for workouts`
      });
    },
    onError: () => {
      toast({
        title: "Add Day Failed",
        description: "Something went wrong while adding a new training day."
      });
    }
  });

  const unlockedExercises = getUnlockedExercises();

  if (!workouts) {
    return <div className="flex items-center justify-center min-h-screen">Loading workouts...</div>;
  }

  return (
    <div className="min-h-screen bg-hero">
      <WorkoutHeader 
        duration={duration}
        onSettingsClick={() => {}}
      />
      
      {/* Add Rest Timer Settings in header area - Only show during active workout */}
      {currentSession && (
        <div className="glass-light border-b border-border/10">
          <div className="container mx-auto px-4 py-3">
            <div className="flex justify-end">
              <RestTimerSettings />
            </div>
          </div>
        </div>
      )}
      
      <WorkoutTabs
        activeDay={activeDay}
        onDaySelect={setActiveDay}
        workouts={workouts}
        maxDays={maxDays}
      />

      {/* Workout Progress */}
      <div className="glass-light shadow-soft border-b border-border/20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-muted-foreground font-medium">Today's Progress:</span>
              <div className="flex items-center space-x-3">
                <div className="w-32 bg-muted/60 rounded-full h-3 shadow-inner">
                  <div 
                    className="bg-gradient-warm h-3 rounded-full transition-all shadow-sm"
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
                <span className="font-bold text-primary text-sm">
                  {progress.completedExercises}/{progress.totalExercises} exercises
                </span>
              </div>
            </div>
            <div className="text-muted-foreground font-semibold">{formatDuration(duration)}</div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-6 py-8 pb-28">
        {/* Modern Card Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Main Workout Card */}
          {currentWorkout && (
            <div className="col-span-full lg:col-span-3 bg-gradient-purple rounded-3xl p-10 border border-border/10 shadow-soft backdrop-blur-sm">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-10 space-y-6 lg:space-y-0">
                <div className="flex-1">
                  <h1 className="text-4xl lg:text-5xl font-black text-foreground mb-4 leading-tight">{currentWorkout.name}</h1>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="bg-gradient-warm text-white px-4 py-2 rounded-2xl text-sm font-bold shadow-soft">
                      Day {currentWorkout.assignedDays[0] || 1}
                    </span>
                    <WeekEditor />
                    <RestTimerSettings />
                  </div>
                </div>
                <div className="text-center lg:text-right bg-card/80 backdrop-blur-sm rounded-2xl p-4 border border-border/20 shadow-soft flex-shrink-0">
                  <div className="text-2xl font-black text-primary">
                    {currentWorkout.exercises[0]?.lastWeight || 0}
                  </div>
                  <div className="text-xs text-muted-foreground font-semibold">kg last session</div>
                </div>
              </div>
              
              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-6">
                <div className="bg-card/60 backdrop-blur-md rounded-2xl p-6 border border-border/20 shadow-soft">
                  <div className="text-4xl font-black text-primary mb-2">{progress.completedExercises}</div>
                  <div className="text-sm text-muted-foreground font-semibold">Exercises Done</div>
                </div>
                <div className="bg-card/60 backdrop-blur-md rounded-2xl p-6 border border-border/20 shadow-soft">
                  <div className="text-4xl font-black text-primary mb-2">{progress.completedSets}</div>
                  <div className="text-sm text-muted-foreground font-semibold">Sets Complete</div>
                </div>
                <div className="bg-card/60 backdrop-blur-md rounded-2xl p-6 border border-border/20 shadow-soft">
                  <div className="text-4xl font-black text-primary mb-2">{totalVolume.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground font-semibold">Total Volume</div>
                </div>
              </div>

              {!currentSession && (
                <div className="mt-8 relative">
                  <Button 
                    onClick={() => createSessionMutation.mutate(currentWorkout.id)}
                    className="w-full bg-gradient-to-r from-accent via-accent/80 to-accent hover:from-accent/80 hover:via-accent hover:to-accent/80 text-black font-black py-8 text-2xl rounded-3xl shadow-elevated border-0 transition-all duration-500 hover:scale-105 hover:shadow-glow relative overflow-hidden group"
                    disabled={createSessionMutation.isPending}
                  >
                    {/* Animated gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 -skew-x-12 group-hover:animate-pulse" />
                    
                    <span className="relative z-10 drop-shadow-lg">
                      {createSessionMutation.isPending ? "Starting..." : "START WORKOUT"}
                    </span>
                  </Button>
                  
                  {/* Pulsing glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-accent via-accent/60 to-accent rounded-3xl blur-2xl opacity-60 -z-10 animate-pulse" />
                </div>
              )}
            </div>
          )}

          {/* In-Progress Workouts Section */}
          {!currentSession && inProgressSessions && inProgressSessions.filter(session => !session.completed).length > 0 && (
            <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
              <div className="p-4 border-b border-border">
                <h3 className="text-lg font-semibold text-card-foreground">In Progress</h3>
                <p className="text-sm text-muted-foreground">Swipe left to delete</p>
              </div>
              
              <div className="divide-y divide-border">
                {inProgressSessions
                  .filter(session => !session.completed)
                  .map(session => {
                    const workout = workouts?.find(w => w.id === session.workoutId);
                    if (!workout) return null;

                    const progress = calculateWorkoutProgress(session.exercises);
                    const volume = calculateTotalVolume(session.exercises);

                    return (
                      <SwipeableWorkoutCard
                        key={session.id}
                        onDelete={() => deleteSessionMutation.mutate(session.id)}
                        disabled={deleteSessionMutation.isPending}
                      >
                        <div 
                          className="p-4 hover:bg-accent/50 cursor-pointer transition-colors"
                          onClick={() => {
                            setCurrentSession(session);
                            setSessionExercises(session.exercises);
                            startWorkout();
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium text-card-foreground">{workout.name}</h4>
                                <span className="text-sm text-muted-foreground">
                                  {formatDuration(session.duration)}
                                </span>
                              </div>
                              
                              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                <span>{progress.completedExercises}/{progress.totalExercises} exercises</span>
                                <span>{progress.completedSets} sets</span>
                                <span>{volume.toLocaleString()} kg</span>
                              </div>
                              
                              <div className="mt-2">
                                <div className="bg-muted rounded-full h-2">
                                  <div 
                                    className="bg-primary h-2 rounded-full transition-all"
                                    style={{ width: `${progress.percentage}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </SwipeableWorkoutCard>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Manage Workouts Link */}
          {!currentSession && (
            <div className="bg-card rounded-xl p-4 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-card-foreground">Manage Workouts</h3>
                  <p className="text-sm text-muted-foreground">View and organize all your workouts</p>
                </div>
                <Button
                  onClick={() => setLocation("/all-workouts")}
                  variant="outline"
                >
                  All Workouts
                </Button>
              </div>
            </div>
          )}

          {/* Today's Workout Details */}
          {!currentSession && currentWorkout && (
            <div className="bg-card rounded-xl p-4 border border-border">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-card-foreground">Today's Workout</h3>
                  <p className="text-sm text-muted-foreground">{currentWorkout.name}</p>
                </div>
                
                <div className="space-y-3">
                  {currentWorkout.exercises.map((exercise, index) => (
                    <div key={index} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div className="flex-1">
                        <p className="font-medium text-card-foreground">{exercise.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {exercise.muscleGroup}
                        </p>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {exercise.targetSets} sets
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="relative">
                  <Button
                    onClick={() => createSessionMutation.mutate(currentWorkout.id)}
                    disabled={createSessionMutation.isPending}
                    className="w-full bg-gradient-to-r from-accent via-accent/80 to-accent hover:from-accent/80 hover:via-accent hover:to-accent/80 text-black font-black py-8 text-2xl rounded-3xl shadow-elevated border-0 transition-all duration-500 hover:scale-105 hover:shadow-glow relative overflow-hidden group"
                  >
                    {/* Animated gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 -skew-x-12 group-hover:animate-pulse" />
                    
                    <span className="relative z-10 drop-shadow-lg">
                      {createSessionMutation.isPending ? "Starting..." : "START WORKOUT"}
                    </span>
                  </Button>
                  
                  {/* Pulsing glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-accent via-accent/60 to-accent rounded-3xl blur-2xl opacity-60 -z-10 animate-pulse" />
                </div>
              </div>
            </div>
          )}

          {/* Exercise Cards */}
          {sessionExercises.map((exercise, index) => (
            <ExerciseCard
              key={`exercise-${index}-${exercise.name.replace(/\s+/g, '-').toLowerCase()}`}
              exercise={exercise}
              isUnlocked={unlockedExercises.has(exercise.id)}
              onSetComplete={(setIndex) => handleSetComplete(exercise.id, setIndex)}
              onSetUpdate={(setIndex, field, value) => handleSetUpdate(exercise.id, setIndex, field, value)}
              onManualRestTimer={() => setShowRestTimer(true)}
              autoStartRest={restTimerAutoStart}
              onAddDropSet={handleAddDropSet}
              onExerciseChange={handleExerciseChange}
              availableExercises={getAllAvailableExercises()}
            />
          ))}

          {/* Finish Workout Button - only show during active session */}
          {currentSession && sessionExercises.length > 0 && (
            <div className="mt-8 pb-8">
              <Button
                onClick={handleFinishWorkout}
                className="w-full bg-success hover:bg-success/90 text-white font-semibold py-4 text-lg"
                size="lg"
              >
                Finish Workout
              </Button>
              <p className="text-center text-sm text-muted-foreground mt-2">
                Complete your workout and save to history
              </p>
            </div>
          )}
        </div>
      </main>

      <BottomNavigation />

      {/* Floating Action Button */}
      {currentSession && (
        <Button
          className="fixed bottom-20 right-6 w-14 h-14 rounded-full shadow-lg bg-secondary hover:bg-orange-600 transition-all transform hover:scale-105 z-30"
          onClick={handleFinishWorkout}
          size="sm"
        >
          <Check className="w-5 h-5" />
        </Button>
      )}

      {/* Rest Timer */}
      <SimpleRestTimer
        isOpen={showRestTimer}
        duration={restTimerDuration}
        onComplete={() => {
          console.log('Simple rest timer completed');
          setShowRestTimer(false);
        }}
      />
    </div>
  );
}
