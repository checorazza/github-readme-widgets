import type { Streak, StreakStats } from "./streak.js";
import { card } from "./svg.js";
import type { Theme } from "./theme.js";

const FLAME =
  "M 1.5 0.67 C 1.5 0.67 2.24 3.32 2.24 5.47 C 2.24 7.53 0.89 9.2 -1.17 9.2 C -3.23 9.2 -4.79 7.53 -4.79 5.47 L -4.76 5.11 C -6.78 7.51 -8 10.62 -8 13.99 C -8 18.41 -4.42 22 0 22 C 4.42 22 8 18.41 8 13.99 C 8 8.6 5.41 3.79 1.5 0.67 Z M -0.29 19 C -2.07 19 -3.51 17.6 -3.51 15.86 C -3.51 14.24 -2.46 13.1 -0.7 12.74 C 1.07 12.38 2.9 11.53 3.92 10.16 C 4.31 11.45 4.51 12.81 4.51 14.2 C 4.51 16.85 2.36 19 -0.29 19 Z";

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
  const number = (value: number) => value.toLocaleString("en-US");
  const date = (value: string) => formatDate(value, today.slice(0, 4));
  const range = ({ length, start, end }: Streak) =>
    length === 0 ? "No contributions yet" : start === end ? date(start) : `${date(start)} - ${date(end)}`;
  const currentRange = stats.current.length === 0 ? "Starts with your next one" : range(stats.current);

  const side = (x: number, value: number, label: string, detail: string, delay: number) => `
<g class="fade" style="animation-delay: ${delay}s" text-anchor="middle">
<text x="${x}" y="80" font-size="28" font-weight="700" fill="${theme.number}">${number(value)}</text>
<text x="${x}" y="116" font-size="14" fill="${theme.label}">${label}</text>
<text x="${x}" y="146" font-size="12" fill="${theme.label}">${detail}</text>
</g>`;

  return card(
    theme,
    `${number(stats.total)} total contributions, current streak ${stats.current.length} days, longest streak ${stats.longest.length} days`,
    `<defs><mask id="ring"><rect width="495" height="195" fill="white"/><ellipse cx="247.5" cy="32" rx="13" ry="18" fill="black"/></mask></defs>
<path d="M165 28V170M330 28V170" stroke="${theme.divider}"/>
${side(82.5, stats.total, "Total Contributions", `${formatDate(stats.firstDate, "none")} - Present`, 0.2)}
<g class="fade" text-anchor="middle">
<circle cx="247.5" cy="71" r="40" fill="none" stroke="${theme.accent}" stroke-width="5" mask="url(#ring)"/>
<path d="${FLAME}" transform="translate(247.5 19.5)" fill="${theme.icon}"/>
<text x="247.5" y="80" font-size="28" font-weight="700" fill="${theme.number}">${number(stats.current.length)}</text>
<text x="247.5" y="140" font-size="14" font-weight="700" fill="${theme.label}">Current Streak</text>
<text x="247.5" y="166" font-size="12" fill="${theme.label}">${currentRange}</text>
</g>
${side(412.5, stats.longest.length, "Longest Streak", range(stats.longest), 0.4)}`,
    wide,
  );
}
