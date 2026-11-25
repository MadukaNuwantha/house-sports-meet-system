"use client";

import { useSyncExternalStore } from "react";

let cached: Date | null = null;
const subscribe = () => () => {};
const getSnapshot = () => (cached ??= new Date());
const getServerSnapshot = () => null;

/** Current time, read only in the browser (null during server prerender). */
export function useNow(): Date | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
