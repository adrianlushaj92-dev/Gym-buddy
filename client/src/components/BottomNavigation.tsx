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
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t-2 border-border shadow-elevated px-4 py-3 z-40 mx-2 mb-2 rounded-3xl">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href}>
            <button 
              className={cn(
                "flex flex-col items-center space-y-1.5 py-2 px-4 transition-all duration-300 rounded-2xl relative group",
                location === href 
                  ? "text-primary" 
                  : "text-text-3 hover:text-primary hover:scale-105"
              )}
            >
              {/* Active gradient indicator */}
              {location === href && (
                <div className="absolute -top-0.5 left-1/2 transform -translate-x-1/2 w-10 h-1 bg-gradient-to-r from-accent via-primary to-accent-2 rounded-full shadow-glow" />
              )}
              
              {/* Icon with modern active background */}
              <div className={cn(
                "relative p-2.5 rounded-2xl transition-all duration-300",
                location === href 
                  ? "bg-gradient-to-br from-primary/15 to-accent-2/15 shadow-soft" 
                  : "hover:bg-bg-2 group-hover:shadow-soft"
              )}>
                <Icon className={cn(
                  "w-5 h-5 transition-all duration-300",
                  location === href && "drop-shadow-sm"
                )} />
                
                {/* Glow effect for active state */}
                {location === href && (
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent-2/20 rounded-2xl blur-md -z-10 animate-pulse" />
                )}
              </div>
              
              <span className={cn(
                "text-xs font-bold tracking-wide transition-all duration-300",
                location === href ? "text-primary" : "text-text-3"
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
