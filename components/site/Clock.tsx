"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStill } from "@/lib/useStill";
import { identity } from "@/lib/data";
import { glide } from "@/lib/motion";

const subscribe = (cb: () => void) => {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
};
const read = () => new Date(Date.now() + identity.utcOffset * 3600_000).toISOString().slice(11, 16);

// My local time, so you know whether to expect a reply now or in the morning.
export function Clock() {
  const time = useSyncExternalStore(subscribe, read, () => null);
  const still = useStill();
  if (!time) return <span aria-hidden className="skel inline-block h-[1em] w-[2.6em] rounded align-middle" />;
  return (
    <time className="inline-flex tabular-nums" aria-label={time}>
      {time.split("").map((c, i) => (
        <span key={i} aria-hidden className="relative inline-block h-[1.3em] overflow-hidden leading-[1.3em]">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={c} className="inline-block" initial={still ? false : { y: "100%" }} animate={{ y: 0 }} exit={still ? { opacity: 0 } : { y: "-100%" }} transition={glide}>{c}</motion.span>
          </AnimatePresence>
        </span>
      ))}
    </time>
  );
}
