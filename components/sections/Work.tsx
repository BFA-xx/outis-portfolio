"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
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
const haystack = (p: Project) => plain([p.name, p.category, p.tagline, p.summary, p.shipped, ...p.facts.map((f) => f.value), ...p.stack].join(" "));

export function Work() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);

  const shown = useMemo(() => {
    const words = plain(query).split(/\s+/).filter(Boolean);
    return projects.filter((p) => (filter === "all" || p.kind === filter) && words.every((w) => haystack(p).includes(w)));
  }, [filter, query]);

  return (
    <section id="work" className="overflow-x-clip py-16 lg:py-24">
      <div className="shell">
        <h2 className="title">What I’ve shipped</h2>
        <div className="mt-8 flex items-center justify-between gap-3">
          <div className={`min-w-0 transition-opacity duration-200 ${searching ? "max-sm:pointer-events-none max-sm:w-0 max-sm:opacity-0" : ""}`}>
            <PillTabs items={tabs} active={filter} onSelect={(id) => setFilter(id as Filter)} label="Filter projects" />
          </div>
          <SearchExpand value={query} onChange={setQuery} onOpenChange={setSearching} placeholder="Name, chain or tool" />
        </div>
        <p role="status" className="sr-only">{shown.length} projects shown</p>
      </div>
      {shown.length > 0 ? <Rail items={shown} resetKey={`${filter}|${query}`} /> : (
        <div className="shell">
          <div className="mt-8 flex min-h-[300px] flex-col items-start justify-center gap-5 border-y border-line py-12">
            <p className="text-2xl font-semibold tracking-tight">Nobody has built that yet.</p>
            <div className="flex flex-wrap gap-3">
              <a href="#start" className="btn btn-slime">Ask me to</a>
              <button type="button" className="btn btn-quiet" onClick={() => { setQuery(""); setFilter("all"); }}>Show everything</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

const GUTTER = "max(1.25rem, calc((100vw - 1280px) / 2 + 2rem))";

function Rail({ items, resetKey }: { items: Project[]; resetKey: string }) {
  const still = useReducedMotion();
  const rail = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  // How fast the rail is moving, whoever is moving it: wheel, finger, drag or arrows.
  const lean = useMotionValue(0);
  const tilt = useSpring(lean, { stiffness: 210, damping: 19, mass: 0.6 });
  const progress = useMotionValue(0);
  const thumb = useTransform(progress, (v) => `${v * 100}%`);
  const [share, setShare] = useState(0.3);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let last = el.scrollLeft;
    let when = performance.now();
    let settle: ReturnType<typeof setTimeout>;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      progress.set(max > 0 ? el.scrollLeft / max : 0);
      setShare(clamp(el.clientWidth / el.scrollWidth, 0.08, 1));
      setEnds({ start: el.scrollLeft < 4, end: el.scrollLeft > max - 4 });
    };
    const onScroll = () => {
      const now = performance.now();
      const speed = (el.scrollLeft - last) / Math.max(8, now - when);
      last = el.scrollLeft;
      when = now;
      if (!still) lean.set(clamp(speed * 7, -16, 16));
      clearTimeout(settle);
      settle = setTimeout(() => lean.set(0), 70);
      measure();
    };
    measure();
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { clearTimeout(settle); el.removeEventListener("scroll", onScroll); ro.disconnect(); };
  }, [lean, progress, still, items.length]);

  useEffect(() => { rail.current?.scrollTo({ left: 0 }); }, [resetKey]);

  // Mouse users get to throw it too. Touch already has native momentum.
  const drag = useRef({ on: false, moved: false, x: 0, from: 0, vx: 0, t: 0, lx: 0 });
  const coast = useRef<ReturnType<typeof animate> | null>(null);

  const down = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    coast.current?.stop();
    const el = rail.current!;
    drag.current = { on: true, moved: false, x: e.clientX, from: el.scrollLeft, vx: 0, t: e.timeStamp, lx: e.clientX };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    const el = rail.current!;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 6) return;
    if (!d.moved) { d.moved = true; el.setPointerCapture(e.pointerId); el.style.scrollSnapType = "none"; }
    const dt = Math.max(1, e.timeStamp - d.t);
    d.vx = d.vx * 0.6 + ((e.clientX - d.lx) / dt) * 0.4;
    d.t = e.timeStamp;
    d.lx = e.clientX;
    el.scrollLeft = d.from - dx;
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    if (!d.moved) return;
    const el = rail.current!;
    const max = el.scrollWidth - el.clientWidth;
    const stops = [...el.querySelectorAll<HTMLElement>("[data-card]")].map((c) => c.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft));
    const fresh = e.timeStamp - d.t < 80;
    const throwTo = el.scrollLeft - (fresh ? d.vx : 0) * 260;
    const target = clamp(stops.reduce((a, b) => (Math.abs(b - throwTo) < Math.abs(a - throwTo) ? b : a), 0), 0, max);
    coast.current = animate(el.scrollLeft, target, {
      ...(still ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 22, velocity: fresh ? -d.vx * 1000 : 0 }),
      onUpdate: (v) => { el.scrollLeft = v; },
      onComplete: () => { el.style.scrollSnapType = ""; },
    });
  };
  const step = (dir: 1 | -1) => {
    const el = rail.current!;
    coast.current?.stop();
    el.style.scrollSnapType = "";
    const card = el.querySelector<HTMLElement>("[data-card]");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 24), behavior: still ? "auto" : "smooth" });
  };

  return (
    <>
      <motion.ul
        ref={rail}
        layoutScroll
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onWheel={() => coast.current?.stop()}
        onClickCapture={(e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } }}
        style={{ paddingInline: GUTTER, scrollPaddingInline: GUTTER }}
        className="no-scrollbar relative flex cursor-grab snap-x snap-mandatory gap-6 overflow-x-auto py-8 active:cursor-grabbing"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((p, i) => (
            <motion.li
              key={p.slug}
              data-card
              layout={still ? false : "position"}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.15 } }}
              transition={glide}
              className="w-[min(80vw,468px)] shrink-0 snap-start"
            >
              <Card project={p} tilt={tilt} preload={i < 2} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      <div className={`shell flex items-center gap-5 ${share >= 1 ? "invisible" : ""}`}>
        <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-sunken" aria-hidden>
          <motion.span className="absolute inset-y-0 rounded-full bg-ink" style={{ width: `${share * 100}%`, left: thumb, x: useTransform(progress, (v) => `${-v * 100}%`) }} />
        </div>
        <div className="flex">
          <button type="button" className="icon-btn" aria-label="Previous projects" disabled={ends.start} onClick={() => step(-1)}><ArrowLeft size={18} /></button>
          <button type="button" className="icon-btn" aria-label="More projects" disabled={ends.end} onClick={() => step(1)}><ArrowRight size={18} /></button>
        </div>
      </div>
    </>
  );
}

function Card({ project: p, tilt, preload }: { project: Project; tilt: MotionValue<number>; preload: boolean }) {
  const roll = useTransform(tilt, (v) => v * -0.12);
  return (
    <motion.div style={{ rotateY: tilt, rotateZ: roll, transformPerspective: 900 }}>
      <Link href={`/work/${p.slug}`} draggable={false} className="group block select-none rounded-xl outline-offset-8">
        <SkeletonImage src={p.image} alt={p.imageAlt} sizes="(max-width: 600px) 80vw, 468px" preload={preload} />
        <div className="mt-5 flex items-baseline justify-between gap-4">
          <h3 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            {p.name}
            <ArrowRight size={17} aria-hidden className="-translate-x-1.5 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100" />
          </h3>
          <span className="shrink-0 text-sm text-ink-3">{p.shipped}</span>
        </div>
        <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{p.tagline}</p>
        {p.access && <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-3"><Lock size={13} /> {p.access}</p>}
      </Link>
    </motion.div>
  );
}
