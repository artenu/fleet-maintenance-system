import { useEffect, useState } from "react";

const DEFAULT_COOLDOWN_SECONDS = 60;

function secondsLeft(lockedUntil: number): number {
  return Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));
}

/** Hitung mundur setelah login diblokir (429) */
export function useLoginCooldown() {
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [remaining, setRemaining] = useState<number>(0);

  useEffect(() => {
    if (lockedUntil === null) {
      return;
    }
    const timer = window.setInterval(() => {
      const left = secondsLeft(lockedUntil);
      setRemaining(left);
      if (left === 0) {
        setLockedUntil(null);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockedUntil]);

  const startCooldown = (seconds: number = DEFAULT_COOLDOWN_SECONDS) => {
    setLockedUntil(Date.now() + seconds * 1000);
    setRemaining(seconds);
  };

  return { isLocked: remaining > 0, remaining, startCooldown };
}
