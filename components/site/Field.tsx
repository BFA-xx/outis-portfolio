"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

const TRAIL = 12;
const RIPPLES = 5;

const vert = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

// One fragment is one background pixel, the same size as a portrait pixel, so
// the whole field costs about as much as drawing a thumbnail.
const frag = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uScroll, uHero, uAmbient, uGlow, uTouch;
uniform vec3 uA, uB, uFocus;
uniform vec3 uTrail[${TRAIL}];
uniform vec4 uRip[${RIPPLES}];

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.03+7.1)*.3+noise(p*4.1+3.7)*.15;}
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
float b8(vec2 a){return b4(.5*a)*.25+b2(a);}

void main(){
  vec2 c=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 uv=c/uRes;
  vec2 p=(c+vec2(0.,uScroll))/95.;
  float t=uTime*.055;

  // Warp the noise with more noise and it starts to move like liquid.
  vec2 q=vec2(fbm(p+vec2(t,-t*.6)),fbm(p+vec2(5.2-t*.8,1.3+t)));
  float v=fbm(p*.9+q*2.1+vec2(-t*.7,t*.5));
  float body=smoothstep(.40,.74,v);
  float vein=1.-smoothstep(0.,.045,abs(v-.52));
  float edge=smoothstep(.12,.78,length((uv-.5)*vec2(1.05,1.15)));
  float a=(body*.75+vein*.45)*mix(.5,1.,edge)*uAmbient*mix(.62,1.,uHero);

  float d=length(c-uFocus.xy);
  a+=exp(-pow(d/(uFocus.z*1.15),2.))*(.45+.8*q.x)*uGlow*uHero;

  float touch=0.;
  for(int i=0;i<${TRAIL};i++){vec2 k=c-uTrail[i].xy;touch+=uTrail[i].z*exp(-dot(k,k)/(16.*16.));}
  a+=min(touch,1.)*uTouch*(.55+.9*q.y);

  float ring=0.;
  for(int i=0;i<${RIPPLES};i++){
    float r=uRip[i].z*95.;
    float w=5.+uRip[i].z*9.;
    float e=(length(c-uRip[i].xy)-r)/w;
    ring+=uRip[i].w*exp(-e*e)*exp(-uRip[i].z*1.5);
  }
  a+=ring;

  float steps=7.;
  a=floor(clamp(a,0.,.9)*steps*1.6+b8(c))/(steps*1.6);
  float mixer=smoothstep(.42,.62,fbm(p*.55-q*.9+t*.4));
  vec3 col=mix(uA,uB,mixer*(1.-clamp(ring*2.,0.,1.)));
  gl_FragColor=vec4(col*a,a);
}`;

const rgb = (name: string): [number, number, number] => {
  const h = getComputedStyle(document.documentElement).getPropertyValue(name).trim().slice(1);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
};

/** Send a ring through the background from a point on screen. */
export const ripple = (x: number, y: number, power = 0.5) => window.dispatchEvent(new CustomEvent("field:ripple", { detail: { x, y, power } }));

export function Field() {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const cv = ref.current;
    const gl = cv?.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "low-power" });
    if (!cv || !gl) return; // the plain page colour is a fine fallback

    const compile = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const loc = { res: u("uRes"), time: u("uTime"), scroll: u("uScroll"), hero: u("uHero"), ambient: u("uAmbient"), glow: u("uGlow"), touch: u("uTouch"), a: u("uA"), b: u("uB"), focus: u("uFocus"), trail: u("uTrail"), rip: u("uRip") };

    let cell = 4;
    let raf = 0;
    let last = 0;
    let time = 40; // start somewhere already interesting
    let beat = 1.2;
    let drift = window.scrollY;
    const trail = new Float32Array(TRAIL * 3);
    const rip = new Float32Array(RIPPLES * 4).fill(0).map((_, i) => (i % 4 === 2 ? 99 : 0));
    let head = 0;
    let nextRip = 0;

    const paint = () => {
      const top = window.scrollY;
      drift += (top - drift) * 0.12;
      gl.uniform1f(loc.time, time);
      gl.uniform1f(loc.scroll, (still ? 0 : drift * 0.4) / cell);
      const spot = top < window.innerHeight ? document.querySelector("[data-field-focus]")?.getBoundingClientRect() : undefined;
      gl.uniform1f(loc.hero, spot ? Math.max(0, 1 - top / (window.innerHeight * 0.9)) : 0);
      if (spot) gl.uniform3f(loc.focus, (spot.left + spot.width / 2) / cell, (spot.top + spot.height / 2) / cell, spot.width / cell);
      gl.uniform3fv(loc.trail, trail);
      gl.uniform4fv(loc.rip, rip);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return spot;
    };

    const theme = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      gl.uniform3fv(loc.a, rgb("--slime"));
      gl.uniform3fv(loc.b, rgb("--violet"));
      gl.uniform1f(loc.ambient, dark ? 0.15 : 0.17);
      gl.uniform1f(loc.glow, dark ? 0.24 : 0.4);
      gl.uniform1f(loc.touch, dark ? 0.32 : 0.5);
      if (still) paint();
    };
    const size = () => {
      cell = Math.max(3, Math.round(parseFloat(getComputedStyle(document.documentElement).fontSize) / 4));
      const box = cv.parentElement!;
      cv.width = Math.ceil(box.clientWidth / cell);
      cv.height = Math.ceil(box.clientHeight / cell);
      cv.style.width = `${cv.width * cell}px`;
      cv.style.height = `${cv.height * cell}px`;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(loc.res, cv.width, cv.height);
      paint();
    };

    const drop = (x: number, y: number, power: number) => {
      rip.set([x / cell, y / cell, 0, power], nextRip * 4);
      nextRip = (nextRip + 1) % RIPPLES;
    };

    let skip = false;
    let busy = 0; // full rate while something is happening, half rate when idle
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      skip = !skip;
      if (skip && now > busy) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      for (let i = 2; i < trail.length; i += 3) trail[i] *= Math.pow(0.045, dt);
      for (let i = 2; i < rip.length; i += 4) rip[i] += dt;
      const spot = paint();
      // The portrait has a pulse. You can watch it leave.
      if ((beat -= dt) < 0) {
        beat = 5.5;
        if (spot && spot.bottom > 0) drop(spot.left + spot.width / 2, spot.top + spot.height / 2, 0.2);
      }
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    let px = -1;
    let py = -1;
    const move = (e: PointerEvent) => {
      const far = Math.hypot(e.clientX - px, e.clientY - py);
      if (far < 14) return;
      trail.set([e.clientX / cell, e.clientY / cell, Math.min(1, 0.25 + far / 90)], head * 3);
      head = (head + 1) % TRAIL;
      px = e.clientX;
      py = e.clientY;
      busy = performance.now() + 900;
    };
    const press = (e: PointerEvent) => { drop(e.clientX, e.clientY, 0.3); busy = performance.now() + 1600; };
    const asked = (e: Event) => { const { x, y, power } = (e as CustomEvent).detail; drop(x, y, power); busy = performance.now() + 2200; };

    const ro = new ResizeObserver(size);
    ro.observe(cv.parentElement!);
    const mo = new MutationObserver(theme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    size();
    theme();
    cv.style.opacity = "1";
    if (!still) {
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerdown", press, { passive: true });
      window.addEventListener("field:ripple", asked);
      document.addEventListener("visibilitychange", run);
      run();
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("field:ripple", asked);
      document.removeEventListener("visibilitychange", run);
    };
  }, [still]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden">
      <canvas ref={ref} className="max-w-none opacity-0 transition-opacity duration-1000 [image-rendering:pixelated]" />
    </div>
  );
}
