"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { clamp } from "@/lib/motion";

const N = 128; // the portrait is 128 x 128 pixels
const CELL = 4; // buffer pixels per portrait pixel, so offsets move in quarters
const PAD = 32; // room around the picture for pixels to fly into
const SIZE = (N + PAD * 2) * CELL;

const STIFF = 0.075;
const DAMP = 0.83;
const REACH = 15; // cursor radius, in portrait pixels

// The portrait is 16,384 loose pixels on springs. The cursor pushes them,
// scrolling shears them, a tap blows them apart, and they always come home.
// The loop sleeps whenever everything is at rest or out of sight.
export function PixelPortrait({ alt }: { alt: string }) {
  const box = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const still = useReducedMotion();

  useEffect(() => {
    const cv = canvas.current;
    const host = box.current;
    const ctx = cv?.getContext("2d");
    if (still || !cv || !host || !ctx) return;

    let raf = 0;
    let dead = false;
    let visible = false;
    let glitch: ReturnType<typeof setInterval> | undefined;
    const stop: (() => void)[] = [];

    const img = new window.Image();
    img.src = "/portrait.png";
    img.decode().then(() => {
      if (dead) return;
      const src = document.createElement("canvas");
      src.width = src.height = N;
      const sctx = src.getContext("2d", { willReadFrequently: true })!;
      sctx.drawImage(img, 0, 0, N, N);
      const color = new Uint32Array(sctx.getImageData(0, 0, N, N).data.buffer);

      const frame = ctx.createImageData(SIZE, SIZE);
      const out = new Uint32Array(frame.data.buffer);
      const total = N * N;
      const ox = new Float32Array(total); // offset from home
      const oy = new Float32Array(total);
      const vx = new Float32Array(total);
      const vy = new Float32Array(total);
      const pointer = { x: -999, y: -999, push: 0 };

      const tick = () => {
        raf = 0;
        out.fill(0);
        let energy = 0;
        const hot = pointer.push > 0.02;
        for (let i = 0; i < total; i++) {
          const hx = i % N;
          const hy = (i / N) | 0;
          if (hot) {
            const dx = hx + ox[i] - pointer.x;
            const dy = hy + oy[i] - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < REACH * REACH && d2 > 0.01) {
              const d = Math.sqrt(d2);
              const f = ((1 - d / REACH) * pointer.push) / d;
              vx[i] += dx * f;
              vy[i] += dy * f;
            }
          }
          vx[i] = (vx[i] - ox[i] * STIFF) * DAMP;
          vy[i] = (vy[i] - oy[i] * STIFF) * DAMP;
          ox[i] += vx[i];
          oy[i] += vy[i];
          energy += Math.abs(vx[i]) + Math.abs(vy[i]) + Math.abs(ox[i]) * 0.05 + Math.abs(oy[i]) * 0.05;

          const px = ((hx + ox[i] + PAD) * CELL + 0.5) | 0;
          const py = ((hy + oy[i] + PAD) * CELL + 0.5) | 0;
          if (px < 0 || py < 0 || px > SIZE - CELL || py > SIZE - CELL) continue;
          const c = color[i];
          for (let r = 0, p = py * SIZE + px; r < CELL; r++, p += SIZE) {
            out[p] = c; out[p + 1] = c; out[p + 2] = c; out[p + 3] = c;
          }
        }
        ctx.putImageData(frame, 0, 0);
        pointer.push *= 0.86;
        if (energy > total * 0.0012 || pointer.push > 0.02) raf = requestAnimationFrame(tick);
        else { ox.fill(0); oy.fill(0); vx.fill(0); vy.fill(0); }
      };
      const wake = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };

      const burst = (cx: number, cy: number, power: number) => {
        for (let i = 0; i < total; i++) {
          const dx = (i % N) - cx;
          const dy = ((i / N) | 0) - cy;
          const d = Math.hypot(dx, dy) + 6;
          const f = (power / d) * (0.4 + Math.random());
          vx[i] += dx * f * 0.35;
          vy[i] += dy * f * 0.35;
        }
        wake();
      };
      const shear = (from: number, rows: number, amount: number) => {
        for (let y = Math.max(0, from); y < Math.min(N, from + rows); y++) {
          const k = amount * (0.35 + Math.random());
          for (let x = 0; x < N; x++) vx[y * N + x] += k;
        }
        wake();
      };

      const at = (e: PointerEvent | React.PointerEvent) => {
        const r = host.getBoundingClientRect();
        return [((e.clientX - r.left) / r.width) * N, ((e.clientY - r.top) / r.height) * N];
      };
      let last = [0, 0];
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const [x, y] = at(e);
        if (x < -20 || y < -20 || x > N + 20 || y > N + 20) return;
        const speed = Math.hypot(x - last[0], y - last[1]);
        last = [x, y];
        pointer.x = x;
        pointer.y = y;
        pointer.push = clamp(pointer.push + speed * 0.22, 0.6, 2.6);
        wake();
      };
      const press = (e: MouseEvent) => {
        if (e.detail === 0) return burst(N / 2, N / 2, 46);
        const r = host.getBoundingClientRect();
        burst(((e.clientX - r.left) / r.width) * N, ((e.clientY - r.top) / r.height) * N, 46);
      };
      let sy = window.scrollY;
      const scroll = () => {
        const dy = window.scrollY - sy;
        sy = window.scrollY;
        if (visible && Math.abs(dy) > 3) shear((Math.random() * N) | 0, 10 + Math.random() * 26, clamp(dy * 0.045, -3.4, 3.4));
      };

      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("scroll", scroll, { passive: true });
      host.addEventListener("click", press);
      stop.push(
        () => window.removeEventListener("pointermove", move),
        () => window.removeEventListener("scroll", scroll),
        () => host.removeEventListener("click", press),
      );

      let greeted = false;
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          if (!greeted) { greeted = true; tick(); setLive(true); burst(N / 2, N * 0.42, 30); }
          else wake();
        } else if (raf) { cancelAnimationFrame(raf); raf = 0; }
      });
      io.observe(host);
      stop.push(() => io.disconnect());

      // Left alone, the signal slips now and then.
      glitch = setInterval(() => {
        if (visible && !document.hidden && !raf) shear((Math.random() * N) | 0, 3 + Math.random() * 7, Math.random() > 0.5 ? 1.7 : -1.7);
      }, 3600);
    }).catch(() => { /* the plain picture stays */ });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      clearInterval(glitch);
      stop.forEach((f) => f());
      setLive(false);
    };
  }, [still]);

  return (
    <button ref={box} type="button" aria-label={`${alt} Press to scatter the pixels.`} className="relative block aspect-square w-full touch-manipulation select-none outline-offset-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/portrait.png" alt="" width={N} height={N} fetchPriority="high" draggable={false} className={`size-full [image-rendering:pixelated] ${live ? "opacity-0" : ""}`} />
      <canvas
        ref={canvas}
        width={SIZE}
        height={SIZE}
        aria-hidden
        className="pointer-events-none absolute [image-rendering:pixelated]"
        style={{ inset: `${(-PAD / N) * 100}%`, width: `${((N + PAD * 2) / N) * 100}%`, height: `${((N + PAD * 2) / N) * 100}%`, maxWidth: "none" }}
      />
    </button>
  );
}
