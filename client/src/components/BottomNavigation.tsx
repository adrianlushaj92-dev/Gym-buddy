import { Link, useLocation } from "wouter";
import { Dumbbell, TrendingUp, History, List, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNavigation() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Dumbbell, label: "Workout" },
    { href: "/all-workouts", icon: List, label: "Workouts" },
    { href: "/progress", icon: TrendingUp, label: "Progress" },
    { href: "/history", icon: History, label: "History" },
    { href: "/profile", icon: User, label: "Profile" }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border px-4 py-2 z-40">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href}>
            <button 
              className={cn(
                "flex flex-col items-center space-y-1 py-2 px-3 transition-colors",
                location === href ? "text-primary" : "text-muted-foreground hover:text-primary"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{label}</span>
            </button>
          </Link>
        ))}
      </div>
    </nav>
  );
}
