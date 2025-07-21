import { cn } from "@/lib/utils";

interface WorkoutTabsProps {
  activeDay: number;
  onDaySelect: (day: number) => void;
  workouts: Array<{ id: number; name: string; day: number }>;
}

export function WorkoutTabs({ activeDay, onDaySelect, workouts }: WorkoutTabsProps) {
  const workoutLabels = [
    { day: 1, label: "Push + Quads" },
    { day: 2, label: "Pull + Hamstrings" },
    { day: 3, label: "Shoulders + Arms" }
  ];

  return (
    <nav className="bg-card shadow-sm border-b border-border sticky top-16 z-40">
      <div className="container mx-auto px-4">
        <div className="flex space-x-0">
          {workoutLabels.map(({ day, label }) => (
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
              <div className="text-sm">Day {day}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
