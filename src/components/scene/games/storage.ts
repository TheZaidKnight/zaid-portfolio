import { useCallback, useSyncExternalStore } from "react";

/** Values this visit, so scores still work where storage is blocked. */
const values = new Map<string, number>();
const listeners = new Set<() => void>();

function read(key: string) {
  const known = values.get(key);
  if (known !== undefined) return known;
  let stored = 0;
  try {
    stored = Number(localStorage.getItem(key)) || 0;
  } catch {}
  values.set(key, stored);
  return stored;
}

function write(key: string, value: number) {
  values.set(key, value);
  try {
    localStorage.setItem(key, String(value));
  } catch {}
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

/** A number kept in localStorage. Reads as 0 on the server and while hydrating. */
export function useStoredNumber(key: string) {
  const value = useSyncExternalStore(subscribe, () => read(key), () => 0);
  const save = useCallback((next: number) => write(key, next), [key]);
  return [value, save] as const;
}
