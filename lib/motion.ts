import type { Transition } from "framer-motion";

// Three springs cover the whole site.
export const snap: Transition = { type: "spring", stiffness: 520, damping: 34 };
export const glide: Transition = { type: "spring", stiffness: 260, damping: 28 };
export const loose: Transition = { type: "spring", stiffness: 170, damping: 14, mass: 0.6 };

export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
