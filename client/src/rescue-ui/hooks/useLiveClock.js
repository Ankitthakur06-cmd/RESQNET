import { useEffect, useState } from 'react';

/** Ticks every `intervalMs`, used to keep elapsed-time displays live. */
export function useLiveClock(intervalMs = 1000) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
