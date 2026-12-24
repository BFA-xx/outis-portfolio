"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useStill } from "@/lib/useStill";
import { ArrowLeft, ArrowRight, Lock, Pause, Play } from "lucide-react";
import { projectKinds, projects, type Project, type ProjectKind } from "@/lib/data";
import { clamp, glide } from "@/lib/motion";
import { PillTabs } from "../ui/PillTabs";
import { SearchExpand } from "../ui/SearchExpand";
import { SkeletonImage } from "../ui/SkeletonImage";

type Filter = "all" | ProjectKind;

const tabs = [
  { id: "all", label: "Everything", count: projects.length },
  ...projectKinds.map((k) => ({ ...k, count: projects.filter((p) => p.kind === k.id).length })),
];

const plain = (s: string) => s.toLowerCase().replace(/’/g, "'");
const haystack = (p: Project) => plain([p.name, p.category, p.tagline, p.summary, p.shipped, p.note ?? "", ...p.facts.map((f) => f.value), ...p.stack].join(" "));

export function Work() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);

  const shown = useMemo(() => {
    const words = plain(query).split(/\s+/).filter(Boolean);
    return projects.filter((p) => (filter === "all" || p.kind === filter) && words.every((w) => haystack(p).includes(w)));
  }, [filter, query]);

  return (
    <section id="work" className="screen overflow-x-clip pb-16 pt-20 lg:pb-8">
      <div className="shell">
        <h2 className="title">What I’ve shipped</h2>
        <div className="mt-[clamp(1.25rem,3svh,2rem)] flex items-center justify-between gap-3">
          <div className={`min-w-0 transition-opacity duration-200 ${searching ? "max-sm:pointer-events-none max-sm:w-0 max-sm:opacity-0" : ""}`}>
            <PillTabs items={tabs} active={filter} onSelect={(id) => setFilter(id as Filter)} label="Filter projects" />
          </div>
          <SearchExpand value={query} onChange={setQuery} onOpenChange={setSearching} placeholder="Name, chain or tool" />
        </div>
        <p role="status" className="sr-only">{shown.length} projects shown</p>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {shown.length > 0 ? <Rail key={shown.map((p) => p.slug).join()} items={shown} /> : (
          <motion.div key="none" className="shell" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
            <div className="mt-8 flex min-h-[20rem] flex-col items-start justify-center gap-5 border-y border-line py-12">
              <p className="text-2xl font-semibold tracking-tight">Nobody has built that yet.</p>
              <div className="flex flex-wrap gap-3">
                <a href="#start" className="btn btn-slime">Ask me to</a>
                <button type="button" className="btn btn-quiet" onClick={() => { setQuery(""); setFilter("all"); }}>Show everything</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

const mod = (n: number, m: number) => ((n % m) + m) % m;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Everything the frame loop needs to know about the row, in px. */
interface Size { step: number; total: number; lead: number; loop: boolean; cruise: number }

// A row that never stops until you want it to. It drifts by itself, eases to a
// halt under the cursor, and keeps whatever speed you throw it with. When too
// few projects match to fill the screen it simply lays them out and rests.
function Rail({ items }: { items: Project[] }) {
  const still = useStill();
  const row = useRef<HTMLUListElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const size = useMotionValue<Size>({ step: 1, total: 1, lead: 0, loop: false, cruise: 0 });
  const [loops, setLoops] = useState(items.length > 3);
  const [paused, setPaused] = useState(false);

  const lean = useMotionValue(0);
  const tilt = useSpring(lean, { stiffness: 210, damping: 19, mass: 0.6 });

  const now = useRef({ v: 0, way: -1, hover: false, focus: false, seen: false, waitUntil: 0, goal: null as number | null });
  const drag = useRef({ on: false, moved: false, id: 0, startX: 0, from: 0, lx: 0, lt: 0 });

  useIsoLayoutEffect(() => {
    const el = row.current;
    if (!el) return;
    const measure = () => {
      // Fractions matter here: a rounded width opens a seam where the loop joins.
      const wide = (e: Element) => e.getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(el).columnGap);
      const pad = parseFloat(getComputedStyle(el).paddingLeft);
      const step = wide(el.querySelector("[data-card]")!) + gap;
      const full = wide(probe.current!) + gap; // before any shrinking to fit
      const loop = items.length * full >= el.clientWidth + full;
      size.set({ step, total: items.length * step, lead: pad + step, loop, cruise: 0.058 * (parseFloat(getComputedStyle(document.documentElement).fontSize) / 16) });
      if (!loop) x.set(0);
      setLoops(loop);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { now.current.seen = e.isIntersecting; });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, [items, size, x, loops]);

  useAnimationFrame((t, delta) => {
    const s = now.current;
    const { loop, cruise: speed } = size.get();
    if (!loop || !s.seen) return;
    const dt = Math.min(delta, 48);

    if (s.goal !== null) {
      const next = x.get() + (s.goal - x.get()) * (still ? 1 : 1 - Math.exp(-dt / 130));
      s.v = (next - x.get()) / dt;
      x.set(next);
      if (Math.abs(s.goal - next) < 0.5) { x.set(s.goal); s.goal = null; s.v = 0; }
    } else if (!drag.current.on) {
      const rest = still || paused || s.hover || s.focus || t < s.waitUntil;
      const cruise = rest ? 0 : s.way * speed;
      // Same easing for "slow down, someone is looking" and "you threw it".
      s.v += (cruise - s.v) * (1 - Math.exp(-dt / (Math.abs(s.v) > 0.3 ? 420 : 190)));
      if (Math.abs(s.v) > 0.0005) x.set(x.get() + s.v * dt);
    } else if (performance.now() - drag.current.lt > 60) {
      s.v = 0;
    }
    // Drifting is too slow to lean, which also keeps the text crisp.
    const fast = Math.sign(s.v) * Math.max(0, Math.abs(s.v) - 0.12);
    lean.set(still ? 0 : clamp(-fast * 7, -15, 15));
  });

  // Sideways on a trackpad moves the row; up and down still scrolls the page.
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (!size.get().loop || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      now.current.goal = null;
      now.current.v = clamp(-e.deltaX / 16, -3, 3);
      if (e.deltaX) now.current.way = e.deltaX > 0 ? -1 : 1;
      x.set(x.get() - e.deltaX);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [size, x]);

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0 || !size.get().loop) return;
    now.current.goal = null;
    now.current.v = 0;
    drag.current = { on: true, moved: false, id: e.pointerId, startX: e.clientX, from: x.get(), lx: e.clientX, lt: performance.now() };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    const far = e.clientX - d.startX;
    if (!d.moved) {
      if (Math.abs(far) < 6) return;
      d.moved = true;
      row.current!.setPointerCapture(d.id);
    }
    const t = performance.now();
    now.current.v = now.current.v * 0.6 + ((e.clientX - d.lx) / Math.max(1, t - d.lt)) * 0.4;
    d.lx = e.clientX;
    d.lt = t;
    x.set(d.from + far);
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    const s = now.current;
    if (d.moved && Math.abs(s.v) > 0.05) s.way = Math.sign(s.v);
    if (performance.now() - d.lt > 80) s.v = 0;
    if (e.pointerType !== "mouse") s.waitUntil = performance.now() + 1600;
  };
  const nudge = (dir: 1 | -1) => {
    const { step } = size.get();
    const s = now.current;
    const from = s.goal ?? x.get();
    const at = -from / step;
    s.goal = -(dir > 0 ? Math.floor(at + 0.02) + 1 : Math.ceil(at - 0.02) - 1) * step;
    s.way = -dir;
    s.waitUntil = performance.now() + 2600;
  };
  // Tabbing to a card brings it to the front of the row.
  const reveal = (i: number) => {
    const { step, total, loop } = size.get();
    if (!loop) return;
    const here = mod(i * step + x.get(), total);
    now.current.goal = x.get() - (here > total / 2 ? here - total : here);
  };

  const share = useTransform(() => `${(mod(-x.get(), size.get().total) / size.get().total) * 100}%`);
  const wrapShare = useTransform(() => `${(mod(-x.get(), size.get().total) / size.get().total) * 100 - 100}%`);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.14 } }}>
      <span ref={probe} aria-hidden className="rail invisible absolute h-0 w-[var(--card)]" />
      <ul
        ref={row}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") now.current.hover = true; }}
        onPointerLeave={() => { now.current.hover = false; }}
        onFocus={(e) => { if (e.target.matches(":focus-visible")) now.current.focus = true; }}
        onBlur={() => { now.current.focus = false; }}
        onClickCapture={(e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } }}
        style={{ "--n": items.length, touchAction: "pan-y pinch-zoom" } as React.CSSProperties}
        className={`rail flex gap-[clamp(1rem,1.7vw,2rem)] px-[var(--gutter)] py-[clamp(1.25rem,3.4svh,2.25rem)] ${loops ? "cursor-grab active:cursor-grabbing" : "rail-fit"}`}
      >
        {items.map((p, i) => <Card key={p.slug} project={p} index={i} x={x} size={size} tilt={tilt} preload={i < 2} onFocus={() => reveal(i)} />)}
      </ul>
      <div className={`shell flex items-center gap-5 ${loops ? "" : "invisible"}`}>
        <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-sunken" aria-hidden>
          {[share, wrapShare].map((left, i) => (
            <motion.span key={i} className="absolute inset-y-0 rounded-full bg-ink" style={{ width: `${100 / items.length}%`, left }} />
          ))}
        </div>
        <div className="flex">
          {!still && (
            <button type="button" className="icon-btn" aria-label={paused ? "Start the projects moving" : "Stop the projects moving"} onClick={() => setPaused((v) => !v)}>
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </button>
          )}
          <button type="button" className="icon-btn" aria-label="Previous project" onClick={() => nudge(-1)}><ArrowLeft size={18} /></button>
          <button type="button" className="icon-btn" aria-label="Next project" onClick={() => nudge(1)}><ArrowRight size={18} /></button>
        </div>
      </div>
    </motion.div>
  );
}

