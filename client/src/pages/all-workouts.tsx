import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { WorkoutPreview } from "@/components/WorkoutPreview";
import { BottomNavigation } from "@/components/BottomNavigation";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { WorkoutWithDays, UserSettings } from "@shared/schema";

export default function AllWorkoutsPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Fetch workouts
  const { data: workouts, isLoading } = useQuery<WorkoutWithDays[]>({
    queryKey: ['/api/workouts']
  });

  // Fetch user settings for maxDays
  const { data: userSettings } = useQuery<UserSettings>({
    queryKey: ['/api/user-settings']
  });

  const maxDays = userSettings?.maxDays || 3;

  // Delete workout mutation
  const deleteWorkoutMutation = useMutation({
    mutationFn: async (workoutId: number) => {
      const response = await fetch(`/api/workouts/${workoutId}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        throw new Error('Failed to delete workout');
      }
      return response.json();
    },
    onSuccess: (_, workoutId) => {
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      const workout = workouts?.find(w => w.id === workoutId);
      toast({
        title: "Workout Deleted",
        description: `"${workout?.name}" has been deleted`
      });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Something went wrong while deleting the workout."
      });
    }
  });

  // Assign workout to day mutation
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

  // Add training day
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
    onSuccess: (settings) => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-settings'] });
      toast({
        title: "Day Added",
        description: `Day ${settings.maxDays} has been added`
      });
    },
    onError: () => {
      toast({
        title: "Add Day Failed",
        description: "Something went wrong while adding the training day."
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading workouts...</div>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background gym-buddy-bg">
      <div className="container mx-auto px-4 py-6 pb-20">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">All Workouts</h1>
            <p className="text-muted-foreground">{workouts?.length || 0} workouts available</p>
          </div>
          <Button
            onClick={() => setLocation("/create-workout")}
            className="bg-primary hover:bg-primary/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Workout
          </Button>
        </div>

        {/* Training Days Management */}
        <div className="bg-card rounded-xl p-4 border border-border mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-card-foreground">Training Days</h3>
              <p className="text-sm text-muted-foreground">{maxDays} days available</p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => addDayMutation.mutate()}
                size="sm"
                variant="outline"
                disabled={addDayMutation.isPending}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Day {maxDays + 1}
              </Button>
              {maxDays > 1 && (
                <Button
                  onClick={() => deleteTrainingDayMutation.mutate(maxDays)}
                  size="sm"
                  variant="outline"
                  disabled={deleteTrainingDayMutation.isPending}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete Day {maxDays}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Workouts List */}
        <div className="space-y-4">
          {workouts && workouts.length > 0 ? (
            workouts
              .sort((a, b) => a.id - b.id)
              .map(workout => (
                <WorkoutPreview 
                  key={workout.id} 
                  workout={workout}
                  onDeleteWorkout={deleteWorkoutMutation.mutate}
                  onMoveWorkout={(workoutId, newDay) => assignWorkoutToDayMutation.mutate({ workoutId, newDay })}
                  onRemoveFromDay={(workoutId, day) => removeWorkoutFromDayMutation.mutate({ workoutId, day })}
                  isDeleting={deleteWorkoutMutation.isPending}
                  isUpdating={assignWorkoutToDayMutation.isPending}
                  canDelete={workout.id > 4} // Only allow deleting custom workouts
                  canMove={true}
                  maxDays={maxDays}
                />
              ))
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No workouts created yet</p>
              <Button
                onClick={() => setLocation("/create-workout")}
                className="bg-primary hover:bg-primary/90"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Workout
              </Button>
            </div>
          )}
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}