import type { Theme } from "./theme.js";

/**
 * Hue of each language, 0 to 360: 0 red, 50 yellow, 140 green, 210 blue, 270 violet, 330 pink.
 * Languages not listed keep the hue of their GitHub color.
 */
const hues: Record<string, number> = {
  Python: 208,
  TypeScript: 265,
  CSS: 325,
  JavaScript: 48,
  Java: 26,
  HTML: 4,
  SCSS: 180,
  Shell: 140,
  Batchfile: 95,
  Dockerfile: 225,
  "Visual Basic 6.0": 235,
};

/** The language's color as a pastel, with the strength the theme's background needs. */
export function pastel(name: string, githubColor: string, theme: Theme): string {
  return pastelHue(hues[name] ?? hueOf(githubColor), theme);
}

/** Without a hue the result is gray. */
export function pastelHue(hue: number | undefined, { pastel }: Theme): string {
  return `hsl(${hue ?? 0}, ${hue === undefined ? 0 : pastel.saturation}%, ${pastel.lightness}%)`;
}

function hueOf(hex: string): number | undefined {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!match) return undefined;
  const [r, g, b] = match.slice(1).map((channel) => parseInt(channel, 16)) as [number, number, number];
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  if (range < 16) return undefined;
  const sector = max === r ? (g - b) / range : max === g ? 2 + (b - r) / range : 4 + (r - g) / range;
  return Math.round((sector * 60 + 360) % 360);
}
