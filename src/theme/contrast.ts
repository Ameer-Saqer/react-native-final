// WCAG contrast ratio between two "#RRGGBB" colours (1 = same, 21 = black on white).
// Used by the tests to keep every theme and accent readable.

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function toRgb(hex: string): [number, number, number] {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}
function toHex([r, g, b]: number[]): string {
  return `#${[r, g, b].map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}
/** Mixes `hex` with `target` ("#000000" or "#FFFFFF"); amount 0 = unchanged, 1 = target. */
export function mix(hex: string, target: string, amount: number): string {
  const a = toRgb(hex);
  const b = toRgb(target);
  return toHex(a.map((v, i) => v + (b[i] - v) * amount));
}

/**
 * Text colour `fg` made readable on every background in `bgs`: moved toward black (light
 * backgrounds) or white (dark ones) in small steps until each pair reaches `min`. Already
 * readable colours are returned unchanged, so well-contrasted designs are not altered.
 */
export function ensureTextContrast(fg: string, bgs: string[], min: number, toward: '#000000' | '#FFFFFF'): string {
  for (let step = 0; step <= 50; step++) {
    const c = mix(fg, toward, step * 0.02);
    if (bgs.every(bg => contrastRatio(c, bg) >= min)) return c;
  }
  return toward;
}

/** Background `bg` darkened (or lightened) just enough for `text` on it to reach `min`. */
export function ensureBackgroundContrast(bg: string, text: string, min: number, toward: '#000000' | '#FFFFFF'): string {
  for (let step = 0; step <= 50; step++) {
    const c = mix(bg, toward, step * 0.02);
    if (contrastRatio(text, c) >= min) return c;
  }
  return toward;
}
