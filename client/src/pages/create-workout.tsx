import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Plus, X, Trash2, Save, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import type { Exercise } from "@shared/schema";

// Exercise database with muscle groups
const EXERCISE_DATABASE = [
  // Chest
  { name: "Bench Press", muscleGroup: "Chest" },
  { name: "Incline Bench Press", muscleGroup: "Chest" },
  { name: "Decline Bench Press", muscleGroup: "Chest" },
  { name: "Dumbbell Chest Press", muscleGroup: "Chest" },
  { name: "Incline Dumbbell Press", muscleGroup: "Chest" },
  { name: "Dumbbell Flyes", muscleGroup: "Chest" },
  { name: "Cable Flyes", muscleGroup: "Chest" },
  { name: "Push-ups", muscleGroup: "Chest" },
  { name: "Dips", muscleGroup: "Chest" },
  
  // Back
  { name: "Pull-ups", muscleGroup: "Back" },
  { name: "Chin-ups", muscleGroup: "Back" },
  { name: "Barbell Rows", muscleGroup: "Back" },
  { name: "Dumbbell Rows", muscleGroup: "Back" },
  { name: "T-Bar Rows", muscleGroup: "Back" },
  { name: "Cable Rows", muscleGroup: "Back" },
  { name: "Lat Pulldowns", muscleGroup: "Back" },
  { name: "Deadlifts", muscleGroup: "Back" },
  { name: "Romanian Deadlifts", muscleGroup: "Back" },
  
  // Shoulders
  { name: "Overhead Press", muscleGroup: "Shoulders" },
  { name: "Dumbbell Shoulder Press", muscleGroup: "Shoulders" },
  { name: "Lateral Raises", muscleGroup: "Shoulders" },
  { name: "Rear Delt Flyes", muscleGroup: "Shoulders" },
  { name: "Front Raises", muscleGroup: "Shoulders" },
  { name: "Arnold Press", muscleGroup: "Shoulders" },
  { name: "Upright Rows", muscleGroup: "Shoulders" },
  
  // Arms
  { name: "Barbell Curls", muscleGroup: "Arms" },
  { name: "Dumbbell Curls", muscleGroup: "Arms" },
  { name: "Hammer Curls", muscleGroup: "Arms" },
  { name: "Tricep Dips", muscleGroup: "Arms" },
  { name: "Close Grip Bench", muscleGroup: "Arms" },
  { name: "Tricep Extensions", muscleGroup: "Arms" },
  { name: "Cable Curls", muscleGroup: "Arms" },
  { name: "Preacher Curls", muscleGroup: "Arms" },
  
  // Legs
  { name: "Squats", muscleGroup: "Legs" },
  { name: "Leg Press", muscleGroup: "Legs" },
  { name: "Lunges", muscleGroup: "Legs" },
  { name: "Leg Extensions", muscleGroup: "Legs" },
  { name: "Leg Curls", muscleGroup: "Legs" },
  { name: "Calf Raises", muscleGroup: "Legs" },
  { name: "Bulgarian Split Squats", muscleGroup: "Legs" },
  { name: "Hip Thrusts", muscleGroup: "Legs" },
];

const MUSCLE_GROUPS = ["Chest", "Back", "Shoulders", "Arms", "Legs"];

