import { useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause, SkipForward, X } from "lucide-react";
import { useTimer } from "@/hooks/useTimer";

interface RestTimerProps {
  isOpen: boolean;
  duration: number; // in seconds
  onComplete: () => void;
  onSkip: () => void;
  onClose: () => void;
}

export function RestTimer({ isOpen, duration, onComplete, onSkip, onClose }: RestTimerProps) {
  const { seconds: timeLeft, isRunning, start, pause, reset } = useTimer(duration);

  // Reset and start timer when modal opens
  useEffect(() => {
    if (isOpen) {
      console.log('RestTimer: Opening with duration:', duration);
      reset(duration);
      setTimeout(() => start(), 100); // Small delay to ensure reset completes
    }
  }, [isOpen, duration, reset, start]);

  // Handle timer completion
  useEffect(() => {
    if (timeLeft === 0 && isOpen && isRunning === false) {
      console.log('RestTimer: Timer completed');
      onComplete();
    }
  }, [timeLeft, isOpen, isRunning, onComplete]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Debug current state
  console.log('RestTimer render:', { isOpen, timeLeft, isRunning, duration });

  const toggleTimer = () => {
    if (isRunning) {
      pause();
    } else {
      start();
    }
  };

  const handleSkip = () => {
    reset(0);
    onSkip();
  };

  const progressPercentage = ((duration - timeLeft) / duration) * 100;

  if (!isOpen) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
      onClick={(e) => {
        // Prevent background click from closing
        if (e.target === e.currentTarget) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      <div 
        className="bg-card rounded-xl shadow-2xl border border-border p-6 max-w-md w-full mx-4"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-card-foreground">Rest Timer</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Rest timer close button clicked');
              onClose();
            }}
            className="h-8 w-8 p-0"
            type="button"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="flex flex-col items-center space-y-6">
          {/* Circular Progress */}
          <div className="relative w-48 h-48">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              {/* Background circle */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="rgb(var(--muted))"
                strokeWidth="8"
              />
              {/* Progress circle */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="rgb(var(--primary))"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 90}`}
                strokeDashoffset={`${2 * Math.PI * 90 * (1 - progressPercentage / 100)}`}
                className="transition-all duration-1000 ease-linear"
              />
            </svg>
            
            {/* Timer display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-5xl font-bold text-primary">
                {formatTime(timeLeft)}
              </div>
              <div className="text-sm text-muted-foreground mt-2">
                {timeLeft === 0 ? "Time's up!" : "Rest time"}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="lg"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleTimer();
              }}
              className="flex items-center space-x-2"
              type="button"
            >
              {isRunning ? (
                <>
                  <Pause className="w-5 h-5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  <span>Resume</span>
                </>
              )}
            </Button>
            
            <Button
              variant="default"
              size="lg"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSkip();
              }}
              className="flex items-center space-x-2"
              type="button"
            >
              <SkipForward className="w-5 h-5" />
              <span>Skip Rest</span>
            </Button>
          </div>

          {/* Rest complete message */}
          {timeLeft === 0 && (
            <div className="text-center">
              <p className="text-lg font-medium text-primary">Rest complete!</p>
              <p className="text-sm text-muted-foreground">Ready for your next set</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}