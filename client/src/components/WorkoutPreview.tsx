import { useState } from "react";
import { ChevronDown, ChevronUp, Play, Trash2, MoreHorizontal, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { WorkoutWithDays } from "@shared/schema";

interface WorkoutPreviewProps {
  workout: WorkoutWithDays;
  className?: string;
  onStartWorkout?: (workoutId: number) => void;
  onDeleteWorkout?: (workoutId: number) => void;
  onMoveWorkout?: (workoutId: number, day: number) => void;
  onRemoveFromDay?: (workoutId: number, day: number) => void;
  isStarting?: boolean;
  isDeleting?: boolean;
  isUpdating?: boolean;
  canDelete?: boolean;
  canMove?: boolean;
  maxDays?: number;
  onDeleteWorkout?: (workoutId: number) => void;
  onMoveWorkout?: (workoutId: number, newDay: number) => void;
  isStarting?: boolean;
  isDeleting?: boolean;
  isUpdating?: boolean;
  canDelete?: boolean;
  canMove?: boolean;
  maxDays?: number;
}

export function WorkoutPreview({ 
  workout, 
  className, 
  onStartWorkout, 
  onDeleteWorkout, 
  onMoveWorkout,
  isStarting, 
  isDeleting,
  isUpdating,
  canDelete = true,
  canMove = true,
  maxDays = 3
}: WorkoutPreviewProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  return (
    <div className={cn("bg-card rounded-xl shadow-sm border border-border overflow-hidden", className)}>
      <div 
        className="p-4 cursor-pointer hover:bg-accent/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-card-foreground">{workout.name}</h3>
            <p className="text-sm text-muted-foreground">
              {workout.exercises.length} exercises • 
              {workout.assignedDays.length > 0 
                ? ` Days: ${workout.assignedDays.join(', ')}`
                : ' Unassigned'
              }
            </p>
            {workout.assignedDays.length > 0 && (
              <div className="flex gap-1 mt-1">
                {workout.assignedDays.map(day => (
                  <div key={day} className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-muted rounded-full font-medium">
                    Day {day}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFromDay?.(workout.id, day);
                      }}
                      className="ml-1 w-3 h-3 text-muted-foreground hover:text-destructive transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center space-x-1">
            {(canDelete || canMove) && (onDeleteWorkout || onMoveWorkout) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="p-2" disabled={isDeleting || isUpdating}>
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {canMove && onMoveWorkout && (
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger disabled={isUpdating}>
                        <Calendar className="w-4 h-4 mr-2" />
                        Assign to Day
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent>
                        {Array.from({ length: maxDays }, (_, i) => i + 1).map((day) => (
                          <DropdownMenuItem
                            key={day}
                            onClick={(e) => {
                              e.stopPropagation();
                              onMoveWorkout(workout.id, day);
                            }}
                            disabled={isUpdating}
                          >
                            Day {day} {workout.assignedDays.includes(day) && "(assigned)"}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                  )}
                  
                  {canMove && canDelete && <DropdownMenuSeparator />}
                  
                  {canDelete && onDeleteWorkout && (
                    <DropdownMenuItem 
                      className="text-destructive focus:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDeleteDialog(true);
                      }}
                      disabled={isDeleting}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Workout
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            
            <Button variant="ghost" size="sm" className="p-2">
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-border">
          <div className="p-4 space-y-3">
            {workout.exercises.map((exercise, index) => (
              <div 
                key={exercise.id} 
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">{index + 1}</span>
                    </div>
                    <div>
                      <h4 className="font-medium text-card-foreground">{exercise.name}</h4>
                      <p className="text-sm text-muted-foreground">{exercise.muscleGroup}</p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-card-foreground">
                    {exercise.targetSets} sets
                  </div>
                  {exercise.lastReps && exercise.lastReps.length > 0 && (
                    <div className="text-xs text-muted-foreground">
                      {exercise.lastReps.join('/')} reps
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {onStartWorkout && (
              <div className="pt-3 border-t border-border">
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    onStartWorkout(workout.id);
                  }}
                  className="w-full"
                  disabled={isStarting}
                >
                  <Play className="w-4 h-4 mr-2" />
                  {isStarting ? "Starting..." : `Start ${workout.name}`}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Workout</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{workout.name}"? This action cannot be undone and will also delete all workout sessions for this workout.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onDeleteWorkout?.(workout.id);
                setShowDeleteDialog(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Workout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}