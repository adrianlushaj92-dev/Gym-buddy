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
    <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-xl border-t border-border/20 shadow-2xl px-6 py-4 z-40 rounded-t-3xl mx-3 mb-3">
      <div className="flex items-center justify-around max-w-sm mx-auto">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href}>
            <button 
              className={cn(
                "flex flex-col items-center space-y-2 py-3 px-4 transition-all duration-300 rounded-2xl relative",
                location === href 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-primary hover:scale-110"
              )}
            >
              {/* Active indicator */}
              {location === href && (
                <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-primary rounded-full" />
              )}
              
              {/* Icon with active background */}
              <div className={cn(
                "relative p-2 rounded-xl transition-all duration-300",
                location === href 
                  ? "bg-primary/20 shadow-lg" 
                  : "hover:bg-primary/10"
              )}>
                <Icon className="w-6 h-6" />
                
                {/* Glow effect for active state */}
                {location === href && (
                  <div className="absolute inset-0 bg-primary/20 rounded-xl blur-sm -z-10" />
                )}
              </div>
              
              <span className={cn(
                "text-xs font-semibold tracking-wide",
                location === href ? "text-primary" : "text-muted-foreground"
              )}>
                {label}
              </span>
            </button>
          </Link>
        ))}
      </div>
    </nav>
  );
}
