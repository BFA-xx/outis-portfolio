"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStill } from "@/lib/useStill";
import { Download } from "lucide-react";
import { xLink } from "@/lib/data";
import { glide } from "@/lib/motion";
import { draw, dyeOf, label, N, toFile, type Nobody } from "@/lib/nobody";
import { XGlyph } from "../ui/ContactMenu";
import { ripple } from "../site/Field";

const SUPPLY = 24;
const BOTS = 44;
const KEEP = 12;
const GATE = 5; // pixels thick
const STORE = "nobodies";

type Phase = "idle" | "wait" | "sent" | "over";
type Ending = { kind: "early" | "minted" | "late" | "unsent"; ms: number; rank: number; soldAt: number };

interface Tx { y: number; sent: number; lands: number; mine?: boolean; fate?: "in" | "bounce" | "stuck" }
interface Bit { x: number; y: number; vx: number; vy: number; life: number; c: string }

const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
const nth = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

const say = (e: Ending): [string, string] => {
  switch (e.kind) {
    case "minted": return [e.rank === 1 ? "First in the block." : "Minted.", `You landed ${e.ms} ms after open, ${nth(e.rank)} of ${SUPPLY}.`];
    case "early": return ["Too early.", `You landed ${-e.ms} ms before the gate opened, so it bounced.`];
    case "late": return ["Sold out.", `You landed ${e.ms} ms after open. The last one went at ${e.soldAt} ms.`];
    case "unsent": return ["Sold out.", "You never sent it. Everyone else did."];
  }
};

