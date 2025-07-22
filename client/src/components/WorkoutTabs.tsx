import { cn } from "@/lib/utils";

interface WorkoutTabsProps {
  activeDay: number;
  onDaySelect: (day: number) => void;
  workouts: Array<{ id: number; name: string; assignedDays: number[] }>;
  maxDays?: number;
}

export function WorkoutTabs({ activeDay, onDaySelect, workouts, maxDays = 3 }: WorkoutTabsProps) {
  const defaultLabels = {
    1: "Push + Quads",
    2: "Pull + Hamstrings", 
    3: "Shoulders + Arms"
  };

  // Generate tabs for all available days
  const workoutLabels = Array.from({ length: maxDays }, (_, i) => {
    const day = i + 1;
    const workoutsForDay = workouts?.filter(w => w.assignedDays.includes(day)) || [];
    const defaultLabel = defaultLabels[day as keyof typeof defaultLabels];
    
    // If there are workouts for this day, show the first one's name
    // If there are multiple workouts, we could show a count or combined name
    let label;
    if (workoutsForDay.length > 0) {
      label = workoutsForDay.length === 1 
        ? workoutsForDay[0].name 
        : `${workoutsForDay.length} Workouts`;
    } else {
      label = defaultLabel || `Training Day ${day}`;
    }
    
    return {
      day,
      label,
      workoutCount: workoutsForDay.length
    };
  });

  return (
    <nav className="bg-card shadow-sm border-b border-border sticky top-16 z-40">
      <div className="container mx-auto px-4">
        <div className="flex space-x-0">
          {workoutLabels.map(({ day, label, workoutCount }) => (
            <button
              key={day}
              className={cn(
                "flex-1 py-4 px-2 text-center font-medium transition-all",
                activeDay === day 
                  ? "text-primary border-b-2 border-primary bg-muted" 
                  : "text-muted-foreground hover:text-primary hover:bg-muted"
              )}
              onClick={() => onDaySelect(day)}
            >
              <div className="text-sm">
                Day {day}
                {workoutCount > 0 && (
                  <span className="ml-1 inline-flex items-center justify-center w-5 h-5 text-xs bg-primary text-primary-foreground rounded-full">
                    {workoutCount}
                  </span>
                )}
              </div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
