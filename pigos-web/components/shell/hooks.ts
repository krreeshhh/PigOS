"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

function subscribeToClock(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}

/**
 * SSR-safe wall clock. The server renders a placeholder, and React swaps in
 * the real time once hydrated, then re-reads it every second.
 */
export function useNow(): Date | null {
  const seconds = useSyncExternalStore(
    subscribeToClock,
    () => Math.floor(Date.now() / 1000),
    () => 0,
  );

  return seconds === 0 ? null : new Date(seconds * 1000);
}

export function useUptime(): number {
  const [minutes, setMinutes] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(
      () => setMinutes((value) => Math.min(1440, value + 1)),
      60_000,
    );
    return () => window.clearInterval(timer);
  }, []);

  return minutes;
}

export function formatUptime(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}
