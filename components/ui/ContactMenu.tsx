"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStill } from "@/lib/useStill";
import { ArrowUpRight, Check, Copy, Mail, MessageCircle, Send } from "lucide-react";
import { socials, type SocialLink } from "@/lib/data";
import { clamp } from "@/lib/motion";

const WIDTH = 19.5; // rem
const HEIGHT = 16.25;

export function XGlyph({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

const icons = {
  x: <XGlyph size={15} />,
  telegram: <Send size={16} />,
  discord: <MessageCircle size={16} />,
  mail: <Mail size={16} />,
} as const;

interface Place { left: number; up: boolean; originX: number }

// Works out where it has room, opens there, and grows from the button that
// opened it: out of the header it drops down, near the fold it climbs.
export function ContactMenu({ label, className }: { label: string; className: string }) {
  const [place, setPlace] = useState<Place | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();
  const still = useStill();
  const open = !!place;

  const show = () => {
    const r = trigger.current!.getBoundingClientRect();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const vw = document.documentElement.clientWidth;
    const left = clamp(r.left + r.width / 2 - (WIDTH * rem) / 2, 12, vw - WIDTH * rem - 12);
    const below = window.innerHeight - r.bottom;
    setPlace({ left: left - r.left, up: below < HEIGHT * rem + 24 && r.top > below, originX: r.left + r.width / 2 - left });
  };
  const hide = (refocus = false) => { setPlace(null); if (refocus) trigger.current?.focus({ preventScroll: true }); };

  useLayoutEffect(() => {
    if (open) menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setPlace(null); };
    const resize = () => setPlace(null);
    document.addEventListener("pointerdown", away);
    window.addEventListener("resize", resize);
    return () => { document.removeEventListener("pointerdown", away); window.removeEventListener("resize", resize); };
  }, [open]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const items = [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => { e.preventDefault(); items[(n + items.length) % items.length]?.focus(); };
    if (e.key === "Escape") { e.preventDefault(); hide(true); }
    else if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(items.length - 1);
    else if (e.key === "Tab") hide();
  };

  const copy = async (s: SocialLink) => {
    try { await navigator.clipboard.writeText(s.handle); setCopied(s.kind); } catch { /* nothing to undo */ }
  };

  const row = "group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left outline-none transition-colors hover:bg-sunken focus-visible:bg-sunken";

  return (
    <div ref={root} className="relative inline-flex">
      <motion.button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        whileTap={still ? undefined : { scale: 0.94 }}
        onClick={() => (open ? hide() : show())}
        className={className}
      >
        {label}
      </motion.button>

      <AnimatePresence>
        {place && (
          <motion.div
            ref={menu}
            id={id}
            role="menu"
            aria-label="Ways to reach me"
            onKeyDown={onKeyDown}
            style={{ left: place.left, width: `${WIDTH}rem`, transformOrigin: `${place.originX}px ${place.up ? "calc(100% + 12px)" : "-12px"}` }}
            initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={still ? { opacity: 0 } : { opacity: 0, scale: 0.7, transition: { duration: 0.13 } }}
            transition={{ type: "spring", stiffness: 480, damping: 30, opacity: { duration: 0.12 } }}
            className={`raised absolute z-50 rounded-3xl bg-surface p-1.5 text-ink ${place.up ? "bottom-[calc(100%+10px)]" : "top-[calc(100%+10px)]"}`}
          >
            {socials.map((s) => {
              const body = (
                <>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sunken text-ink-2 transition-colors group-hover:bg-slime group-hover:text-slime-ink group-focus-visible:bg-slime group-focus-visible:text-slime-ink">{icons[s.kind]}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-ink-3">{s.label}</span>
                    <span className="block truncate text-sm font-medium">{copied === s.kind ? "Copied" : s.handle}</span>
                  </span>
                  <span className="shrink-0 pr-1 text-ink-3">{s.url ? <ArrowUpRight size={15} /> : copied === s.kind ? <Check size={15} /> : <Copy size={14} />}</span>
                </>
              );
              return s.url ? (
                <a key={s.kind} role="menuitem" href={s.url} target="_blank" rel="noopener noreferrer" onClick={() => hide()} className={row}>{body}</a>
              ) : (
                <button key={s.kind} type="button" role="menuitem" aria-label={`Copy my ${s.label}: ${s.handle}`} onClick={() => copy(s)} className={row}>{body}</button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
      <span role="status" className="sr-only">{copied ? "Copied" : ""}</span>
    </div>
  );
}
