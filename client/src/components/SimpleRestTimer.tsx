import { useEffect, useState, useCallback } from "react";

interface SimpleRestTimerProps {
  isOpen: boolean;
  duration: number; // in seconds
  onComplete: () => void;
}

export function SimpleRestTimer({ isOpen, duration, onComplete }: SimpleRestTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);

  // Reset timer when opened
  useEffect(() => {
    if (isOpen) {
      console.log('SimpleRestTimer: Opening with duration:', duration);
      setTimeLeft(duration);
    }
  }, [isOpen, duration]);

  // Countdown timer
  useEffect(() => {
    if (!isOpen || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          console.log('SimpleRestTimer: Timer completed');
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, timeLeft, onComplete]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  if (!isOpen) {
    return null;
  }

  const progressPercentage = ((duration - timeLeft) / duration) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <div className="bg-card rounded-xl shadow-2xl border border-border p-8 max-w-md w-full mx-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-card-foreground mb-2">Rest Timer</h2>
          <p className="text-sm text-muted-foreground">Take a break between sets</p>
        </div>
        
        <div className="flex flex-col items-center space-y-8">
          {/* Circular Progress */}
          <div className="relative w-52 h-52">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              {/* Background circle */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="rgb(var(--muted))"
                strokeWidth="12"
              />
              {/* Progress circle */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="rgb(var(--primary))"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 90}`}
                strokeDashoffset={`${2 * Math.PI * 90 * (1 - progressPercentage / 100)}`}
                className="transition-all duration-1000 ease-linear"
              />
            </svg>
            
            {/* Timer display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-6xl font-bold text-primary">
                {formatTime(timeLeft)}
              </div>
              <div className="text-base text-muted-foreground mt-2">
                {timeLeft === 0 ? "Rest complete!" : "Rest time"}
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full">
            <div className="w-full bg-muted rounded-full h-3">
              <div 
                className="bg-primary h-3 rounded-full transition-all duration-1000 ease-linear" 
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
            <div className="flex justify-between mt-2 text-sm text-muted-foreground">
              <span>0:00</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Simple tap to close instruction */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Timer will close automatically when finished
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}