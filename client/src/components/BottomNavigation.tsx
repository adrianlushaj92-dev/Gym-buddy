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
    <nav className="fixed bottom-0 left-0 right-0 bg-card/90 backdrop-blur-2xl border-t border-border/10 shadow-soft px-8 py-6 z-40 rounded-t-3xl mx-4 mb-4">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href}>
            <button 
              className={cn(
                "flex flex-col items-center space-y-3 py-4 px-5 transition-all duration-300 rounded-3xl relative group",
                location === href 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-primary hover:scale-105"
              )}
            >
              {/* Active indicator */}
              {location === href && (
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-10 h-1.5 bg-gradient-warm rounded-full shadow-soft" />
              )}
              
              {/* Icon with active background */}
              <div className={cn(
                "relative p-3 rounded-2xl transition-all duration-300 shadow-soft",
                location === href 
                  ? "bg-gradient-warm/20 shadow-glow" 
                  : "hover:bg-secondary/30 group-hover:shadow-soft"
              )}>
                <Icon className="w-7 h-7" />
                
                {/* Soft glow effect for active state */}
                {location === href && (
                  <div className="absolute inset-0 bg-gradient-warm/15 rounded-2xl blur-md -z-10" />
                )}
              </div>
              
              <span className={cn(
                "text-xs font-bold tracking-wider",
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