// The problem Mintooor exists to solve, as a game you can lose in four seconds.
export function Play() {
  const still = useStill();
  const [phase, setPhaseState] = useState<Phase>("idle");
  const [ending, setEnding] = useState<Ending | null>(null);
  const [travel, setTravel] = useState(640);
  const [won, setWon] = useState<Nobody[]>([]);
  const [shown, setShown] = useState<Nobody | null>(null);

  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const phaseRef = useRef<Phase>("idle");
  const round = useRef({ open: 0, travel: 640, soldAt: 0, txs: [] as Tx[], bits: [] as Bit[], mine: null as Tx | null, offsets: [] as number[], gap: 0 });
  const swallow = useRef(false);

  const setPhase = (p: Phase) => { phaseRef.current = p; setPhaseState(p); };

  useEffect(() => {
    const t = setTimeout(() => {
      try { const v = JSON.parse(localStorage.getItem(STORE) ?? "[]"); if (Array.isArray(v)) setWon(v.slice(0, KEEP)); } catch { /* private mode */ }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const finish = useCallback((e: Ending) => {
    setPhase("over");
    setEnding(e);
    if (e.kind !== "minted") return;
    const n: Nobody = { id: Math.floor(Math.random() * 10000), ms: e.ms, rank: e.rank };
    setShown(n);
    setWon((list) => {
      const next = [n, ...list].slice(0, KEEP);
      try { localStorage.setItem(STORE, JSON.stringify(next)); } catch { /* private mode */ }
      return next;
    });
    navigator.vibrate?.(18);
    const r = canvas.current?.getBoundingClientRect();
    if (r) ripple(r.left + r.width * 0.66, r.top + r.height / 2);
  }, []);

  const start = () => {
    const now = performance.now();
    const g = round.current;
    g.open = now + rand(2600, 4400);
    g.travel = Math.round(rand(42, 96)) * 10;
    // Everyone else in the block. A few jump the gun, most land just after open.
    g.offsets = Array.from({ length: BOTS }, (_, i) => (i < 6 ? rand(-420, -30) : 9 - Math.log(1 - Math.random()) * 200));
    const landed = g.offsets.filter((o) => o >= 0).sort((a, b) => a - b);
    g.soldAt = Math.round(landed[SUPPLY - 1]);
    g.txs = g.offsets.map((o) => { const t = rand(420, 1500); return { y: rand(0.06, 0.94), lands: g.open + o, sent: g.open + o - t }; });
    g.mine = null;
    g.bits = [];
    setTravel(g.travel);
    setEnding(null);
    setShown(null);
    setPhase("wait");
  };

  const send = (at: number) => {
    if (phaseRef.current !== "wait") return;
    const g = round.current;
    g.mine = { y: 0.5, sent: at, lands: at + g.travel, mine: true };
    g.txs.push(g.mine);
    setPhase("sent");
  };

  // The loop only runs while the panel is on screen.
  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    let raf = 0;
    let W = 0;
    let H = 0;
    let nextIdle = 0;

    const size = () => {
      const px = Math.max(3, Math.round(parseFloat(getComputedStyle(document.documentElement).fontSize) / 4));
      W = cv.width = Math.ceil(cv.clientWidth / px);
      H = cv.height = Math.ceil(cv.clientHeight / px);
    };
    const burst = (x: number, y: number, c: string, n: number, dir: number) => {
      for (let i = 0; i < n; i++) round.current.bits.push({ x, y, vx: dir * rand(0.1, 0.9), vy: rand(-0.55, 0.55), life: 1, c });
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const g = round.current;
      const p = phaseRef.current;
      const live = p === "wait" || p === "sent";
      const isOpen = p === "idle" || (now >= g.open && now < g.open + g.soldAt);
      const gate = Math.round(W * 0.66);
      ctx.clearRect(0, 0, W, H);

      // Lanes
      ctx.fillStyle = "rgb(183 156 255 / 0.10)";
      for (let y = 3; y < H; y += 6) for (let x = (Math.floor(now / 90) + y) % 9; x < gate - 2; x += 9) ctx.fillRect(x, y, 1, 1);

      // The gate slides apart when the sale opens and shuts when it sells out.
      g.gap += ((isOpen ? 1 : 0) - g.gap) * (still ? 1 : 0.28);
      const tense = live && now < g.open ? Math.max(0, 1 - (g.open - now) / 1400) : 0;
      const half = (H / 2) * (1 - g.gap * 0.42);
      for (let y = 0; y < H; y++) {
        if (y > half && y < H - half) continue;
        for (let x = 0; x < GATE; x++) {
          const lit = ((x * 7 + y * 13 + Math.floor(now / (tense > 0.5 ? 60 : 160))) % 11) / 11;
          ctx.fillStyle = isOpen ? `rgb(130 234 76 / ${0.45 + lit * 0.55})` : `rgb(183 156 255 / ${0.35 + lit * 0.4 + tense * 0.25})`;
          ctx.fillRect(gate + x + (tense && !still ? Math.round((Math.random() - 0.5) * tense * 1.6) : 0), y, 1, 1);
        }
      }

      // Between rounds a slow trickle keeps the lane alive.
      if (p === "idle" && !still && now > nextIdle) {
        nextIdle = now + rand(90, 360);
        g.txs.push({ y: rand(0.06, 0.94), sent: now, lands: now + rand(900, 2000) });
      }

      g.txs = g.txs.filter((t) => now - t.lands < 900 || t === g.mine);
      for (const t of g.txs) {
        if (now < t.sent) {
          continue;
        }
        const k = (now - t.sent) / (t.lands - t.sent);
        const y = Math.round(t.y * (H - 1));
        if (!t.fate && now >= t.lands) {
          const through = p === "idle" || (t.lands >= g.open && t.lands - g.open <= g.soldAt);
          t.fate = through ? "in" : t.lands < g.open ? "bounce" : "stuck";
          if (t.mine || t.fate !== "in") burst(gate - 1, y, t.mine ? (through ? "130 234 76" : "255 255 255") : "183 156 255", t.mine ? 34 : 6, through ? 1 : -1);
        }
        if (t.fate && t.fate !== "in") continue;
        const x = Math.round(k * (gate - 2));
        if (x > W + 8) continue;
        const c = t.mine ? "130 234 76" : t.fate ? "130 234 76" : "183 156 255";
        const s = t.mine ? 4 : 2;
        const tail = still ? 0 : t.mine ? 26 : 9;
        const fade = t.fate ? Math.max(0, 1 - (now - t.lands) / 800) : 1;
        // Winners squeeze through the opening.
        const yy = t.fate || k > 0.86 ? Math.round(y + (Math.min(Math.max(y, half + 2), H - half - 4) - y) * Math.min(1, (k - 0.86) / 0.14)) : y;
        for (let i = 1; i <= tail; i++) { ctx.fillStyle = `rgb(${c} / ${(1 - i / tail) * 0.45 * fade})`; ctx.fillRect(x - i, yy, 1, s); }
        ctx.fillStyle = `rgb(${c} / ${(t.mine ? 1 : 0.85) * fade})`;
        ctx.fillRect(x, yy, s, s);
      }

      for (const b of g.bits) {
        b.x += b.vx; b.y += b.vy; b.vx *= 0.97; b.vy = b.vy * 0.97 + 0.008; b.life -= 0.016;
        ctx.fillStyle = `rgb(${b.c} / ${Math.max(0, b.life)})`;
        ctx.fillRect(Math.round(b.x), Math.round(b.y), 1, 1);
      }
      g.bits = g.bits.filter((b) => b.life > 0);

      if (!live) return;
      if (clock.current) clock.current.textContent = now < g.open ? ((g.open - now) / 1000).toFixed(2) : "Open";
      if (g.mine && now >= g.mine.lands) {
        const ms = Math.round(g.mine.lands - g.open);
        const rank = g.offsets.filter((o) => o >= 0 && o < ms).length + 1;
        finish({ kind: ms < 0 ? "early" : ms <= g.soldAt ? "minted" : "late", ms, rank: Math.min(rank, SUPPLY), soldAt: g.soldAt });
      } else if (!g.mine && now > g.open + g.soldAt + 900) finish({ kind: "unsent", ms: 0, rank: 0, soldAt: g.soldAt });
    };

    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(frame); });
    io.observe(cv);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [finish, still]);

  const press = (e: React.PointerEvent) => {
    swallow.current = false;
    if (e.button !== 0 || phase !== "wait") return;
    // Sending happens on press, so ignore the click that follows on the button.
    swallow.current = !!(e.target as HTMLElement).closest("button");
    send(e.timeStamp);
  };
  const click = (e: React.MouseEvent) => {
    if (swallow.current) { swallow.current = false; return; }
    if (phaseRef.current === "wait") send(e.timeStamp);
    else if (phaseRef.current !== "sent") start();
  };

  const [head, detail] = ending ? say(ending) : ["", ""];
  const waiting = !shown && phase !== "over";
  const best = won.length ? Math.min(...won.map((n) => n.ms)) : null;
  const button = { idle: "Start the drop", wait: "Send it", sent: "On its way", over: "Go again" }[phase];

  return (
    <section id="play" className="screen pb-16 pt-20 lg:pb-8">
      <div className="shell">
        <div className="grid items-end gap-x-16 gap-y-4 lg:grid-cols-2">
          <h2 className="title">Can you land the mint?</h2>
          <p className="max-w-[58ch] leading-relaxed text-ink-2 lg:justify-self-end">
            If you send when the sale opens, you’re already late. Send early enough to land just as the gate opens, and you keep a nobody of your own.
          </p>
        </div>

        <div
          ref={panel}
          data-theme="dark"
          onPointerDown={press}
          className={`px-corners relative mt-[clamp(1.5rem,4svh,2.5rem)] flex h-[clamp(19rem,56svh,42rem)] touch-manipulation select-none flex-col overflow-hidden bg-sunken text-ink ${phase === "wait" ? "cursor-crosshair" : ""}`}
        >
          <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full [image-rendering:pixelated]" />

          <div className="pointer-events-none relative flex items-start justify-between gap-6 p-5 lg:p-8">
            <div className="max-sm:max-w-[58%]">
              {phase === "over" ? (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={glide}>
                  <p className="font-pixel text-4xl leading-none lg:text-6xl">{head}</p>
                  <p className="mt-3 max-w-[34ch] rounded-sm bg-sunken/80 text-ink-2">{detail}</p>
                </motion.div>
              ) : phase === "idle" ? (
                <p className="max-w-[30ch] rounded-sm bg-sunken/80 text-ink-2">{SUPPLY} up for grabs. {BOTS} other wallets want one.</p>
              ) : (
                <>
                  <p className="text-sm text-ink-2">Gate opens in</p>
                  <p className="mt-1 text-5xl font-semibold leading-none tracking-tight tabular-nums lg:text-7xl"><span ref={clock} data-clock>0.00</span></p>
                  <p className="mt-3 rounded-sm bg-sunken/80 text-ink-2">Yours takes <span data-travel className="font-semibold tabular-nums text-ink">{travel} ms</span> to arrive</p>
                </>
              )}
            </div>
            {best !== null && <p className="shrink-0 rounded-sm bg-sunken/80 text-right text-sm text-ink-2">Your best<span className="block text-lg font-semibold tabular-nums text-ink">{best} ms</span></p>}
          </div>

          {waiting && <Mystery cycle={!still && phase === "idle"} />}
          <AnimatePresence>
            {shown && (
              <motion.div key={shown.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} className={SPOT}>
                <Portrait nobody={shown} build={!still} />
                <p className="mt-3 font-semibold leading-tight">{label(shown)}</p>
                <p className="text-sm text-ink-2">{dyeOf(shown).name}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative mt-auto flex items-center gap-2 p-5 sm:gap-4 lg:p-8">
            <motion.button
              type="button"
              onClick={click}
              aria-disabled={phase === "sent"}
              whileTap={still ? undefined : { scaleX: 1.05, scaleY: 0.86 }}
              transition={{ type: "spring", stiffness: 600, damping: 16 }}
              className={`btn h-14 min-w-40 px-5 transition-colors sm:min-w-44 ${phase === "sent" ? "bg-surface text-ink-2" : "btn-slime"}`}
            >
              {button}
            </motion.button>
            {shown && (phase === "over" || phase === "idle") && <Keep nobody={shown} />}
          </div>
          <p role="status" className="sr-only">{ending ? `${head} ${detail}` : phase === "wait" ? `The gate opens soon. Your transaction takes ${travel} milliseconds.` : ""}</p>
        </div>

        <div className="mt-5 flex min-h-12 flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="text-sm text-ink-3">Just a game. No wallet, and nothing goes on chain.</p>
          {won.length > 0 && (
            <ul aria-label="Nobodies you have minted" className="flex flex-wrap gap-1.5">
              {won.map((n, i) => (
                <motion.li key={`${n.id}-${won.length - i}`} layout={!still} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={glide}>
                  <button type="button" aria-label={`Show ${label(n)}, ${dyeOf(n).name}`} disabled={phase === "wait" || phase === "sent"} onClick={() => { setShown(n); }} className="block size-12 transition-transform duration-200 hover:-translate-y-1">
                    <Portrait nobody={n} />
                  </button>
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

// The bay behind the gate, where a nobody turns up if you make it.
const SPOT = "absolute left-[calc(66%+1.25rem+(34%-1.25rem-min(23vw,15rem,30svh))/2)] top-1/2 w-[min(23vw,15rem,30svh)] -translate-y-1/2 max-sm:text-sm";

function Mystery({ cycle }: { cycle: boolean }) {
  const [id, setId] = useState(1);
  useEffect(() => {
    if (!cycle) return;
    const t = setInterval(() => setId((v) => v + 1), 1100);
    return () => clearInterval(t);
  }, [cycle]);
  return (
    <div className={SPOT}>
      <div className="opacity-25"><Portrait nobody={{ id, ms: 0, rank: 0 }} /></div>
      <p className="mt-3 font-semibold leading-tight text-ink-2">Nobody #????</p>
      <p className="text-sm text-ink-3">Could be yours</p>
    </div>
  );
}

function Keep({ nobody }: { nobody: Nobody }) {
  const save = async () => {
    const blob = await toFile(nobody);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${label(nobody).toLowerCase().replace(/ #/, "-")}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  const text = `I landed ${label(nobody)} ${nobody.ms} ms after open. Your turn, courtesy of ${xLink.handle}`;
  const post = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent("https://www.realoutis.com/#play")}`;
  return (
    <div className="flex gap-2">
      <a href={post} target="_blank" rel="noopener noreferrer" aria-label={`Post ${label(nobody)} on X`} className="btn btn-quiet h-14 px-5"><XGlyph size={14} /> <span className="max-sm:hidden">Post it</span></a>
      <button type="button" onClick={save} aria-label={`Save ${label(nobody)} as a picture`} className="btn btn-quiet h-14 px-5"><Download size={16} /> <span className="max-sm:hidden">Save it</span></button>
    </div>
  );
}

/** Draws a nobody, either at once or pixel by pixel. */
function Portrait({ nobody, build = false }: { nobody: Nobody; build?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { id, ms, rank } = nobody;
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let dead = false;
    draw({ id, ms, rank }).then((full) => {
      if (dead) return;
      if (!build) return ctx.putImageData(full, 0, 0);
      const from = new Uint32Array(full.data.buffer);
      const part = ctx.createImageData(N, N);
      const to = new Uint32Array(part.data.buffer);
      // Bottom rows settle first, with enough noise that no edge is visible.
      const when = Float32Array.from(from, (_, i) => (1 - Math.floor(i / N) / N) * 0.6 + Math.random() * 0.4);
      const t0 = performance.now();
      const step = (now: number) => {
        const k = (now - t0) / 850;
        for (let i = 0; i < when.length; i++) if (when[i] <= k) to[i] = from[i];
        ctx.putImageData(part, 0, 0);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }).catch(() => { /* picture failed to load; the name still shows */ });
    return () => { dead = true; cancelAnimationFrame(raf); };
  }, [id, ms, rank, build]);
  return <canvas ref={ref} width={N} height={N} aria-hidden className="block aspect-square w-full [image-rendering:pixelated]" />;
}
