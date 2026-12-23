"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useStill } from "@/lib/useStill";
import { Check, RotateCw, TriangleAlert } from "lucide-react";
import { glide } from "@/lib/motion";

export type ProgressState = "idle" | "running" | "done";

// The button becomes its own progress bar. `value` is the real count of
// finished checks, never a timer pretending to be one.
export function ProgressButton({ state, value, total, idle, done, ok, onClick }: { state: ProgressState; value: number; total: number; idle: string; done: string; ok: boolean; onClick: () => void }) {
  const still = useStill();
  const running = state === "running";

  return (
    <motion.button
      type="button"
      onClick={() => { if (state === "idle") onClick(); }}
      aria-disabled={state !== "idle"}
      whileTap={state === "idle" && !still ? { scale: 0.96 } : undefined}
      initial={false}
      animate={{ height: running ? "0.875rem" : "3rem" }}
      transition={still ? { duration: 0 } : glide}
      className="relative grid w-49 shrink-0 place-items-center overflow-hidden rounded-full bg-sunken text-sm font-semibold"
    >
      <motion.span
        aria-hidden
        initial={false}
        animate={{ scaleX: running ? Math.max(0.05, value / total) : state === "done" ? 1 : 0, opacity: state === "idle" ? 0 : 1 }}
        transition={still ? { duration: 0 } : glide}
        className={`absolute inset-0 origin-left transition-colors ${state === "done" && !ok ? "bg-ink" : "bg-slime"}`}
      />
      <AnimatePresence initial={false} mode="popLayout">
        {!running && (
          <motion.span
            key={state}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={still ? { duration: 0 } : glide}
            className={`relative flex items-center gap-2 whitespace-nowrap ${state !== "done" ? "text-ink" : ok ? "text-slime-ink" : "text-bg"}`}
          >
            {state === "done" ? ok ? <Check size={16} strokeWidth={2.6} /> : <TriangleAlert size={16} /> : <RotateCw size={15} />}
            {state === "done" ? done : idle}
          </motion.span>
        )}
      </AnimatePresence>
      <span role="status" className="sr-only">{running ? "Checking" : state === "done" ? done : ""}</span>
    </motion.button>
  );
}
