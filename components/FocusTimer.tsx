
import React, { useState, useEffect, useRef } from 'react';
import { IconClock, IconSparkles } from './ui/Icons';

interface FocusTimerProps {
  itemId: string;
  initialTime?: number;
  initialPomodoros?: number;
  onUpdate: (seconds: number, pomodoros: number) => void;
}

const FocusTimer: React.FC<FocusTimerProps> = ({ itemId, initialTime = 0, initialPomodoros = 0, onUpdate }) => {
  const [seconds, setSeconds] = useState(0); // Temps session actuelle
  const [totalSeconds, setTotalSeconds] = useState(initialTime);
  const [pomodoros, setPomodoros] = useState(initialPomodoros);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const POMODORO_DURATION = 25 * 60; // 25 minutes

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setSeconds(prev => {
          const next = prev + 1;
          
          // Déclenchement d'un pomodoro
          if (next > 0 && next % POMODORO_DURATION === 0) {
            handlePomodoroComplete();
          }
          
          return next;
        });
        setTotalSeconds(prev => prev + 1);
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      // Sauvegarder en base quand on met en pause
      onUpdate(totalSeconds, pomodoros);
    }

    return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, totalSeconds, pomodoros, onUpdate]);

  const handlePomodoroComplete = () => {
    setPomodoros(p => p + 1);
    // Notification sonore basique via l'API Web Audio
    try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.5);
    } catch (e) { console.warn("Audio error", e); }

    // Notification système
    if ("Notification" in window && Notification.permission === "granted") {
        new Notification("🍅 Pomodoro Terminé !", { body: "C'est l'heure d'une courte pause de 5 minutes." });
    } else if ("Notification" in window && Notification.permission !== "denied") {
        Notification.requestPermission();
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="mt-3 flex items-center justify-between p-3 bg-primary/5 dark:bg-white/5 rounded-xl border border-primary/10 transition-all hover:border-primary/30">
        <div className="flex flex-col">
            <span className="text-[10px] font-bold text-primary/60 uppercase tracking-widest mb-1 flex items-center gap-1">
                <IconClock className="w-2.5 h-2.5" /> Session Focus
            </span>
            <div className="flex items-baseline gap-2">
                <span className="text-xl font-mono font-bold text-slate-800 dark:text-white tabular-nums">
                    {formatTime(seconds)}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Total: {Math.floor(totalSeconds / 60)}m</span>
            </div>
        </div>

        <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
                <div className="flex gap-0.5">
                    {Array.from({ length: Math.min(pomodoros, 5) }).map((_, i) => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                    ))}
                    {pomodoros > 5 && <span className="text-[8px] font-bold text-primary">+{pomodoros - 5}</span>}
                </div>
                <span className="text-[9px] font-bold text-slate-400 uppercase mt-1">
                    {pomodoros} cycles
                </span>
            </div>

            <button 
                onClick={() => setIsRunning(!isRunning)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isRunning 
                    ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20' 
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
