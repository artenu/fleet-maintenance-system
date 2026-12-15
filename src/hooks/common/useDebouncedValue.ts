// src/hooks/common/useDebouncedValue.ts
import { useEffect, useState } from "react";

/** Nilai yang baru berubah setelah pengguna berhenti mengetik */
export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}
