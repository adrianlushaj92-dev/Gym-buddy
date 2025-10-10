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
    
    // Each day can only have one workout, so show its name or empty string
    const label = workoutsForDay.length > 0 ? workoutsForDay[0].name : "";
    
    return {
      day,
      label,
      workoutCount: workoutsForDay.length
    };
  });

  return (
    <nav className="bg-white/95 backdrop-blur-md shadow-soft border-b-2 border-border sticky top-16 z-40">
      <div className="container mx-auto px-4 py-2">
        <div className="flex space-x-2">
          {workoutLabels.map(({ day, label, workoutCount }) => (
            <button
              key={day}
              className={cn(
                "flex-1 py-4 px-3 text-center font-bold transition-all duration-300 rounded-2xl relative overflow-hidden",
                activeDay === day 
                  ? "text-white bg-gradient-to-br from-primary to-accent shadow-soft scale-105" 
                  : "text-text-2 hover:text-primary hover:bg-bg-2 hover:shadow-soft"
              )}
              onClick={() => onDaySelect(day)}
            >
              {/* Active indicator glow */}
              {activeDay === day && (
                <div className="absolute inset-0 bg-gradient-to-br from-primary/50 to-accent/50 blur-lg -z-10" />
              )}
              
              <div className={cn(
                "text-sm font-black tracking-wide",
                activeDay === day ? "text-white" : "text-text-2"
              )}>
                DAY {day}
              </div>
              {label && (
                <div className={cn(
                  "text-xs mt-1 font-semibold",
                  activeDay === day ? "text-white/90" : "text-text-3"
                )}>
                  {label}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
