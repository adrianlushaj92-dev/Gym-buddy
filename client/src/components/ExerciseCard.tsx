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
    <div className="gradient-border hover-lift shadow-elevated overflow-hidden">
      <div className="bg-card rounded-3xl overflow-hidden">
        <div className="p-8 border-b border-border/10 bg-gradient-card relative accent-strip">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-6 pl-4">
              <div 
                className={cn(
                  "w-7 h-7 rounded-full mt-1 shadow-soft flex items-center justify-center",
                  exercise.completed 
                    ? "bg-gradient-accent shadow-glow" 
                    : "bg-muted/60 border-2 border-border/30"
                )}
              >
                {exercise.completed && <Check className="w-4 h-4 text-white" />}
              </div>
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
          <div className="text-center py-12 text-muted-foreground">
            <div className="text-5xl mb-4">🔒</div>
            <p className="font-semibold text-lg">Complete previous exercise to unlock</p>
          </div>
        ) : (
          <div className="space-y-3">
            {exercise.sets.map((set, setIndex) => {
              const isDropSet = setIndex >= originalSetCount;
              return (
              <div
                key={setIndex}
                className={cn(
                  "flex items-center space-x-4 p-5 rounded-2xl border-2 transition-all duration-300 relative overflow-hidden",
                  set.completed 
                    ? "bg-gradient-to-r from-primary/5 to-primary/10 border-primary/40 shadow-soft" 
                    : "bg-bg-3 border-border hover:border-border-2 hover:shadow-soft",
                  !set.completed && setIndex > activeSetIndex && "opacity-40",
                  isDropSet && "border-accent-2/50 bg-gradient-to-r from-accent-2/10 to-primary/10"
                )}
              >
                {/* Accent line for active/completed sets */}
                {(set.completed || setIndex === activeSetIndex) && (
                  <div className={cn(
                    "absolute left-0 top-0 bottom-0 w-1",
                    set.completed ? "bg-gradient-to-b from-primary to-success" : "bg-gradient-to-b from-accent to-accent-2"
                  )} />
                )}
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center text-base font-black shadow-soft transition-all duration-300",
                  set.completed 
                    ? "bg-gradient-accent text-white shadow-glow" 
                    : setIndex === activeSetIndex 
                      ? "bg-gradient-to-br from-accent to-primary text-white shadow-accent" 
                      : "bg-bg-2 text-text-3 border border-border"
                )}>
                  {isDropSet ? (
                    <span className="text-sm">DROP</span>
                  ) : (
                    setIndex + 1
                  )}
                </div>
                
                <div className="flex-1 grid grid-cols-2 gap-3 items-end">
                  <div>
                    <label className="text-xs font-bold text-text-3 mb-2 block uppercase tracking-wide">Weight (kg)</label>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-9 h-9 p-0 rounded-xl hover:bg-primary/10 hover:text-primary transition-all"
                        onClick={() => decrementValue(setIndex, 'weight')}
                        disabled={set.completed || setIndex > activeSetIndex}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <Input
                        type="number"
                        step="0.25"
                        value={set.weight === 0 ? '' : set.weight}
                        placeholder=""
                        onChange={(e) => onSetUpdate(setIndex, 'weight', parseFloat(e.target.value) || 0)}
                        className="block h-10 w-20 px-0 py-0 text-center leading-[2.5rem] text-base font-bold rounded-xl border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        disabled={set.completed || setIndex > activeSetIndex}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-9 h-9 p-0 rounded-xl hover:bg-primary/10 hover:text-primary transition-all"
                        onClick={() => incrementValue(setIndex, 'weight')}
                        disabled={set.completed || setIndex > activeSetIndex}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-xs font-bold text-text-3 mb-2 block uppercase tracking-wide">Reps</label>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-9 h-9 p-0 rounded-xl hover:bg-primary/10 hover:text-primary transition-all"
                        onClick={() => decrementValue(setIndex, 'reps')}
                        disabled={set.completed || setIndex > activeSetIndex}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <Input
                        type="number"
                        value={set.reps || ''}
                        onChange={(e) => onSetUpdate(setIndex, 'reps', parseInt(e.target.value) || 0)}
                        className="block h-10 w-20 px-0 py-0 text-center leading-[2.5rem] text-base font-bold rounded-xl border-2 focus:border-primary focus:ring-2 focus:ring-primary/20 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        disabled={set.completed || setIndex > activeSetIndex}
                        placeholder="--"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-9 h-9 p-0 rounded-xl hover:bg-primary/10 hover:text-primary transition-all"
                        onClick={() => incrementValue(setIndex, 'reps')}
                        disabled={set.completed || setIndex > activeSetIndex}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    className={cn(
                      "w-12 h-12 p-0 rounded-2xl shadow-soft transition-all duration-300",
                      set.completed
                        ? "bg-gradient-to-br from-success to-success/80 text-white shadow-glow"
                        : setIndex === activeSetIndex
                          ? "bg-bg-2 text-text-3 hover:bg-gradient-to-br hover:from-success hover:to-success/80 hover:text-white hover:shadow-glow hover:scale-110"
                          : "bg-bg-1 text-text-3 border border-border"
                    )}
                    onClick={() => handleSetComplete(setIndex)}
                    disabled={set.completed || setIndex > activeSetIndex || set.reps === 0}
                  >
                    <Check className="w-5 h-5" />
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
              <div className="mt-4 pt-4 border-t-2 border-dashed border-border">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onAddDropSet(exercise.id)}
                  className="w-full flex items-center justify-center space-x-3 py-6 rounded-2xl bg-gradient-to-r from-accent-2/5 to-primary/5 border-2 border-accent-2/30 text-accent-2 font-bold hover:from-accent-2/15 hover:to-primary/15 hover:border-accent-2/50 hover:shadow-soft transition-all duration-300"
                >
                  <ChevronDown className="w-5 h-5" />
                  <span className="text-base">Add Drop Set</span>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
