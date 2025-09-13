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
    <div className="bg-card rounded-3xl shadow-soft border border-border/10 overflow-hidden hover:shadow-glow transition-all duration-300 hover:scale-[1.01] backdrop-blur-sm">
      <div className="p-8 border-b border-border/5 bg-gradient-card relative">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-6">
            <div 
              className={cn(
                "w-6 h-6 rounded-full mt-1 shadow-soft",
                exercise.completed 
                  ? "bg-gradient-warm shadow-glow" 
                  : "bg-muted/60 border-2 border-border/30"
              )}
            />
            <div className="flex-1">
              {/* Exercise Name with Change Option */}
              {onExerciseChange && availableExercises && availableExercises.length > 0 ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center space-x-3 text-left hover:bg-primary/10 rounded-2xl p-3 -ml-3 transition-all duration-300">
                      <div className="flex-1">
                        <h3 className="text-2xl font-black text-foreground mb-2">{exercise.name}</h3>
                        <p className="text-sm text-muted-foreground font-semibold uppercase tracking-wider">{exercise.muscleGroup}</p>
                      </div>
                      <MoreHorizontal className="w-6 h-6 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-80 max-h-96 overflow-y-auto rounded-3xl border-border/10 shadow-soft">
                    <div className="p-4 text-xs text-muted-foreground border-b border-border/5 font-semibold">
                      Choose from {availableExercises.length} exercises:
                    </div>
                    {availableExercises.map((availableExercise) => (
                      <DropdownMenuItem
                        key={availableExercise.id}
                        onClick={() => onExerciseChange(exercise.id, availableExercise)}
                        className="flex flex-col items-start space-y-2 p-4 hover:bg-secondary/50 cursor-pointer rounded-2xl m-1"
                      >
                        <span className="font-bold text-base">{availableExercise.name}</span>
                        <span className="text-sm text-muted-foreground font-medium">{availableExercise.muscleGroup}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div>
                  <h3 className="text-2xl font-black text-foreground mb-2">{exercise.name}</h3>
                  <p className="text-sm text-muted-foreground font-semibold uppercase tracking-wider">{exercise.muscleGroup}</p>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-end space-y-3">
            {/* Personal Best Display */}
            {pbWeight > 0 && (
              <div className="flex items-center space-x-2 bg-gradient-warm/20 px-4 py-3 rounded-2xl border border-primary/20 shadow-soft">
                <Award className="w-5 h-5 text-primary" />
                <span className="text-sm font-black text-primary">
                  {pbWeight}kg × {exercisePB?.maxWeightReps || 0}
                </span>
              </div>
            )}
            <span className={cn(
              "text-xs px-4 py-2 rounded-2xl font-bold shadow-soft",
              exercise.completed 
                ? "bg-gradient-warm text-white"
                : "bg-muted/40 text-muted-foreground border border-border/20"
            )}>
              {exercise.sets.length} sets
            </span>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {lastPerformance && (
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground font-medium">Previous performance:</span>
              <span className="font-bold text-primary">{exercise.sets[0]?.weight || 0} kg × {lastPerformance}</span>
            </div>
          </div>
        )}

        {!isUnlocked ? (
          <div className="text-center py-8 text-muted-foreground">
            <div className="text-4xl mb-3">🔒</div>
            <p className="font-medium">Complete previous exercise to unlock</p>
          </div>
        ) : (
          <div className="space-y-3">
            {exercise.sets.map((set, setIndex) => {
              const isDropSet = setIndex >= originalSetCount;
              return (
              <div
                key={setIndex}
                className={cn(
                  "flex items-center space-x-4 p-4 rounded-xl border transition-all duration-200",
                  set.completed 
                    ? "bg-primary/10 border-primary/30 shadow-sm" 
                    : "bg-background/60 border-border/20",
                  !set.completed && setIndex > activeSetIndex && "opacity-50",
                  isDropSet && "border-2 border-primary/40 bg-primary/15"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm",
                  set.completed 
                    ? "bg-primary text-background" 
                    : setIndex === activeSetIndex 
                      ? "bg-primary/80 text-background" 
                      : "bg-muted text-muted-foreground"
                )}>
                  {isDropSet ? "D" : setIndex + 1}
                </div>
                
                <div className="flex-1 grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Weight (kg)</label>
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
                    <label className="text-xs text-muted-foreground mb-1 block">Reps</label>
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
                          ? "bg-muted text-muted-foreground hover:bg-success hover:text-white"
                          : "bg-muted text-muted-foreground"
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
                      className="w-8 h-8 p-0 text-orange-500 hover:bg-orange-500/10"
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
              <div className="mt-3 pt-3 border-t border-border">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onAddDropSet(exercise.id)}
                  className="w-full flex items-center justify-center space-x-2 text-orange-600 border-orange-500/20 hover:bg-orange-500/10"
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
