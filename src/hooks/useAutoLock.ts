import { useEffect, useRef } from 'react';

export function useAutoLock(minutes: number, isUnlocked: boolean, onLock: () => void) {
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isUnlocked || minutes <= 0) return;

    const resetTimer = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        onLock();
      }, minutes * 60 * 1000);
    };

    const events = ['pointerdown', 'keydown', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [minutes, isUnlocked, onLock]);
}
