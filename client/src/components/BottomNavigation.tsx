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
    <nav className="fixed bottom-0 left-0 right-0 bg-card/90 backdrop-blur-2xl border-t border-border/10 shadow-soft px-6 py-4 z-40 rounded-t-2xl mx-4 mb-3">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href}>
            <button 
              className={cn(
                "flex flex-col items-center space-y-2 py-2 px-3 transition-all duration-300 rounded-2xl relative group",
                location === href 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-primary hover:scale-105"
              )}
            >
              {/* Active indicator */}
              {location === href && (
                <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-gradient-warm rounded-full shadow-soft" />
              )}
              
              {/* Icon with active background */}
              <div className={cn(
                "relative p-2 rounded-xl transition-all duration-300 shadow-soft",
                location === href 
                  ? "bg-gradient-warm/20 shadow-glow" 
                  : "hover:bg-secondary/30 group-hover:shadow-soft"
              )}>
                <Icon className="w-5 h-5" />
                
                {/* Soft glow effect for active state */}
                {location === href && (
                  <div className="absolute inset-0 bg-gradient-warm/15 rounded-xl blur-sm -z-10" />
                )}
              </div>
              
              <span className={cn(
                "text-xs font-bold tracking-wide",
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