export default function CreateWorkoutPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  
  // Fetch user settings for maxDays
  const { data: userSettings } = useQuery({
    queryKey: ['/api/user-settings']
  });
  
  const maxDays = userSettings?.maxDays || 3;
  
  // Workout form state
  const [workoutName, setWorkoutName] = useState("");
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  
  // Exercise selection state
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState<string>("");
  const [customExerciseName, setCustomExerciseName] = useState("");
  const [selectedSets, setSelectedSets] = useState(3);

  // Filter exercises by muscle group
  const filteredExercises = selectedMuscleGroup && selectedMuscleGroup !== "all"
    ? EXERCISE_DATABASE.filter(ex => ex.muscleGroup === selectedMuscleGroup)
    : EXERCISE_DATABASE;

  // Add exercise to workout
  const addExercise = (exerciseName: string, muscleGroup: string) => {
    const newExercise: Exercise = {
      id: `exercise_${Date.now()}_${Math.random()}`,
      name: exerciseName,
      muscleGroup: muscleGroup,
      targetSets: selectedSets,
      lastWeight: undefined,
      lastReps: undefined
    };

    setExercises(prev => [...prev, newExercise]);
    
    // Reset form
    setCustomExerciseName("");
    setSelectedSets(3);
    setShowExerciseSelector(false);
    
    toast({
      title: "Exercise Added",
      description: `${exerciseName} added with ${selectedSets} sets`
    });
  };

  // Add custom exercise
  const addCustomExercise = () => {
    if (!customExerciseName.trim()) {
      toast({
        title: "Missing Exercise Name",
        description: "Please enter an exercise name"
      });
      return;
    }

    if (!selectedMuscleGroup || selectedMuscleGroup === "all") {
      toast({
        title: "Select Muscle Group",
        description: "Please select a specific muscle group for your custom exercise"
      });
      return;
    }

    addExercise(customExerciseName.trim(), selectedMuscleGroup);
  };

  // Remove exercise
  const removeExercise = (exerciseId: string) => {
    setExercises(prev => prev.filter(ex => ex.id !== exerciseId));
  };

  // Update exercise sets
  const updateExerciseSets = (exerciseId: string, sets: number) => {
    setExercises(prev => prev.map(ex => 
      ex.id === exerciseId ? { ...ex, targetSets: sets } : ex
    ));
  };

  // Create workout
  const createWorkout = async () => {
    if (!workoutName.trim()) {
      toast({
        title: "Missing Workout Name",
        description: "Please enter a name for your workout"
      });
      return;
    }

    if (!selectedDay) {
      toast({
        title: "Missing Day Selection",
        description: "Please select a day for your workout"
      });
      return;
    }

    if (exercises.length === 0) {
      toast({
        title: "No Exercises Added",
        description: "Please add at least one exercise to your workout"
      });
      return;
    }

    setIsCreating(true);

    try {
      const response = await fetch("/api/workouts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: workoutName,
          day: selectedDay,
          exercises: exercises
        })
      });
      
      if (!response.ok) {
        throw new Error("Failed to create workout");
      }

      toast({
        title: "Workout Created! 🎉",
        description: `${workoutName} has been added to Day ${selectedDay}`
      });

      setLocation("/");
    } catch (error) {
      toast({
        title: "Error Creating Workout",
        description: "Something went wrong. Please try again."
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background gym-buddy-bg">
      {/* Header */}
      <div className="bg-card shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/")}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h1 className="text-xl font-bold text-card-foreground">Create Workout</h1>
            </div>
            <Button
              onClick={createWorkout}
              disabled={isCreating}
              className="bg-primary hover:bg-primary/90"
            >
              <Save className="w-4 h-4 mr-2" />
              {isCreating ? "Creating..." : "Save Workout"}
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Workout Details */}
        <Card>
          <CardHeader>
            <CardTitle>Workout Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="workout-name">Workout Name</Label>
              <Input
                id="workout-name"
                value={workoutName}
                onChange={(e) => setWorkoutName(e.target.value)}
                placeholder="e.g., Upper Body Power"
                className="mt-1"
              />
            </div>

            <div>
              <Label>Training Day</Label>
              <div className="grid grid-cols-1 gap-2 mt-2">
                {Array.from({ length: maxDays }, (_, i) => {
                  const day = i + 1;
                  const defaultNames = {
                    1: "Day 1 - Push + Quads",
                    2: "Day 2 - Pull + Hamstrings", 
                    3: "Day 3 - Shoulders + Arms"
                  };
                  const name = defaultNames[day as keyof typeof defaultNames] || `Day ${day}`;
                  
                  return (
                    <Button
                      key={day}
                      variant={selectedDay === day ? "default" : "outline"}
                      onClick={() => setSelectedDay(day)}
                      className="w-full text-left justify-start"
                    >
                      {name}
                    </Button>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                You can move workouts to different days later using the workout menu
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Exercise List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Exercises ({exercises.length})</CardTitle>
              <Button
                onClick={() => setShowExerciseSelector(true)}
                size="sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Exercise
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {exercises.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No exercises added yet</p>
                <p className="text-sm">Click "Add Exercise" to get started</p>
              </div>
            ) : (
              <div className="space-y-3">
                {exercises.map((exercise, index) => (
                  <div key={exercise.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">{index + 1}</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-card-foreground">{exercise.name}</h4>
                        <div className="flex items-center space-x-2">
                          <Badge variant="secondary" className="text-xs">
                            {exercise.muscleGroup}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {exercise.targetSets} sets
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Select 
                        value={exercise.targetSets.toString()} 
                        onValueChange={(value) => updateExerciseSets(exercise.id, parseInt(value))}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[1,2,3,4,5,6].map(sets => (
                            <SelectItem key={sets} value={sets.toString()}>
                              {sets} sets
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeExercise(exercise.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Exercise Selector Modal */}
        {showExerciseSelector && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md max-h-[80vh] overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle>Add Exercise</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowExerciseSelector(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Sets Selection */}
                <div>
                  <Label>Target Sets</Label>
                  <Select value={selectedSets.toString()} onValueChange={(value) => setSelectedSets(parseInt(value))}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1,2,3,4,5,6].map(sets => (
                        <SelectItem key={sets} value={sets.toString()}>
                          {sets} sets
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Muscle Group Filter */}
                <div>
                  <Label>Muscle Group</Label>
                  <Select value={selectedMuscleGroup} onValueChange={setSelectedMuscleGroup}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select muscle group" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Exercises</SelectItem>
                      {MUSCLE_GROUPS.map(group => (
                        <SelectItem key={group} value={group}>
                          {group}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Custom Exercise */}
                <div>
                  <Label>Custom Exercise</Label>
                  <div className="flex space-x-2 mt-1">
                    <Input
                      value={customExerciseName}
                      onChange={(e) => setCustomExerciseName(e.target.value)}
                      placeholder="Enter exercise name"
                    />
                    <Button
                      onClick={addCustomExercise}
                      disabled={!customExerciseName.trim() || !selectedMuscleGroup || selectedMuscleGroup === "all"}
                    >
                      Add
                    </Button>
                  </div>
                </div>

                {/* Exercise List */}
                <div className="max-h-64 overflow-y-auto">
                  <Label className="mb-2 block">Or Choose from Library</Label>
                  <div className="space-y-1">
                    {filteredExercises.map((exercise, index) => (
                      <Button
                        key={`${exercise.name}-${exercise.muscleGroup}-${index}`}
                        variant="ghost"
                        className="w-full justify-start h-auto p-2"
                        onClick={() => addExercise(exercise.name, exercise.muscleGroup)}
                      >
                        <div className="text-left">
                          <div className="font-medium">{exercise.name}</div>
                          <div className="text-xs text-muted-foreground">{exercise.muscleGroup}</div>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}