import { useQuery } from "@tanstack/react-query";
import { Calendar, Clock, Weight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BottomNavigation } from "@/components/BottomNavigation";
import type { WorkoutSession } from "@shared/schema";
import { calculateTotalVolume, formatDuration } from "@/lib/workoutData";

export default function HistoryPage() {
  const { data: sessions } = useQuery<WorkoutSession[]>({
    queryKey: ['/api/workout-sessions']
  });

  if (!sessions) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div>Loading workout history...</div>
      </div>
    );
  }

  const sortedSessions = sessions
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getWorkoutName = (workoutId: number) => {
    const names = {
      1: "Push + Quads",
      2: "Pull + Hamstrings", 
      3: "Shoulders + Arms"
    };
    return names[workoutId as keyof typeof names] || `Day ${workoutId}`;
  };

  return (
    <div className="min-h-screen bg-background gym-buddy-bg">
      <header className="bg-card shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-card-foreground">Workout History</h1>
          <p className="text-muted-foreground">Review your past workouts</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 pb-24">
        <div className="space-y-4">
          {sortedSessions.map((session) => (
            <Card key={session.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    {getWorkoutName(session.workoutId)}
                  </CardTitle>
                  <Badge variant={session.completed ? "default" : "secondary"}>
                    {session.completed ? "Completed" : "In Progress"}
                  </Badge>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(session.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{formatDuration(session.duration)}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Weight className="w-4 h-4" />
                    <span>{calculateTotalVolume(session.exercises).toLocaleString()} kg</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {session.exercises.map((exercise) => {
                    const completedSets = exercise.sets.filter(set => set.completed);
                    const setsSummary = completedSets
                      .map(set => `${set.weight}×${set.reps}`)
                      .join(', ');
                    
                    return (
                      <div key={exercise.id} className="flex items-center justify-between text-sm">
                        <div>
                          <span className="font-medium">{exercise.name}</span>
                          {exercise.completed && (
                            <span className="ml-2 text-xs text-success">✓</span>
                          )}
                        </div>
                        <div className="text-gray-600">
                          {setsSummary || "Not completed"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
          
          {sortedSessions.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No workout history yet</h3>
              <p className="text-sm">Complete your first workout to see it here</p>
            </div>
          )}
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
}
