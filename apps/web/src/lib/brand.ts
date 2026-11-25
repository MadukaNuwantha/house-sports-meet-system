/**
 * Brand colour helpers: read the main colours from a logo image and turn one
 * of them into readable action colours for light and dark mode.
 * Runs entirely in the browser.
 */

type RGB = [number, number, number];

const toHex = ([r, g, b]: RGB) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
export const hexToRgb = (hex: string): RGB => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
};

function luminance([r, g, b]: RGB) {
  const c = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function contrast(a: string, b: string) {
  const [la, lb] = [luminance(hexToRgb(a)), luminance(hexToRgb(b))];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const mix = (a: string, b: string, t: number) => {
  const [x, y] = [hexToRgb(a), hexToRgb(b)];
  return toHex(x.map((v, i) => v + (y[i] - v) * t) as RGB);
};

function saturation([r, g, b]: RGB) {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  return max === 0 ? 0 : (max - min) / max;
}

/** Move a colour towards `towards` until it reaches `ratio` contrast against `against`. */
function ensureContrast(hex: string, against: string, ratio: number, towards: string) {
  let out = hex;
  for (let t = 0.08; contrast(out, against) < ratio && t <= 1; t += 0.08) out = mix(hex, towards, t);
  return out;
}

export interface BrandColours {
  /** The colour picked from the logo. */
  base: string;
  light: string;
  lightText: string;
  dark: string;
  darkText: string;
}

const LIGHT_BG = "#ffffff";
const DARK_BG = "#171512";

/** Readable versions of a brand colour for light and dark mode. */
export function brandFrom(base: string): BrandColours {
  const light = ensureContrast(base, LIGHT_BG, 4.5, "#000000");
  const dark = ensureContrast(base, DARK_BG, 4.5, "#ffffff");
  return {
    base,
    light,
    lightText: contrast(light, "#ffffff") >= 4.5 ? "#ffffff" : "#16130f",
    dark,
    darkText: contrast(dark, "#ffffff") >= 4.5 ? "#ffffff" : "#16130f",
  };
}

/** Apply (or clear) brand colours as CSS variables on the page. */
export function applyBrand(b: BrandColours | null) {
  const s = document.documentElement.style;
  const vars: [string, keyof BrandColours][] = [["--brand-light", "light"], ["--brand-light-text", "lightText"], ["--brand-dark", "dark"], ["--brand-dark-text", "darkText"]];
  for (const [v, k] of vars) {
    if (b) s.setProperty(v, b[k]);
    else s.removeProperty(v);
  }
}

/** CSS variables for previewing a brand colour inside one element. */
export function brandStyle(b: BrandColours | null, dark: boolean): React.CSSProperties {
  if (!b) return {};
  const accent = dark ? b.dark : b.light;
  return {
    ["--accent" as string]: accent,
    ["--accent-fg" as string]: dark ? b.darkText : b.lightText,
    ["--accent-soft" as string]: dark ? `color-mix(in oklab, ${accent} 16%, #171512)` : `color-mix(in oklab, ${accent} 10%, #ffffff)`,
  };
}

/**
 * Find the main colours in an image (most used first). Ignores transparent
 * pixels, and near-white / near-black / grey unless that's all there is.
 */
export function extractPalette(src: string, max = 5): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = 64;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return resolve([]);
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;

      const buckets = new Map<string, { sum: RGB; n: number; colourful: boolean }>();
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        const rgb: RGB = [data[i], data[i + 1], data[i + 2]];
        const key = rgb.map((v) => v >> 4).join(",");
        const b = buckets.get(key) ?? { sum: [0, 0, 0], n: 0, colourful: false };
        b.sum = b.sum.map((v, j) => v + rgb[j]) as RGB;
        b.n++;
        const lum = luminance(rgb);
        b.colourful = saturation(rgb) > 0.2 && lum > 0.02 && lum < 0.9;
        buckets.set(key, b);
      }

      const all = [...buckets.values()].map((b) => ({ rgb: b.sum.map((v) => v / b.n) as RGB, n: b.n, colourful: b.colourful })).sort((a, b) => b.n - a.n);
      const pool = all.some((c) => c.colourful) ? all.filter((c) => c.colourful) : all;

      // Merge colours that look almost the same.
      const picked: { rgb: RGB; n: number }[] = [];
      for (const c of pool) {
        const near = picked.find((p) => Math.hypot(...p.rgb.map((v, i) => v - c.rgb[i])) < 48);
        if (near) near.n += c.n;
        else picked.push({ ...c });
      }
      // Drop specks (e.g. blended edges) that cover under 4% of the logo.
      const total = picked.reduce((a, p) => a + p.n, 0);
      resolve(picked.filter((p) => p.n / total >= 0.04).sort((a, b) => b.n - a.n).slice(0, max).map((p) => toHex(p.rgb)));
    };
    img.onerror = () => resolve([]);
    img.src = src;
  });
}
