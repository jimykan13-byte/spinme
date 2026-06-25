import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { WheelItem } from '../types';
import { playWinSound } from '../utils/audio';

interface WinnerModalProps {
  winner: WheelItem | null;
  onClose: () => void;
  confettiEnabled: boolean;
  soundEnabled: boolean;
  victorySound?: string;
  winnerMessage: string;
}

export function WinnerModal({ winner, onClose, confettiEnabled, soundEnabled, victorySound = 'win1', winnerMessage }: WinnerModalProps) {
  useEffect(() => {
    if (winner) {
      if (soundEnabled) {
        playWinSound(victorySound);
      }
      if (confettiEnabled) {
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

        const interval: any = setInterval(function() {
          const timeLeft = animationEnd - Date.now();

          if (timeLeft <= 0) {
            return clearInterval(interval);
          }

          const particleCount = 50 * (timeLeft / duration);
          confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
          confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
        }, 250);
      }
    }
  }, [winner, confettiEnabled, soundEnabled]);

  if (!winner) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden max-w-sm w-full transform transition-all scale-100 flex flex-col animate-in zoom-in-95 duration-500 delay-100 font-sans select-none">
        <div className="p-8 text-center" style={{ backgroundColor: winner.color }}>
          <h2 className="text-3xl font-black text-white drop-shadow-md mb-2">{winnerMessage}</h2>
        </div>
        <div className="p-8 bg-slate-900 text-center">
          <div className="text-4xl font-extrabold text-white mb-6 py-4 px-6 border-4 border-dashed border-slate-700/50 rounded-2xl bg-slate-800/20">
            {winner.name}
          </div>
          <button
            onClick={onClose}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-lg transition-colors shadow-[0_0_20px_rgba(79,70,229,0.4)] active:scale-95"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
