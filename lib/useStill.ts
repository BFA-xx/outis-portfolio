import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const watch = (changed: () => void) => {
  const m = window.matchMedia(query);
  m.addEventListener("change", changed);
  return () => m.removeEventListener("change", changed);
};

/**
 * True when the visitor has asked for less motion. Unlike framer's version it
 * says no until the page has hydrated, so the first client render matches the
 * server's. When it didn't, React rebuilt the page and dropped the theme.
 */
export const useStill = () => useSyncExternalStore(watch, () => window.matchMedia(query).matches, () => false);
