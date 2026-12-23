// Every nobody is the portrait with its greens and violets swapped for another
// pair. The id picks the pair, so the same id always draws the same picture.

export interface Nobody { id: number; ms: number; rank: number }

interface Dye { name: string; hood: number; visor: number; sat: number; light: number }

const dyes: Dye[] = [
  { name: "Slime", hood: 98, visor: 268, sat: 1, light: 1 },
  { name: "Lava", hood: 12, visor: 48, sat: 1, light: 1 },
  { name: "Deep sea", hood: 196, visor: 150, sat: 0.95, light: 1 },
  { name: "Bubblegum", hood: 328, visor: 188, sat: 0.9, light: 1.12 },
  { name: "Ultraviolet", hood: 268, visor: 98, sat: 1, light: 1.05 },
  { name: "Tangerine", hood: 28, visor: 212, sat: 1, light: 1.05 },
  { name: "Blueprint", hood: 218, visor: 38, sat: 1, light: 1.05 },
  { name: "Ghost", hood: 220, visor: 268, sat: 0.08, light: 1.2 },
];
const gold: Dye = { name: "Midas", hood: 46, visor: 46, sat: 1, light: 1.15 };

export const N = 128;
export const dyeOf = (n: Nobody) => (n.rank === 1 ? gold : dyes[Math.imul(n.id, 2654435761) >>> 29]);
export const label = (n: Nobody) => `Nobody #${String(n.id).padStart(4, "0")}`;

let source: Promise<Uint8ClampedArray> | null = null;
const load = () => (source ??= (async () => {
  const img = new Image();
  img.src = "/portrait.png";
  await img.decode();
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, N, N);
  return ctx.getImageData(0, 0, N, N).data;
})());

const channel = (h: number, s: number, l: number, n: number) => {
  const k = (n + h / 30) % 12;
  return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
};

export async function draw(n: Nobody): Promise<ImageData> {
  const from = await load();
  const dye = dyeOf(n);
  const out = new ImageData(N, N);
  for (let i = 0; i < from.length; i += 4) {
    const r = from[i] / 255, g = from[i + 1] / 255, b = from[i + 2] / 255;
    const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    let h = !d ? 0 : hi === r ? ((g - b) / d) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    const green = h > 62 && h < 172;
    const violet = h >= 228 && h < 325;
    out.data[i + 3] = 255;
    if (s < 0.08 || !(green || violet)) { out.data[i] = from[i]; out.data[i + 1] = from[i + 1]; out.data[i + 2] = from[i + 2]; continue; }
    const hue = (green ? dye.hood + (h - 98) * 0.5 : dye.visor + (h - 268) * 0.5 + 360) % 360;
    const sat = Math.min(1, s * dye.sat), lit = Math.min(0.96, l * dye.light);
    out.data[i] = channel(hue, sat, lit, 0);
    out.data[i + 1] = channel(hue, sat, lit, 8);
    out.data[i + 2] = channel(hue, sat, lit, 4);
  }
  return out;
}

/** A 1024 px copy with hard pixel edges, ready to save. */
export async function toFile(n: Nobody): Promise<Blob | null> {
  const small = document.createElement("canvas");
  small.width = small.height = N;
  small.getContext("2d")!.putImageData(await draw(n), 0, 0);
  const big = document.createElement("canvas");
  big.width = big.height = N * 8;
  const ctx = big.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, N * 8, N * 8);
  return new Promise((done) => big.toBlob(done, "image/png"));
}
