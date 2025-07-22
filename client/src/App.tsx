import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import WorkoutPage from "@/pages/workout";
import AllWorkoutsPage from "@/pages/all-workouts";
import ProgressPage from "@/pages/progress";
import HistoryPage from "@/pages/history";
import CreateWorkoutPage from "@/pages/create-workout";
import ProfilePage from "@/pages/profile";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={WorkoutPage} />
      <Route path="/all-workouts" component={AllWorkoutsPage} />
      <Route path="/progress" component={ProgressPage} />
      <Route path="/history" component={HistoryPage} />
      <Route path="/create-workout" component={CreateWorkoutPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
