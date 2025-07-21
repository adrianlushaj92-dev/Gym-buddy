import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Calendar, Weight, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BottomNavigation } from "@/components/BottomNavigation";
import type { WorkoutSession } from "@shared/schema";
import { calculateTotalVolume, formatDuration } from "@/lib/workoutData";

export default function ProgressPage() {
  const { data: sessions } = useQuery<WorkoutSession[]>({
    queryKey: ['/api/workout-sessions']
  });

  if (!sessions) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div>Loading progress data...</div>
      </div>
    );
  }

  const completedSessions = sessions.filter(s => s.completed);
  const totalWorkouts = completedSessions.length;
  const totalVolume = completedSessions.reduce((sum, session) => 
    sum + calculateTotalVolume(session.exercises), 0);
  const totalTime = completedSessions.reduce((sum, session) => sum + session.duration, 0);
  const avgDuration = totalWorkouts > 0 ? Math.floor(totalTime / totalWorkouts) : 0;

  // Calculate weekly progress
  const thisWeek = new Date();
  thisWeek.setDate(thisWeek.getDate() - 7);
  
  const thisWeekSessions = completedSessions.filter(s => 
    new Date(s.date) >= thisWeek
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-card-foreground">Progress</h1>
          <p className="text-muted-foreground">Track your fitness journey</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 pb-24">
        <div className="space-y-6">
          {/* Overview Stats */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  <CardTitle className="text-sm">Total Workouts</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">{totalWorkouts}</div>
                <p className="text-xs text-muted-foreground">All time</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center space-x-2">
                  <Weight className="w-4 h-4 text-secondary" />
                  <CardTitle className="text-sm">Total Volume</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  {(totalVolume / 1000).toFixed(1)}K
                </div>
                <p className="text-xs text-muted-foreground">kg lifted</p>
              </CardContent>
            </Card>
          </div>

          {/* Weekly Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-success" />
                <span>This Week</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-primary">{thisWeekSessions.length}</div>
                  <div className="text-xs text-muted-foreground">Workouts</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-secondary">
                    {thisWeekSessions.reduce((sum, s) => sum + calculateTotalVolume(s.exercises), 0).toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground">Volume</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-success">
                    {formatDuration(avgDuration)}
                  </div>
                  <div className="text-xs text-muted-foreground">Avg Time</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Workouts */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Workouts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {completedSessions.slice(0, 10).map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <div className="font-medium text-sm text-card-foreground">
                        Day {session.workoutId} Workout
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(session.date).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-card-foreground">
                        {calculateTotalVolume(session.exercises).toLocaleString()} kg
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatDuration(session.duration)}
                      </div>
                    </div>
                  </div>
                ))}
                
                {completedSessions.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Target className="w-8 h-8 mx-auto mb-2" />
                    <p>No workouts completed yet</p>
                    <p className="text-xs">Start your first workout to see progress here</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
}
