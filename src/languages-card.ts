import { pastel } from "./language-colors.js";
import type { LanguageShare } from "./languages.js";
import { card, escapeXml, WIDTH } from "./svg.js";
import type { Theme } from "./theme.js";

const MARGIN = 25;
const BAR_WIDTH = WIDTH - MARGIN * 2;
const COLUMNS = 3;
const COLUMN_GAP = 22;
const COLUMN_WIDTH = (BAR_WIDTH - COLUMN_GAP * (COLUMNS - 1)) / COLUMNS;
const MIN_SEGMENT = 6;
const MAX_NAME = 12;

export function formatPercent(percent: number): string {
  return percent < 0.1 ? "<0.1%" : `${percent.toFixed(1)}%`;
}

function shorten(name: string): string {
  return name.length > MAX_NAME ? `${name.slice(0, MAX_NAME - 1).trimEnd()}…` : name;
}

/** Widths in the bar. Tiny languages get a visible minimum, taken from the rest. */
function segmentWidths(languages: LanguageShare[]): number[] {
  const widths = languages.map(({ percent }) => Math.max(MIN_SEGMENT, (percent / 100) * BAR_WIDTH));
  const shown = languages.reduce((sum, { percent }) => sum + percent, 0) / 100;
  const scale = (shown * BAR_WIDTH) / widths.reduce((sum, width) => sum + width, 0);
  return widths.map((width) => width * scale);
}

export function renderLanguagesCard(languages: LanguageShare[], theme: Theme, wide = false): string {
  const title = `<text class="fade" x="${MARGIN}" y="40" font-size="18" font-weight="700" fill="${theme.label}">Top Languages</text>`;
  if (languages.length === 0) {
    return card(theme, "Top languages: no data yet", `${title}
<text x="${MARGIN}" y="105" font-size="14" fill="${theme.number}">No code to show yet</text>`, wide);
  }

  let x = MARGIN;
  const segments: string[] = [];
  // Drawn on top, they keep neighbours with similar colors apart, like Python and TypeScript.
  const separators: string[] = [];
  const widths = segmentWidths(languages);
  for (const [i, { name, color }] of languages.entries()) {
    const width = widths[i]!;
    segments.push(`<rect x="${x.toFixed(2)}" y="60" width="${width.toFixed(2)}" height="10" fill="${pastel(name, color, theme)}"/>`);
    if (x > MARGIN) {
      separators.push(`<rect x="${(x - 1).toFixed(2)}" y="60" width="2" height="10" fill="${theme.background}"/>`);
    }
    x += width;
  }

  const rows = Math.ceil(languages.length / COLUMNS);
  const legend = languages.map(({ name, color, percent }, i) => {
    const left = MARGIN + Math.floor(i / rows) * (COLUMN_WIDTH + COLUMN_GAP);
    const y = 104 + (i % rows) * 28;
    return `<g class="fade" style="animation-delay: ${(0.2 + i * 0.1).toFixed(1)}s" font-size="13">
<circle cx="${left + 5}" cy="${y - 4.5}" r="5" fill="${pastel(name, color, theme)}"/>
<text x="${left + 16}" y="${y}" fill="${theme.number}">${escapeXml(shorten(name))}</text>
<text x="${left + COLUMN_WIDTH}" y="${y}" text-anchor="end" fill="${theme.label}">${escapeXml(formatPercent(percent))}</text>
</g>`;
  });

  const summary = languages.map(({ name, percent }) => `${name} ${formatPercent(percent)}`).join(", ");
  return card(theme, `Top languages: ${summary}`, `${title}
<defs><clipPath id="bar"><rect x="${MARGIN}" y="60" width="${BAR_WIDTH}" height="10" rx="5"/></clipPath></defs>
<g clip-path="url(#bar)">
<rect x="${MARGIN}" y="60" width="${BAR_WIDTH}" height="10" fill="${theme.divider}" opacity="0.3"/>
<g class="grow" style="transform-origin: ${MARGIN}px 0">${segments.join("")}${separators.join("")}</g>
</g>
${legend.join("\n")}`, wide);
}
