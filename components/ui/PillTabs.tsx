"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useStill } from "@/lib/useStill";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const LEAD = { stiffness: 620, damping: 40 };
const TRAIL = { stiffness: 260, damping: 28 };

export interface PillItem {
  id: string;
  label: string;
  count?: number;
  href?: string;
}

// One pill, two edges. The edge facing the tap leaves first and the other
// follows, so the pill stretches across the gap instead of sliding over it.
export function PillTabs({
  items,
  active,
  onSelect,
  label,
  tone = "slime",
  dense = false,
  className = "",
}: {
  items: readonly PillItem[];
  active: string | null;
  onSelect?: (id: string) => void;
  /** Names the group for screen readers. */
  label: string;
  tone?: "slime" | "ink";
  /** Tighter padding, for six tabs across a phone. */
  dense?: boolean;
  className?: string;
}) {
  const still = useStill();
  const wrap = useRef<HTMLDivElement>(null);
  const placed = useRef(false);

  const l = useMotionValue(0);
  const r = useMotionValue(0);
  const leftFast = useSpring(l, LEAD);
  const leftSlow = useSpring(l, TRAIL);
  const rightFast = useSpring(r, LEAD);
  const rightSlow = useSpring(r, TRAIL);
  const x = useTransform([leftFast, leftSlow], ([a, b]: number[]) => Math.min(a, b));
  const end = useTransform([rightFast, rightSlow], ([a, b]: number[]) => Math.max(a, b));
  const width = useTransform([x, end], ([a, b]: number[]) => Math.max(0, b - a));

  useIsoLayoutEffect(() => {
    const box = wrap.current;
    if (!box) return;
    const place = (jump: boolean) => {
      const el = box.querySelector<HTMLElement>('[data-on="true"]');
      if (!el) return;
      const left = el.offsetLeft;
      const right = left + el.offsetWidth;
      l.set(left);
      r.set(right);
      if (jump) {
        [leftFast, leftSlow].forEach((m) => m.jump(left));
        [rightFast, rightSlow].forEach((m) => m.jump(right));
      }
      // Keep the active tab in view when the row itself scrolls.
      if (box.scrollWidth > box.clientWidth) {
        box.scrollTo({ left: left - (box.clientWidth - el.offsetWidth) / 2, behavior: jump || still ? "auto" : "smooth" });
      }
    };
    place(!placed.current || !!still);
    placed.current = !!active;
    const ro = new ResizeObserver(() => place(true));
    ro.observe(box);
    return () => ro.disconnect();
  }, [active, still, l, r, leftFast, leftSlow, rightFast, rightSlow]);

  const on = tone === "slime" ? "text-slime-ink" : "text-bg";

  return (
    <div ref={wrap} role="group" aria-label={label} className={`no-scrollbar relative flex overflow-x-auto rounded-full bg-sunken p-1 ${className}`}>
      <motion.span
        aria-hidden
        style={{ x, width }}
        className={`absolute left-0 top-1 h-10 rounded-full ${tone === "slime" ? "bg-slime" : "bg-ink"} ${active ? "" : "opacity-0"}`}
      />
      {items.map((item) => {
        const isOn = item.id === active;
        const cls = `relative z-10 flex h-10 shrink-0 items-center gap-1.5 rounded-full ${dense ? "px-2.5 max-[374px]:px-2" : "px-4"} text-sm font-medium transition-colors duration-200 ${isOn ? on : "text-ink-2 hover:text-ink"}`;
        const inner = (
          <>
            {item.label}
            {item.count !== undefined && <span className={`tabular-nums text-xs ${isOn ? "opacity-70" : "text-ink-3"}`}>{item.count}</span>}
          </>
        );
        return item.href ? (
          <a key={item.id} href={item.href} data-on={isOn} aria-current={isOn ? "location" : undefined} className={cls}>{inner}</a>
        ) : (
          <button key={item.id} type="button" data-on={isOn} aria-pressed={isOn} onClick={() => onSelect?.(item.id)} className={cls}>{inner}</button>
        );
      })}
    </div>
  );
}
