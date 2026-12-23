"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useStill } from "@/lib/useStill";
import { Check } from "lucide-react";

type Phase = "idle" | "holding" | "armed" | "done";
const HOLD = 0.9; // seconds

// Press and hold to fill it, let go to send. Slide off or let go early and it
// drains. The action runs on release rather than on a timer, because phones
// only let a page open another app from a real touch ending.
export function HoldButton({
  idle,
  armed,
  done,
  disabled,
  onConfirm,
}: {
  idle: string;
  armed: string;
  done: string;
  disabled?: boolean;
  onConfirm: () => void;
}) {
  const [phase, setPhaseState] = useState<Phase>("idle");
  const phaseRef = useRef<Phase>("idle");
  const still = useStill();
  const fill = useMotionValue(0);
  const clip = useTransform(fill, (v) => `inset(0 ${100 - v * 100}% 0 0 round 999px)`);
  const run = useRef<ReturnType<typeof animate> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setPhase = (p: Phase) => { phaseRef.current = p; setPhaseState(p); };

  useEffect(() => () => { run.current?.stop(); if (timer.current) clearTimeout(timer.current); }, []);

  const start = () => {
    if (disabled || phaseRef.current === "holding" || phaseRef.current === "armed") return;
    if (timer.current) clearTimeout(timer.current);
    if (phaseRef.current === "done") fill.set(0);
    setPhase("holding");
    run.current?.stop();
    run.current = animate(fill, 1, {
      duration: HOLD * (1 - fill.get()),
      ease: "linear",
      onComplete: () => { setPhase("armed"); navigator.vibrate?.(12); },
    });
  };

  const drain = () => {
    if (phaseRef.current !== "holding" && phaseRef.current !== "armed") return;
    setPhase("idle");
    run.current?.stop();
    run.current = animate(fill, 0, { type: "spring", stiffness: 260, damping: 32 });
  };

  const confirm = () => {
    setPhase("done");
    run.current?.stop();
    fill.set(1);
    onConfirm();
    timer.current = setTimeout(() => { setPhase("idle"); run.current = animate(fill, 0, { duration: 0.4 }); }, 3200);
  };

  const end = () => (phaseRef.current === "armed" ? confirm() : drain());

  const text = phase === "armed" ? armed : phase === "done" ? done : idle;
  const face = (
    <span className="flex items-center justify-center gap-2">
      {phase === "done" && <Check size={17} strokeWidth={2.6} />}
      {text}
    </span>
  );

  return (
    <>
      <motion.button
        type="button"
        disabled={disabled}
        aria-describedby="hold-hint"
        onPointerDown={(e) => { if (e.button === 0) { e.currentTarget.setPointerCapture(e.pointerId); start(); } }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const off = e.clientX < r.left - 24 || e.clientX > r.right + 24 || e.clientY < r.top - 24 || e.clientY > r.bottom + 24;
          if (off) drain();
        }}
        onPointerUp={end}
        onPointerCancel={drain}
        onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
        onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); end(); } }}
        onBlur={drain}
        // Assistive tech fires a bare click with no press behind it. Honour it.
        onClick={(e) => { if (e.detail === 0 && phaseRef.current === "idle") confirm(); }}
        onContextMenu={(e) => e.preventDefault()}
        animate={still ? undefined : { scaleX: phase === "holding" ? 0.985 : 1, scaleY: phase === "holding" ? 0.93 : phase === "armed" ? 1.05 : 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 16 }}
        className="btn relative h-14 w-full touch-manipulation overflow-hidden bg-ink text-bg disabled:bg-transparent disabled:text-ink-3 disabled:shadow-[inset_0_0_0_1.5px_var(--line)] [-webkit-touch-callout:none]"
      >
        {face}
        {/* Same label again in the filled colours, uncovered by the fill. */}
        <motion.span aria-hidden style={{ clipPath: clip }} className="absolute inset-0 grid place-items-center rounded-full bg-slime text-slime-ink">
          {face}
        </motion.span>
      </motion.button>
      <span role="status" className="sr-only">{phase === "armed" ? armed : phase === "done" ? done : ""}</span>
    </>
  );
}
