"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useStill } from "@/lib/useStill";

const FIELD = 56; // px around the button where the pull starts
const PULL = 0.17;

// Leans toward the pointer before it arrives. The label travels further than
// the shell, which is what makes it feel like it's under tension.
export function Magnetic({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const still = useStill();
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, { stiffness: 190, damping: 13, mass: 0.35 });
  const y = useSpring(ty, { stiffness: 190, damping: 13, mass: 0.35 });
  const innerX = useTransform(x, (v) => v * 0.45);
  const innerY = useTransform(y, (v) => v * 0.45);

  useEffect(() => {
    if (still || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      // r already includes the current offset, so take it back out.
      const cx = r.left + r.width / 2 - x.get();
      const cy = r.top + r.height / 2 - y.get();
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const near = Math.abs(dx) < r.width / 2 + FIELD && Math.abs(dy) < r.height / 2 + FIELD;
      tx.set(near ? dx * PULL : 0);
      ty.set(near ? dy * PULL : 0);
    };
    const leave = () => { tx.set(0); ty.set(0); };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [still, tx, ty, x, y]);

  return (
    <motion.span ref={ref} style={{ x, y }} whileTap={{ scale: 0.95 }} className={`inline-flex rounded-full ${className ?? ""}`}>
      <motion.span style={{ x: innerX, y: innerY }} className="inline-flex items-center gap-2">
        {children}
      </motion.span>
    </motion.span>
  );
}
