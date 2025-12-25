
import React, { useState, useEffect, useMemo } from 'react';
import { IconClock } from './ui/Icons';
import { useData } from '../context/DataContext';

interface FocusTimerProps {
  itemId: string;
  initialTime?: number;
  initialPomodoros?: number;
}

const FocusTimer: React.FC<FocusTimerProps> = ({ itemId, initialTime = 0, initialPomodoros = 0 }) => {
  const { activeTimers, startTimer, stopTimer } = useData();
  const [displaySeconds, setDisplaySeconds] = useState(initialTime);
  
  const activeTimer = activeTimers[itemId];
  const isRunning = !!activeTimer;

  const POMODORO_DURATION = 25 * 60; // 25 minutes

  // Mise à jour du tictac visuel
  useEffect(() => {
    let interval: number;
    
    if (activeTimer) {
        interval = window.setInterval(() => {
            const elapsedSinceStart = Math.floor((Date.now() - activeTimer.startTime) / 1000);
            const total = activeTimer.baseSeconds + elapsedSinceStart;
            
            // Logique Pomodoro au passage des 25min (optionnel ici, car le tictac est visuel)
            // On pourrait notifier ici si le total % POMODORO_DURATION === 0
            
            setDisplaySeconds(total);
        }, 1000);
    } else {
        setDisplaySeconds(initialTime);
    }

    return () => clearInterval(interval);
  }, [activeTimer, initialTime]);

  const handleToggle = () => {
      if (isRunning) {
          // Arrêter : Calculer le total final et les pomodoros
          const elapsed = Math.floor((Date.now() - activeTimer.startTime) / 1000);
          const finalTotal = activeTimer.baseSeconds + elapsed;
          const newPomodoros = initialPomodoros + Math.floor(elapsed / POMODORO_DURATION);
          stopTimer(itemId, finalTotal, newPomodoros);
      } else {
          // Démarrer
          startTimer(itemId, initialTime);
      }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`mt-3 flex items-center justify-between p-3 rounded-xl border transition-all ${
        isRunning 
        ? 'bg-primary/10 border-primary/40 shadow-[0_0_15px_rgba(139,92,246,0.1)]' 
        : 'bg-primary/5 dark:bg-white/5 border-primary/10 hover:border-primary/30'
    }`}>
        <div className="flex flex-col">
            <span className={`text-[10px] font-bold uppercase tracking-widest mb-1 flex items-center gap-1 ${isRunning ? 'text-primary' : 'text-primary/60'}`}>
                <IconClock className="w-2.5 h-2.5" /> {isRunning ? 'Focus en cours' : 'Session Focus'}
            </span>
            <div className="flex items-baseline gap-2">
                <span className={`text-xl font-mono font-bold tabular-nums ${isRunning ? 'text-primary' : 'text-slate-800 dark:text-white'}`}>
                    {formatTime(displaySeconds)}
                </span>
                {!isRunning && initialTime > 0 && <span className="text-[10px] text-slate-400 font-medium">Total: {Math.floor(initialTime / 60)}m</span>}
            </div>
        </div>

        <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
                <div className="flex gap-0.5">
                    {Array.from({ length: Math.min(initialPomodoros, 5) }).map((_, i) => (
                        <div key={i} className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-primary animate-pulse' : 'bg-primary/40'}`} />
                    ))}
                    {initialPomodoros > 5 && <span className="text-[8px] font-bold text-primary">+{initialPomodoros - 5}</span>}
                </div>
                <span className="text-[9px] font-bold text-slate-400 uppercase mt-1">
                    {initialPomodoros} cycles
                </span>
            </div>

            <button 
                onClick={handleToggle}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isRunning 
                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20 rotate-90' 
                    : 'bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 active:scale-95'
                }`}
            >
                {isRunning ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect width="4" height="16" x="6" y="4" rx="1"/><rect width="4" height="16" x="14" y="4" rx="1"/></svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="m7 3 14 9-14 9z"/></svg>
                )}
            </button>
        </div>
    </div>
  );
};

export default FocusTimer;
