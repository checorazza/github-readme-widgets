import type { Theme } from "./theme.js";

export const WIDTH = 495;
export const HEIGHT = 195;

export function escapeXml(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]!,
  );
}

/**
 * A wide card is always 195 tall. Its background fills the width of the <img>, with the
 * content centered at its normal size. A regular card keeps its proportions when scaled.
 */
export function card(theme: Theme, title: string, body: string, wide = false): string {
  const size = wide ? `width="100%" height="${HEIGHT}"` : `width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" ${size} role="img" aria-labelledby="title">
<title id="title">${escapeXml(title)}</title>
<style>
text { font-family: "Segoe UI", Ubuntu, "Helvetica Neue", Arial, sans-serif; }
/* Visible by default: people who turn off motion see the finished card. */
@media (prefers-reduced-motion: no-preference) {
  .fade { animation: fade 0.5s linear backwards; }
  .grow { animation: grow 0.8s ease-out backwards; }
}
@keyframes fade { from { opacity: 0; } }
@keyframes grow { from { transform: scaleX(0); } }
</style>
<rect width="100%" height="100%" rx="4.5" fill="${theme.background}"/>
<svg width="100%" height="100%" viewBox="0 0 ${WIDTH} ${HEIGHT}">
${body}
</svg>
</svg>`;
}
