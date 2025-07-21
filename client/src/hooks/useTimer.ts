import { useState, useEffect, useRef, useCallback } from "react";

export function useTimer(initialSeconds: number = 0) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const start = useCallback(() => {
    if (!isRunning) {
      setIsRunning(true);
    }
  }, [isRunning]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback((newSeconds: number = initialSeconds) => {
    setIsRunning(false);
    setSeconds(newSeconds);
  }, [initialSeconds]);

  const stop = useCallback(() => {
    setIsRunning(false);
    setSeconds(initialSeconds);
  }, [initialSeconds]);

  const addTime = useCallback((additionalSeconds: number) => {
    setSeconds(prev => prev + additionalSeconds);
  }, []);

  useEffect(() => {
    if (isRunning && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, seconds]);

  return {
    seconds,
    isRunning,
    start,
    pause,
    reset,
    stop,
    addTime
  };
}

export function useWorkoutTimer() {
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [duration, setDuration] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startWorkout = useCallback(() => {
    const now = new Date();
    setStartTime(now);
    setIsActive(true);
    setDuration(0);
  }, []);

  const pauseWorkout = useCallback(() => {
    setIsActive(false);
  }, []);

  const resumeWorkout = useCallback(() => {
    setIsActive(true);
  }, []);

  const finishWorkout = useCallback(() => {
    setIsActive(false);
    return duration;
  }, [duration]);

  useEffect(() => {
    if (isActive && startTime) {
      intervalRef.current = setInterval(() => {
        const now = new Date();
        setDuration(Math.floor((now.getTime() - startTime.getTime()) / 1000));
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, startTime]);

  return {
    duration,
    isActive,
    startWorkout,
    pauseWorkout,
    resumeWorkout,
    finishWorkout
  };
}
