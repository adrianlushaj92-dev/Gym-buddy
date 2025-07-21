import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useTimer } from "@/hooks/useTimer";
import { formatTimer } from "@/lib/workoutData";

interface RestTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTime?: number;
}

export function RestTimerModal({ isOpen, onClose, initialTime = 150 }: RestTimerModalProps) {
  const { seconds, isRunning, start, pause, addTime, reset } = useTimer(initialTime);

  useEffect(() => {
    if (isOpen) {
      reset(initialTime);
      start();
    }
  }, [isOpen, initialTime, reset, start]);

  useEffect(() => {
    if (seconds === 0 && isRunning) {
      onClose();
    }
  }, [seconds, isRunning, onClose]);

  const progressPercentage = (seconds / initialTime) * 100;

  const handleSkipRest = () => {
    reset(0);
    onClose();
  };

  const handleAddTime = () => {
    addTime(30);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <div className="text-center p-4">
          <div className="mb-6">
            <div className="text-4xl mb-4">⏳</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Rest Time</h3>
            <p className="text-gray-600 text-sm">Take a break between sets</p>
          </div>
          
          <div className="mb-6">
            <div className="text-5xl font-mono font-bold text-primary mb-4">
              {formatTimer(seconds)}
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-secondary h-3 rounded-full transition-all duration-1000"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
          
          <div className="flex space-x-3">
            <Button 
              variant="outline" 
              className="flex-1" 
              onClick={handleSkipRest}
            >
              Skip Rest
            </Button>
            <Button 
              className="flex-1" 
              onClick={handleAddTime}
            >
              +30s
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
