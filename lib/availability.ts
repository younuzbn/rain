"use client";

import { useEffect, useState } from "react";

/**
 * Nights that can't be booked (YYYY-MM-DD, the night that starts on that day),
 * from the Rain Homestay backend through /api/availability.
 */
let cache: Promise<Set<string>> | null = null;
const listeners = new Set<(nights: Set<string>) => void>();

function load() {
  cache ??= fetch("/api/availability", { cache: "no-store" })
    .then((response) => (response.ok ? response.json() : { unavailable: [] }))
    .then((payload: { unavailable?: string[] }) => new Set(payload.unavailable ?? []))
    .catch(() => new Set<string>());
  return cache;
}

/** Fetches again, for example after a booking was sent. */
export function refreshUnavailable() {
  cache = null;
  load().then((nights) => listeners.forEach((listener) => listener(nights)));
}

export function useUnavailable() {
  const [nights, setNights] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    let alive = true;
    const update = (next: Set<string>) => {
      if (alive) setNights(next);
    };
    listeners.add(update);
    load().then(update);
    return () => {
      alive = false;
      listeners.delete(update);
    };
  }, []);
  return nights;
}

/** The latest check-out allowed after `arrive`: the first closed night on or after it. */
export function lastDepartFor(arrive: string, unavailable: Set<string>) {
  let limit = "";
  for (const night of unavailable) {
    if (night >= arrive && (!limit || night < limit)) limit = night;
  }
  return limit;
}

export function rangeIsFree(arrive: string, depart: string, unavailable: Set<string>) {
  if (!arrive || !depart) return true;
  const limit = lastDepartFor(arrive, unavailable);
  return !limit || depart <= limit;
}
