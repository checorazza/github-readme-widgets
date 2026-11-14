import { formatDate, formatMonth } from "./dates.js";
import { flame } from "./flame.js";
import { pastelHue } from "./language-colors.js";
import type { Records } from "./records.js";
import type { StreakStats } from "./streak.js";
import { card } from "./svg.js";
import type { Theme } from "./theme.js";

const layouts = {
  wide: {
    flame: { x: 100, y: 176, scale: 1 },
    text: { x: 188, y: 100, size: 26, detail: 28 },
    records: { x: 432, y: 88, columns: 2, stepX: 200, stepY: 60, size: 28, indent: 17 },
  },
  regular: {
    flame: { x: 70, y: 116, scale: 0.64 },
    text: { x: 132, y: 72, size: 24, detail: 25 },
    records: { x: 24, y: 156, columns: 4, stepX: 115, stepY: 0, size: 24, indent: 12 },
  },
};

export function renderStreakCard(
  { current, longest }: StreakStats,
  { bestDay, bestMonth, activeDaysThisYear }: Records,
  theme: Theme,
  today: string,
  wide = false,
): string {
  const { flame: fire, text, records } = layouts[wide ? "wide" : "regular"];
  const year = today.slice(0, 4);
  const lit = current.length > 0;
  const headline = lit ? `${current.length === 1 ? "day" : "days"} in a row` : "Streak on pause";
  const detail = lit ? `Since ${formatDate(current.start, year)}` : "The next contribution lights it up";

  // The regular card has no room for the dates.
  const items = [
    { value: bestDay?.count ?? 0, label: wide && bestDay ? `best day, ${formatDate(bestDay.date, year)}` : "best day", hue: 48 },
    {
      value: bestMonth?.count ?? 0,
      label: wide && bestMonth ? `best month, ${formatMonth(bestMonth.month, year)}` : "best month",
      hue: 265,
    },
    { value: longest.length, label: "longest streak", hue: 14 },
    { value: activeDaysThisYear, label: wide ? `active days in ${year}` : "active days", hue: 140 },
  ].map(({ value, label, hue }, i) => {
    const x = records.x + (i % records.columns) * records.stepX;
    const y = records.y + Math.floor(i / records.columns) * records.stepY;
    return `<g class="fade" style="animation-delay: ${(0.2 + i * 0.1).toFixed(1)}s">
<rect x="${x}" y="${y - 22}" width="5" height="44" rx="2.5" fill="${pastelHue(hue, theme)}"/>
<text x="${x + records.indent}" y="${y}" font-size="${records.size}" font-weight="700" fill="${theme.text}">${value.toLocaleString("en-US")}</text>
<text x="${x + records.indent}" y="${y + 20}" font-size="14" fill="${theme.muted}">${label}</text>
</g>`;
  });

  return card(
    theme,
    `Current streak ${current.length} days, longest streak ${longest.length} days, best day ${bestDay?.count ?? 0} contributions, best month ${bestMonth?.count ?? 0}, ${activeDaysThisYear} active days in ${year}`,
    `${flame(current.length, theme, fire.x, fire.y, fire.scale)}
<g class="fade">
<text x="${text.x}" y="${text.y}" font-size="${text.size}" font-weight="700" fill="${theme.text}">${headline}</text>
<text x="${text.x}" y="${text.y + text.detail}" font-size="14" fill="${theme.muted}">${detail}</text>
</g>
${wide ? `<text class="fade" x="${records.x}" y="42" font-size="18" font-weight="700" fill="${theme.text}">Personal Records</text>` : ""}
${items.join("\n")}`,
    wide,
  );
}
