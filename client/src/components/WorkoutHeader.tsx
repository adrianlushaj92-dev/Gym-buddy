import { Clock, Settings } from "lucide-react";
import { formatTimer } from "@/lib/workoutData";
import logoImage from "@assets/IMG_5011_1754393749413.png";

interface WorkoutHeaderProps {
  duration: number;
  onSettingsClick: () => void;
}

export function WorkoutHeader({ duration, onSettingsClick }: WorkoutHeaderProps) {
  return (
    <header className="bg-primary text-primary-foreground shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div 
              className="w-12 h-12"
              style={{
                backgroundColor: 'white',
                maskImage: `url(${logoImage})`,
                WebkitMaskImage: `url(${logoImage})`,
                maskSize: 'contain',
                WebkitMaskSize: 'contain',
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
                maskPosition: 'center',
                WebkitMaskPosition: 'center'
              }}
            />
          </div>
          <div className="flex items-center space-x-4">
            <div className="bg-white/20 rounded-lg px-3 py-1 flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span className="font-mono text-sm">{formatTimer(duration)}</span>
            </div>
            <button 
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              onClick={onSettingsClick}
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
