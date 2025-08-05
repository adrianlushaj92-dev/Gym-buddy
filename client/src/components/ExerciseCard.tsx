import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Minus, Check, TrendingUp, Clock, Award, ChevronDown, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SessionExercise, WorkoutSet, PersonalBest } from "@shared/schema";
import { cn } from "@/lib/utils";

interface ExerciseCardProps {
  exercise: SessionExercise;
  isUnlocked: boolean;
  onSetComplete: (setIndex: number) => void;
  onSetUpdate: (setIndex: number, field: 'weight' | 'reps', value: number) => void;
  onManualRestTimer?: () => void;
  autoStartRest?: boolean;
  onAddDropSet?: (exerciseId: string) => void;
  onExerciseChange?: (exerciseId: string, newExercise: any) => void;
  availableExercises?: any[];
}

export function ExerciseCard({ exercise, isUnlocked, onSetComplete, onSetUpdate, onManualRestTimer, autoStartRest, onAddDropSet, onExerciseChange, availableExercises }: ExerciseCardProps) {
  const [activeSetIndex, setActiveSetIndex] = useState(() => {
    const firstIncompleteSet = exercise.sets.findIndex(set => !set.completed);
    return firstIncompleteSet !== -1 ? firstIncompleteSet : 0;
  });

  // Fetch personal bests to show PB for this exercise
  const { data: personalBests } = useQuery<PersonalBest[]>({
    queryKey: ['/api/personal-bests']
  });

  // Find the personal best for this specific exercise (match by exercise name)
  const exercisePB = personalBests?.find(pb => pb.exerciseName === exercise.name);
  const pbWeight = exercisePB?.maxWeight || 0;

  // Check if we're on the last regular set (not counting drop sets)
  // For drop sets, we'll assume the original set count is the minimum of sets length
  // Since exercises in sessions don't have targetSets, we'll use a different approach
  const originalSetCount = 3; // Most exercises have 3 sets by default
  const hasDropSets = exercise.sets.some((_, index) => index >= originalSetCount);
  const lastRegularSetIndex = Math.min(originalSetCount - 1, exercise.sets.length - 1);

  const lastPerformance = exercise.sets
    .filter(set => set.completed && set.reps > 0)
    .map(set => set.reps)
    .join(', ');

  const incrementValue = (setIndex: number, field: 'weight' | 'reps') => {
    const currentValue = exercise.sets[setIndex][field];
    const increment = field === 'weight' ? 2.5 : 1;
    const newValue = currentValue + increment;
    onSetUpdate(setIndex, field, field === 'weight' ? Math.round(newValue * 4) / 4 : newValue);
  };

  const decrementValue = (setIndex: number, field: 'weight' | 'reps') => {
    const currentValue = exercise.sets[setIndex][field];
    const decrement = field === 'weight' ? 2.5 : 1;
    const minValue = 0;
    const newValue = Math.max(minValue, currentValue - decrement);
    onSetUpdate(setIndex, field, field === 'weight' ? Math.round(newValue * 4) / 4 : newValue);
  };

  const handleSetComplete = (setIndex: number) => {
    onSetComplete(setIndex);
    // Move to next incomplete set
    const nextIncompleteSet = exercise.sets.findIndex((set, idx) => 
      idx > setIndex && !set.completed
    );
    if (nextIncompleteSet !== -1) {
      setActiveSetIndex(nextIncompleteSet);
    }
  };

  // Update active set index when new sets (drop sets) are added
  useEffect(() => {
    const firstIncompleteSet = exercise.sets.findIndex(set => !set.completed);
    if (firstIncompleteSet !== -1 && firstIncompleteSet !== activeSetIndex) {
      setActiveSetIndex(firstIncompleteSet);
    }
  }, [exercise.sets.length, activeSetIndex]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div 
              className={cn(
                "w-3 h-3 rounded-full",
                exercise.completed ? "bg-success" : "bg-gray-300"
              )}
            />
            <div className="flex-1">
              {/* Exercise Name with Change Option */}
              {onExerciseChange && availableExercises && availableExercises.length > 0 ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center space-x-2 text-left hover:bg-blue-50 rounded-lg p-2 transition-colors border-2 border-transparent hover:border-blue-200 w-full">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 flex items-center gap-1">
                          {exercise.name}
                          <span className="text-xs text-blue-600 font-normal">(click to change)</span>
                        </h3>
                        <p className="text-sm text-gray-600">{exercise.muscleGroup}</p>
                      </div>
                      <MoreHorizontal className="w-5 h-5 text-blue-500" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-80 max-h-96 overflow-y-auto">
                    <div className="p-2 text-xs text-gray-500 border-b">
                      Choose from {availableExercises.length} exercises:
                    </div>
                    {availableExercises.map((availableExercise) => (
                      <DropdownMenuItem
                        key={availableExercise.id}
                        onClick={() => onExerciseChange(exercise.id, availableExercise)}
                        className="flex flex-col items-start space-y-1 p-3 hover:bg-accent cursor-pointer"
                      >
                        <span className="font-medium">{availableExercise.name}</span>
                        <span className="text-sm text-gray-500">{availableExercise.muscleGroup}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div>
                  <h3 className="font-semibold text-gray-900">{exercise.name}</h3>
                  <p className="text-sm text-gray-600">{exercise.muscleGroup}</p>
                </div>
              )}
            </div>
            
            {/* Personal Best Display */}
            {pbWeight > 0 && (
              <div className="flex items-center space-x-1 bg-orange-50 px-2 py-1 rounded-md">
                <Award className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium text-orange-700">
                  PB: {pbWeight}kg × {exercisePB?.maxWeightReps || 0}
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <span className={cn(
              "text-xs px-2 py-1 rounded-full",
              exercise.completed 
                ? "bg-success text-white"
                : "bg-gray-300 text-gray-600"
            )}>
              {exercise.sets.length} sets
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {lastPerformance && (
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Last workout:</span>
              <span className="font-medium">{exercise.sets[0]?.weight || 0} kg × {lastPerformance}</span>
            </div>
          </div>
        )}

        {!isUnlocked ? (
          <div className="text-center py-4 text-gray-500">
            <div className="text-2xl mb-2">🔒</div>
            <p className="text-sm">Complete previous exercise to unlock</p>
          </div>
        ) : (
          <div className="space-y-2">
            {exercise.sets.map((set, setIndex) => {
              const isDropSet = setIndex >= originalSetCount;
              return (
              <div
                key={setIndex}
                className={cn(
                  "flex items-center space-x-3 p-3 rounded-lg",
                  set.completed ? "bg-green-50" : "bg-gray-50",
                  !set.completed && setIndex > activeSetIndex && "opacity-60",
                  isDropSet && "border-2 border-orange-200 bg-orange-50/50"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                  set.completed 
                    ? isDropSet ? "bg-orange-500 text-white" : "bg-success text-white"
                    : setIndex === activeSetIndex 
                      ? isDropSet ? "bg-orange-400 text-white" : "bg-primary text-white"
                      : "bg-gray-300 text-gray-600"
                )}>
                  {isDropSet ? "D" : setIndex + 1}
                </div>
                
                <div className="flex-1 grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Weight (kg)</label>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-8 h-8 p-0"
                        onClick={() => decrementValue(setIndex, 'weight')}
                        disabled={set.completed || setIndex > activeSetIndex}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <Input
                        type="number"
                        step="0.25"
                        value={set.weight === 0 ? '' : set.weight}
                        placeholder=""
                        onChange={(e) => onSetUpdate(setIndex, 'weight', parseFloat(e.target.value) || 0)}
                        className="w-16 text-center h-8 text-sm font-medium"
                        disabled={set.completed || setIndex > activeSetIndex}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-8 h-8 p-0"
                        onClick={() => incrementValue(setIndex, 'weight')}
                        disabled={set.completed || setIndex > activeSetIndex}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Reps</label>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-8 h-8 p-0"
                        onClick={() => decrementValue(setIndex, 'reps')}
                        disabled={set.completed || setIndex > activeSetIndex}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <Input
                        type="number"
                        value={set.reps || ''}
                        onChange={(e) => onSetUpdate(setIndex, 'reps', parseInt(e.target.value) || 0)}
                        className="w-16 text-center h-8 text-sm font-medium"
                        disabled={set.completed || setIndex > activeSetIndex}
                        placeholder="--"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-8 h-8 p-0"
                        onClick={() => incrementValue(setIndex, 'reps')}
                        disabled={set.completed || setIndex > activeSetIndex}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    className={cn(
                      "w-10 h-10 p-0",
                      set.completed
                        ? "bg-success text-white"
                        : setIndex === activeSetIndex
                          ? "bg-gray-300 text-gray-600 hover:bg-success hover:text-white"
                          : "bg-gray-300 text-gray-600"
                    )}
                    onClick={() => handleSetComplete(setIndex)}
                    disabled={set.completed || setIndex > activeSetIndex || set.reps === 0}
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                  
                  {/* Manual Rest Timer Button - only show when set is completed and auto-start is disabled */}
                  {set.completed && !autoStartRest && onManualRestTimer && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onManualRestTimer}
                      className="w-8 h-8 p-0 text-orange-500 hover:bg-orange-50"
                      title="Start rest timer"
                    >
                      <Clock className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            )})}
            
            {/* Drop Set Button - Show after last regular set is completed */}
            {isUnlocked && onAddDropSet && exercise.sets[lastRegularSetIndex]?.completed && !hasDropSets && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onAddDropSet(exercise.id)}
                  className="w-full flex items-center justify-center space-x-2 text-orange-600 border-orange-200 hover:bg-orange-50"
                >
                  <ChevronDown className="w-4 h-4" />
                  <span>Add Drop Set</span>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
