'use client';

import React, { useState, useEffect } from 'react';
import { Clock, Sparkles } from 'lucide-react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    // Target: Christmas Eve 2026 at 20:00 (8:00 PM)
    const targetDate = new Date('2026-12-24T20:00:00');

    const updateCountdown = () => {
      const now = new Date();
      const difference = targetDate.getTime() - now.getTime();

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-md mx-auto my-3 px-3 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#0e2c1f] to-emerald-950/80 border border-amber-500/30 shadow-lg text-center">
      <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-amber-300 uppercase tracking-wider mb-1.5">
        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
        <span>Cuenta Regresiva para Nuestro Intercambio</span>
      </div>

      <div className="grid grid-cols-4 gap-2 max-w-[280px] mx-auto">
        <div className="bg-black/40 rounded-xl py-1 px-1 border border-white/5">
          <div className="text-lg font-bold font-mono text-white">{timeLeft.days}</div>
          <div className="text-[9px] text-emerald-300/70 uppercase">Días</div>
        </div>
        <div className="bg-black/40 rounded-xl py-1 px-1 border border-white/5">
          <div className="text-lg font-bold font-mono text-white">{String(timeLeft.hours).padStart(2, '0')}</div>
          <div className="text-[9px] text-emerald-300/70 uppercase">Horas</div>
        </div>
        <div className="bg-black/40 rounded-xl py-1 px-1 border border-white/5">
          <div className="text-lg font-bold font-mono text-white">{String(timeLeft.minutes).padStart(2, '0')}</div>
          <div className="text-[9px] text-emerald-300/70 uppercase">Min</div>
        </div>
        <div className="bg-black/40 rounded-xl py-1 px-1 border border-white/5">
          <div className="text-lg font-bold font-mono text-amber-300">{String(timeLeft.seconds).padStart(2, '0')}</div>
          <div className="text-[9px] text-amber-300/70 uppercase">Seg</div>
        </div>
      </div>
    </div>
  );
}