function Card({ project: p, index, x, size, tilt, preload, onFocus }: { project: Project; index: number; x: MotionValue<number>; size: MotionValue<Size>; tilt: MotionValue<number>; preload: boolean; onFocus: () => void }) {
  // Once a card is fully off one side it comes back round on the other.
  const shift = useTransform(() => {
    const s = size.get();
    const v = x.get();
    return s.loop ? mod(index * s.step + v + s.lead, s.total) - s.lead - index * s.step : 0;
  });
  const roll = useTransform(tilt, (v) => v * -0.12);
  return (
    <motion.li data-card style={{ x: shift }} className="w-[var(--card)] shrink-0">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...glide, delay: Math.min(index, 4) * 0.05 }}
        style={{ rotateY: tilt, rotateZ: roll, transformPerspective: 900 }}
      >
        <Link href={`/work/${p.slug}`} draggable={false} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) onFocus(); }} className="group block select-none rounded-xl outline-offset-8">
          <SkeletonImage src={p.image} alt={p.imageAlt} sizes="(max-width: 600px) 80vw, 48vw" preload={preload} className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5" />
          <div className="mt-5 flex items-baseline justify-between gap-4">
            <h3 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
              {p.name}
              <ArrowRight size={17} aria-hidden className="-translate-x-1.5 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100" />
            </h3>
            <span className="shrink-0 text-sm text-ink-3">{p.shipped}</span>
          </div>
          <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-2">{p.tagline}</p>
          {p.access && <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-3"><Lock size={13} /> {p.access}</p>}
        </Link>
      </motion.div>
    </motion.li>
  );
}
