"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { prettyUrl, projects } from "@/lib/data";
import { glide } from "@/lib/motion";
import { ProgressButton, type ProgressState } from "../ui/ProgressButton";

type Reading = { up: boolean; ms: number } | "none";
const board = projects.filter((p) => p.pingable);
const LANES = 4;

async function ping(slug: string): Promise<Reading> {
  try {
    const res = await fetch(`/api/status?slug=${slug}`);
    if (!res.ok) return "none";
    const { up, ms } = await res.json();
    return { up, ms };
  } catch {
    return "none";
  }
}

export function Status() {
  const root = useRef<HTMLElement>(null);
  const seen = useInView(root, { once: true, amount: 0.25 });
  const [readings, setReadings] = useState<Record<string, Reading>>({});
  const [state, setState] = useState<ProgressState>("idle");
  const busy = useRef(false);

  const check = async () => {
    if (busy.current) return;
    busy.current = true;
    setReadings({});
    setState("running");
    const queue = [...board];
    await Promise.all(Array.from({ length: LANES }, async () => {
      for (let p = queue.shift(); p; p = queue.shift()) {
        const { slug } = p;
        const reading = await ping(slug);
        setReadings((r) => ({ ...r, [slug]: reading }));
      }
    }));
    setState("done");
    setTimeout(() => { setState("idle"); busy.current = false; }, 3200);
  };

  const first = useRef(check);
  useEffect(() => { if (seen) first.current(); }, [seen]);

  const got = Object.values(readings);
  const up = got.filter((r) => r !== "none" && r.up).length;
  const summary = `${up} of ${board.length} up`;

  return (
    <section ref={root} id="status" className="screen pb-16 pt-20 lg:pb-10">
      <div className="shell grid items-center gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
      <div>
        <h2 className="title">Is it still running?</h2>
        <p className="mt-5 max-w-[42ch] leading-relaxed text-ink-2">
          Anyone can post a screenshot. This page knocks on every one of these when you get here and tells you who answers.
        </p>
        <div className="mt-8 flex h-12 items-center">
          <ProgressButton state={state} value={got.length} total={board.length} idle="Check again" done={summary} ok={up === board.length} onClick={check} />
        </div>
      </div>

      <ul className="border-t border-line">
        {board.map((p) => {
          const r = readings[p.slug];
          return (
            <li key={p.slug} className="border-b border-line">
              <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 py-4 transition-[padding] duration-300 hover:lg:pl-3 lg:py-[min(1rem,1.75svh)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_8.5rem]">
                <span className="flex min-w-0 items-center gap-1.5 font-semibold tracking-tight">
                  <span className="truncate">{p.name}</span>
                  <ArrowUpRight size={15} aria-hidden className="shrink-0 text-ink-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                </span>
                <span className="hidden truncate text-sm text-ink-3 sm:block">{prettyUrl(p.liveUrl)}</span>
                <span className="relative flex h-6 w-[7.5rem] items-center justify-end text-sm tabular-nums sm:w-auto">
                  <AnimatePresence initial={false}>
                    {r ? (
                      <motion.span key="reading" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={glide} className="absolute inset-0 flex items-center justify-end gap-2.5">
                        {r === "none" ? <span className="text-ink-3">No reading</span> : (
                          <>
                            <span className="text-ink-2">{r.up ? `${r.ms} ms` : "No answer"}</span>
                            <span aria-hidden className={`size-2 rounded-full ${r.up ? "pulse bg-slime" : "bg-[#e2543c]"}`} />
                            <span className="sr-only">{r.up ? "up" : "down"}</span>
                          </>
                        )}
                      </motion.span>
                    ) : (
                      <motion.span key="skel" exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="skel absolute right-0 h-4 w-20 rounded-full" />
                    )}
                  </AnimatePresence>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      </div>
    </section>
  );
}
