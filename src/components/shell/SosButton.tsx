import React, { useRef, useState, useEffect } from 'react';

interface SosButtonProps {
  onTap: () => void;
  onHoldImmediate: () => void;
  variant?: 'bottom-nav' | 'rail';
}

const HOLD_DURATION_MS = 1500;

export const SosButton: React.FC<SosButtonProps> = ({
  onTap,
  onHoldImmediate,
  variant = 'bottom-nav',
}) => {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const firedRef = useRef(false);

  const cleanup = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    startTimeRef.current = null;
    setHolding(false);
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerDown = () => {
    firedRef.current = false;
    setHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (!startTimeRef.current) return;
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(pct);

      if (pct >= 1) {
        firedRef.current = true;
        cleanup();
        if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
        onHoldImmediate();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handlePointerUp = () => {
    if (!holding) return;
    const wasFired = firedRef.current;
    cleanup();
    if (!wasFired) {
      onTap();
    }
  };

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  if (variant === 'rail') {
    return (
      <div className="relative flex flex-col items-center">
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={cleanup}
          onPointerCancel={cleanup}
          aria-label="SOS Emergency — tap for countdown or hold 1.5 seconds to send immediately"
          className="relative w-[72px] h-[72px] rounded-full bg-sos text-white font-bold text-[15px] tracking-wider flex items-center justify-center shadow-lg transition-transform duration-100 active:scale-[0.97] cursor-pointer select-none touch-none"
        >
          <svg
            className="absolute -inset-1 w-[80px] h-[80px] -rotate-90 pointer-events-none"
            viewBox="0 0 72 72"
          >
            <circle
              cx="36"
              cy="36"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-sos/25"
            />
            {holding && (
              <circle
                cx="36"
                cy="36"
                r={radius}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            )}
          </svg>
          <span>SOS</span>
        </button>
        <span className="text-[11px] text-ink-3 mt-1.5 text-center">
          Tap or hold 1.5s
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center -mt-6 mx-3">
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={cleanup}
        onPointerCancel={cleanup}
        aria-label="SOS Emergency — tap for countdown or hold 1.5 seconds to send immediately"
        className="relative w-[72px] h-[72px] rounded-full bg-sos text-white font-bold text-[15px] tracking-wider flex flex-col items-center justify-center shadow-xl border-4 border-bg transition-transform duration-100 active:scale-[0.97] cursor-pointer select-none touch-none"
      >
        <svg
          className="absolute -inset-1.5 w-[76px] h-[76px] -rotate-90 pointer-events-none"
          viewBox="0 0 72 72"
        >
          {holding && (
            <circle
              cx="36"
              cy="36"
              r={radius}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
            />
          )}
        </svg>
        <span className="leading-none">SOS</span>
        <span className="text-[9px] font-medium opacity-85 mt-0.5 leading-none">
          {holding ? 'HOLD' : 'TAP/HOLD'}
        </span>
      </button>
    </div>
  );
};
