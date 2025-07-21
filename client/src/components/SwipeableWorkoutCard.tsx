import { useState, useRef, useEffect } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SwipeableWorkoutCardProps {
  children: React.ReactNode;
  onDelete: () => void;
  disabled?: boolean;
}

export function SwipeableWorkoutCard({ children, onDelete, disabled = false }: SwipeableWorkoutCardProps) {
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (disabled) return;
    startXRef.current = e.touches[0].clientX;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (disabled || !isDragging) return;
    
    const currentX = e.touches[0].clientX;
    const deltaX = startXRef.current - currentX;
    
    // Only allow swiping left (positive deltaX)
    if (deltaX > 0) {
      setDragOffset(Math.min(deltaX, 80)); // Max swipe distance of 80px
    }
  };

  const handleTouchEnd = () => {
    if (disabled) return;
    setIsDragging(false);
    
    // If swiped far enough (more than 40px), show delete button
    if (dragOffset > 40) {
      setShowDelete(true);
      setDragOffset(80);
    } else {
      // Snap back to original position
      setShowDelete(false);
      setDragOffset(0);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    startXRef.current = e.clientX;
    setIsDragging(true);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (disabled || !isDragging) return;
    
    const deltaX = startXRef.current - e.clientX;
    
    if (deltaX > 0) {
      setDragOffset(Math.min(deltaX, 80));
    }
  };

  const handleMouseUp = () => {
    if (disabled) return;
    setIsDragging(false);
    
    if (dragOffset > 40) {
      setShowDelete(true);
      setDragOffset(80);
    } else {
      setShowDelete(false);
      setDragOffset(0);
    }
  };

  const resetSwipe = () => {
    setShowDelete(false);
    setDragOffset(0);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);

  // Reset swipe when disabled changes
  useEffect(() => {
    if (disabled) {
      resetSwipe();
    }
  }, [disabled]);

  const handleDelete = () => {
    onDelete();
    resetSwipe();
  };

  return (
    <div className="relative overflow-hidden">
      {/* Delete button background */}
      <div 
        className={cn(
          "absolute top-0 right-0 h-full flex items-center justify-center bg-red-500 transition-all duration-200",
          showDelete ? "w-20" : "w-0"
        )}
      >
        {showDelete && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            className="text-white hover:bg-red-600 h-full w-full"
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        )}
      </div>

      {/* Main content */}
      <div
        ref={cardRef}
        className={cn(
          "relative transition-transform duration-200 bg-card",
          isDragging && "transition-none"
        )}
        style={{
          transform: `translateX(-${dragOffset}px)`
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onClick={showDelete ? resetSwipe : undefined}
      >
        {children}
      </div>
    </div>
  );
}