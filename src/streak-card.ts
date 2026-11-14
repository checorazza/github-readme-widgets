import type { Streak, StreakStats } from "./streak.js";
import { card } from "./svg.js";
import type { Theme } from "./theme.js";

interface Layout {
  streak: { x: number; y: number; size: number };
  range?: { x: number; y: number };
  total: { x: number; y: number };
  longest: { x: number; y: number };
  chart: { left: number; right: number; bottom: number; height: number };
}

const layouts: Record<"wide" | "regular", Layout> = {
  wide: {
    streak: { x: 32, y: 104, size: 84 },
    range: { x: 32, y: 160 },
    total: { x: 300, y: 70 },
    longest: { x: 300, y: 138 },
    chart: { left: 446, right: 814, bottom: 140, height: 104 },
  },
  regular: {
    streak: { x: 24, y: 78, size: 64 },
    total: { x: 246, y: 58 },
    longest: { x: 380, y: 58 },
    chart: { left: 24, right: 471, bottom: 158, height: 58 },
  },
};

/** The year is shown only when it is not the current one. */
export function formatDate(date: string, currentYear: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: date.startsWith(currentYear) ? undefined : "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function renderStreakCard(stats: StreakStats, theme: Theme, today: string, wide = false): string {
  const { streak, range, total, longest, chart } = layouts[wide ? "wide" : "regular"];
  const { current } = stats;
  const number = (value: number) => value.toLocaleString("en-US");
  const date = (value: string) => formatDate(value, today.slice(0, 4));
  const days = (count: number) => (count === 1 ? "day" : "days");
  const span = ({ start, end }: Streak) => (start === end ? date(start) : `${date(start)} - ${date(end)}`);

  const value = number(current.length);
  // SVG text cannot be measured here. Digits are about 0.56 of the font size wide.
  const labelX = Math.round(streak.x + value.length * streak.size * 0.56 + 12);
  const stat = ({ x, y }: { x: number; y: number }, text: string, label: string, delay: number) => `
<g class="fade" style="animation-delay: ${delay}s">
<text x="${x}" y="${y}" font-size="24" font-weight="700" fill="${theme.text}">${text}</text>
<text x="${x}" y="${y + 20}" font-size="14" fill="${theme.muted}">${label}</text>
</g>`;

  const step = (chart.right - chart.left) / stats.recent.length;
  const highest = Math.max(1, ...stats.recent.map(({ count }) => count));
  const bars = stats.recent.map(({ date: day, count }, i) => {
    // Days without contributions keep a thin mark, so the gaps are readable.
    const height = count === 0 ? 3 : Math.max(6, (count / highest) * chart.height);
    const inStreak = current.length > 0 && day >= current.start && day <= current.end;
    const x = chart.left + i * step;
    return `<rect class="rise" style="animation-delay: ${(0.2 + i * 0.02).toFixed(2)}s; transform-origin: 0 ${chart.bottom}px" x="${x.toFixed(1)}" y="${(chart.bottom - height).toFixed(1)}" width="${(step * 0.7).toFixed(1)}" height="${height.toFixed(1)}" rx="2" fill="${inStreak ? theme.accent : theme.bar}"/>`;
  });
  const lastBarEnd = chart.right - step * 0.3;
  const captions = stats.recent.length
    ? `<text x="${chart.left}" y="${chart.bottom + 22}" font-size="14" fill="${theme.muted}">${date(stats.recent[0]!.date)}</text>
<text x="${lastBarEnd.toFixed(1)}" y="${chart.bottom + 22}" font-size="14" text-anchor="end" fill="${theme.muted}">${date(stats.recent.at(-1)!.date)}</text>`
    : "";

  return card(
    theme,
    `Current streak ${value} ${days(current.length)}, longest streak ${number(stats.longest.length)} ${days(stats.longest.length)}, ${number(stats.total)} contributions since ${stats.firstDate.slice(0, 4)}`,
    `<g class="fade">
<text x="${streak.x}" y="${streak.y}" font-size="${streak.size}" font-weight="700" fill="${theme.text}">${value}</text>
<text x="${labelX}" y="${streak.y - 22}" font-size="18" fill="${theme.text}">${days(current.length)}</text>
<text x="${labelX}" y="${streak.y}" font-size="14" fill="${theme.muted}">current streak</text>
${range ? `<text x="${range.x}" y="${range.y}" font-size="14" fill="${theme.muted}">${current.length ? span(current) : "Starts with your next contribution"}</text>` : ""}
</g>
${stat(total, number(stats.total), "contributions", 0.1)}
${stat(longest, number(stats.longest.length), "longest streak", 0.2)}
${bars.join("\n")}
${captions}`,
    wide,
  );
}
