import { pastel } from "./language-colors.js";
import type { LanguageShare } from "./languages.js";
import { card, escapeXml, widthOf } from "./svg.js";
import type { Theme } from "./theme.js";

const COLUMNS = 3;
const SEGMENT_GAP = 3;

const layouts = {
  wide: { margin: 32, columnGap: 34, fontSize: 15, minSegment: 14, maxName: 20 },
  regular: { margin: 24, columnGap: 22, fontSize: 14, minSegment: 9, maxName: 11 },
};

export function formatPercent(percent: number): string {
  return percent < 0.1 ? "<0.1%" : `${percent.toFixed(1)}%`;
}

function shorten(name: string, max: number): string {
  return name.length > max ? `${name.slice(0, max - 1).trimEnd()}…` : name;
}

/** Widths in the bar. Tiny languages get a visible minimum, taken from the rest. */
function segmentWidths(languages: LanguageShare[], barWidth: number, minimum: number): number[] {
  const widths = languages.map(({ percent }) => Math.max(minimum, (percent / 100) * barWidth));
  const shown = languages.reduce((sum, { percent }) => sum + percent, 0) / 100;
  const scale = (shown * barWidth) / widths.reduce((sum, width) => sum + width, 0);
  return widths.map((width) => width * scale);
}

export function renderLanguagesCard(languages: LanguageShare[], theme: Theme, wide = false): string {
  const { margin, columnGap, fontSize, minSegment, maxName } = layouts[wide ? "wide" : "regular"];
  const title = `<text class="fade" x="${margin}" y="42" font-size="18" font-weight="700" fill="${theme.text}">Top Languages</text>`;
  if (languages.length === 0) {
    return card(
      theme,
      "Top languages: no data yet",
      `${title}\n<text x="${margin}" y="105" font-size="${fontSize}" fill="${theme.muted}">No code to show yet</text>`,
      wide,
    );
  }

  // The gap after the last segment falls outside the bar, so both edges line up with the text.
  const barWidth = widthOf(wide) - margin * 2 + SEGMENT_GAP;
  let x = margin;
  const segments = segmentWidths(languages, barWidth, minSegment).map((width, i) => {
    const { name, color } = languages[i]!;
    const rect = `<rect x="${x.toFixed(2)}" y="58" width="${(width - SEGMENT_GAP).toFixed(2)}" height="22" rx="3" fill="${pastel(name, color, theme)}"/>`;
    x += width;
    return rect;
  });

  const columnWidth = (widthOf(wide) - margin * 2 - columnGap * (COLUMNS - 1)) / COLUMNS;
  const rows = Math.ceil(languages.length / COLUMNS);
  const legend = languages.map(({ name, color, percent }, i) => {
    const left = margin + Math.floor(i / rows) * (columnWidth + columnGap);
    const y = 113 + (i % rows) * 27;
    return `<g class="fade" style="animation-delay: ${(0.2 + i * 0.06).toFixed(2)}s" font-size="${fontSize}">
<rect x="${left.toFixed(1)}" y="${y - 11}" width="12" height="12" rx="3" fill="${pastel(name, color, theme)}"/>
<text x="${(left + 20).toFixed(1)}" y="${y}" fill="${theme.text}">${escapeXml(shorten(name, maxName))}</text>
<text x="${(left + columnWidth).toFixed(1)}" y="${y}" text-anchor="end" fill="${theme.muted}">${escapeXml(formatPercent(percent))}</text>
</g>`;
  });

  const summary = languages.map(({ name, percent }) => `${name} ${formatPercent(percent)}`).join(", ");
  return card(
    theme,
    `Top languages: ${summary}`,
    `${title}
<g class="grow" style="transform-origin: ${margin}px 0">${segments.join("")}</g>
${legend.join("\n")}`,
    wide,
  );
}
