import { Clock, Settings } from "lucide-react";
import { formatTimer } from "@/lib/workoutData";
// Logo will be inline SVG

interface WorkoutHeaderProps {
  duration: number;
  onSettingsClick: () => void;
}

export function WorkoutHeader({ duration, onSettingsClick }: WorkoutHeaderProps) {
  return (
    <header className="bg-gradient-to-r from-bg-1 via-bg-2 to-bg-1 text-white shadow-elevated sticky top-0 z-50 backdrop-blur-sm border-b-2 border-accent/30">
      <div className="container mx-auto px-6 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="text-white font-black text-2xl tracking-tight drop-shadow-sm">
              GYM BUDDY
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 backdrop-blur-md rounded-2xl px-4 py-2.5 flex items-center space-x-2.5 border border-white/30 shadow-soft">
              <Clock className="w-5 h-5" />
              <span className="font-mono text-base font-bold">{formatTimer(duration)}</span>
            </div>
            <button 
              className="p-3 hover:bg-white/20 rounded-2xl transition-all duration-300 hover:scale-110 border border-transparent hover:border-white/30"
              onClick={onSettingsClick}
            >
              <Settings className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
