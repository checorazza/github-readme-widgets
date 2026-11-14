import type { Theme } from "./theme.js";

export const HEIGHT = 195;
/** Width each layout is drawn at. Wide matches a GitHub profile README on a computer. */
export const widthOf = (wide: boolean) => (wide ? 846 : 495);

export function escapeXml(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]!,
  );
}

/**
 * A wide card is always 195 tall and its background fills the width of the <img>.
 * A regular card keeps its proportions when scaled.
 */
export function card(theme: Theme, title: string, body: string, wide: boolean): string {
  const viewBox = `viewBox="0 0 ${widthOf(wide)} ${HEIGHT}"`;
  const size = wide ? `width="100%" height="${HEIGHT}"` : `width="${widthOf(wide)}" height="${HEIGHT}" ${viewBox}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" ${size} role="img" aria-labelledby="title">
<title id="title">${escapeXml(title)}</title>
<style>
text { font-family: "Segoe UI", Ubuntu, "Helvetica Neue", Arial, sans-serif; }
/* Visible by default: people who turn off motion see the finished card. */
@media (prefers-reduced-motion: no-preference) {
  .fade { animation: fade 0.5s linear backwards; }
  .grow { animation: grow 0.8s ease-out backwards; }
  .flicker { animation: flicker 1.8s ease-in-out infinite alternate; }
  .spark { animation: spark 2.6s ease-out infinite backwards; }
}
@keyframes fade { from { opacity: 0; } }
@keyframes grow { from { transform: scaleX(0); } }
@keyframes flicker {
  0% { transform: scale(1, 1); }
  35% { transform: scale(0.98, 1.03) skewX(1deg); }
  70% { transform: scale(1.01, 0.98) skewX(-1deg); }
  100% { transform: scale(0.99, 1.02); }
}
@keyframes spark {
  0% { opacity: 0; transform: translateY(12px); }
  30% { opacity: 1; }
  100% { opacity: 0; transform: translateY(-22px); }
}
</style>
<rect width="100%" height="100%" rx="10" fill="${theme.background}"/>
<svg width="100%" height="100%" ${viewBox}>
${body}
</svg>
</svg>`;
}
