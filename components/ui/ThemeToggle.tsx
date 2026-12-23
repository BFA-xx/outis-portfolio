"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { motion, useMotionValue, useSpring, useTransform, useVelocity } from "framer-motion";
import { useStill } from "@/lib/useStill";
import { Moon, Sun } from "lucide-react";
import { clamp } from "@/lib/motion";

type Theme = "light" | "dark";
const TRAVEL = 24;

const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};

function apply(next: Theme) {
  document.documentElement.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#08090c" : "#f4f7f1");
  try { localStorage.setItem("theme", next); } catch { /* private mode */ }
}

// The knob stretches along its own velocity and flattens under a press, so it
// reads as something soft being thrown from one side to the other.
export function ThemeToggle() {
  const theme = useSyncExternalStore<Theme>(subscribe, read, () => "light");
  const dark = theme === "dark";
  const still = useStill();
  const ref = useRef<HTMLButtonElement>(null);

  const target = useMotionValue(0);
  const x = useSpring(target, still ? { duration: 0.01 } : { stiffness: 480, damping: 27 });
  const slide = useTransform(x, (v) => `${v / 16}rem`);
  const speed = useVelocity(x);
  const scaleX = useTransform(speed, (v) => (still ? 1 : 1 + clamp(Math.abs(v) / 900, 0, 0.55)));
  const scaleY = useTransform(scaleX, (v) => 1 / v);

  useEffect(() => { target.set(dark ? TRAVEL : 0); }, [dark, target]);

  const toggle = () => {
    const next: Theme = dark ? "light" : "dark";
    const r = ref.current?.getBoundingClientRect();
    if (still || !document.startViewTransition || !r) return apply(next);
    document.documentElement.style.setProperty("--tx", `${r.left + r.width / 2}px`);
    document.documentElement.style.setProperty("--ty", `${r.top + r.height / 2}px`);
    document.startViewTransition(() => flushSync(() => apply(next)));
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      onClick={toggle}
      initial="rest"
      whileTap="press"
      className="relative h-8 w-14 shrink-0 rounded-full bg-sunken shadow-[inset_0_0_0_1px_var(--line)]"
    >
      <motion.span style={{ x: slide, scaleX, scaleY }} className="absolute left-1 top-1 block size-6">
        <motion.span
          variants={{ rest: { scaleX: 1, scaleY: 1 }, press: { scaleX: 1.25, scaleY: 0.78 } }}
          transition={{ type: "spring", stiffness: 600, damping: 18 }}
          className="grid size-6 place-items-center rounded-full bg-slime text-slime-ink"
        >
          {dark ? <Moon size={13} strokeWidth={2.6} /> : <Sun size={13} strokeWidth={2.6} />}
        </motion.span>
      </motion.span>
    </motion.button>
  );
}
