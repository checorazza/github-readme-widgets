import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { GET as refresh } from "../api/cron/refresh.js";
import { pastel } from "../src/language-colors.js";
import { formatPercent, renderLanguagesCard } from "../src/languages-card.js";
import { topLanguages } from "../src/languages.js";
import { serveCard } from "../src/respond.js";
import { formatDate, renderStreakCard } from "../src/streak-card.js";
import { computeStreaks, todayIn } from "../src/streak.js";
import { themes } from "../src/theme.js";

const days = (start: string, counts: number[]) =>
  counts.map((count, i) => ({
    date: new Date(Date.parse(start) + i * 86_400_000).toISOString().slice(0, 10),
    count,
  }));

afterEach(() => {
  delete process.env.CRON_SECRET;
});

test("counts total, current and longest streaks", () => {
  const stats = computeStreaks(days("2026-01-01", [0, 1, 2, 3, 0, 4, 5]), "2026-01-07");
  assert.equal(stats.total, 15);
  assert.equal(stats.firstDate, "2026-01-02");
  assert.deepEqual(stats.longest, { length: 3, start: "2026-01-02", end: "2026-01-04" });
  assert.deepEqual(stats.current, { length: 2, start: "2026-01-06", end: "2026-01-07" });
});

test("an empty today keeps the streak, an empty yesterday breaks it", () => {
  assert.equal(computeStreaks(days("2026-01-01", [1, 1, 0]), "2026-01-03").current.length, 2);
  assert.equal(computeStreaks(days("2026-01-01", [1, 1, 0, 0]), "2026-01-04").current.length, 0);
});

test("ignores days after today and crosses years", () => {
  const stats = computeStreaks(days("2025-12-31", [1, 1, 9]), "2026-01-01");
  assert.equal(stats.total, 2);
  assert.equal(stats.current.length, 2);
});

test("handles an account without contributions", () => {
  const stats = computeStreaks([], "2026-01-01");
  assert.equal(stats.total, 0);
  assert.match(renderStreakCard(stats, themes.dark, "2026-01-01"), /contributions since 2026/);
});

test("today follows the configured time zone", () => {
  const now = new Date("2026-01-02T02:00:00Z");
  assert.equal(todayIn("America/Argentina/Buenos_Aires", now), "2026-01-01");
  assert.equal(todayIn("UTC", now), "2026-01-02");
});

test("shows the year only for other years", () => {
  assert.equal(formatDate("2026-08-01", "2026"), "Aug 1");
  assert.equal(formatDate("2025-08-01", "2026"), "Aug 1, 2025");
});

test("adds languages across repos, hides and limits them", () => {
  const repo = (languages: [string, number][]) => ({
    isPrivate: false,
    languages: languages.map(([name, size]) => ({ name, size, color: null })),
  });
  const repos = [repo([["Python", 50], ["HTML", 900]]), repo([["Python", 25], ["Go", 20], ["C", 5]])];
  const result = topLanguages(repos, 2, ["html"]);
  assert.deepEqual(result.map(({ name, percent }) => [name, percent]), [["Python", 75], ["Go", 20]]);
  assert.deepEqual(topLanguages([], 6), []);
});

test("regular cards scale in proportion, wide ones keep their height", () => {
  const root = (svg: string) => svg.slice(0, svg.indexOf(">"));
  assert.match(root(renderLanguagesCard([], themes.dark)), /width="495" height="195" viewBox="0 0 495 195"/);
  const wide = root(renderLanguagesCard([], themes.dark, true));
  assert.match(wide, /width="100%" height="195"/);
  assert.doesNotMatch(wide, /viewBox/);
});

test("escapes text in the SVG", () => {
  const svg = renderLanguagesCard([{ name: "A<B&C", color: "#fff", percent: 0.01 }], themes.light);
  assert.match(svg, /A&lt;B&amp;C/);
  assert.match(svg, /&lt;0\.1%/);
  assert.equal(formatPercent(65.34), "65.3%");
});

test("language colors are pastel, with GitHub's hue for unlisted ones", () => {
  assert.equal(pastel("Python", "#3572A5", themes.dark), "hsl(208, 75%, 81%)");
  assert.equal(pastel("Unlisted", "#00FF00", themes.light), "hsl(120, 62%, 70%)");
  assert.equal(pastel("Unlisted", "#858585", themes.dark), "hsl(0, 0%, 81%)");
});

test("lays out nine languages in three columns inside the card", () => {
  const languages = [90, 4, 2, 1, 1, 0.5, 0.5, 0.05, 0.05].map((percent, i) => ({
    name: i === 0 ? "Jupyter Notebook" : `L${i}`,
    color: "#3572A5",
    percent,
  }));
  for (const [wide, width] of [[true, 846], [false, 495]] as const) {
    const svg = renderLanguagesCard(languages, themes.dark, wide);
    const marks = [...svg.matchAll(/<rect x="([\d.]+)" y="(\d+)" width="12" height="12"/g)];
    assert.equal(new Set(marks.map((mark) => mark[1])).size, 3);
    assert.equal(new Set(marks.map((mark) => mark[2])).size, 3);
    const bar = [...svg.matchAll(/<rect x="([\d.]+)" y="58" width="([\d.]+)"/g)];
    assert.equal(bar.length, 9);
    assert.ok(Math.min(...bar.map((segment) => Number(segment[2]))) > 4);
    assert.ok(Number(bar.at(-1)![1]) + Number(bar.at(-1)![2]) < width - 20);
    assert.match(svg, wide ? />Jupyter Notebook</ : />Jupyter No…</);
  }
});

test("draws the last 30 days and highlights the current streak", () => {
  const stats = computeStreaks(days("2026-01-01", [...Array(38).fill(0), 5, 10]), "2026-02-09");
  assert.equal(stats.recent.length, 30);
  const svg = renderStreakCard(stats, themes.dark, "2026-02-09", true);
  assert.equal(svg.match(/class="rise"/g)?.length, 30);
  assert.equal(svg.split(`fill="${themes.dark.accent}"`).length - 1, 2);
  // The best day uses the full height of the chart.
  assert.match(svg, /height="104.0"/);
});

test("an empty chart highlights nothing and has valid sizes", () => {
  const stats = computeStreaks(days("2026-01-01", Array(5).fill(0)), "2026-01-05");
  for (const wide of [true, false]) {
    const svg = renderStreakCard(stats, themes.light, "2026-01-05", wide);
    assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
    assert.ok(!svg.includes(`fill="${themes.light.accent}"`));
  }
});

test("rejects unknown parameters without rendering", async () => {
  let rendered = false;
  const render = async () => ((rendered = true), "<svg/>");
  for (const search of ["?x=1", "?theme=pink", "?theme=dark&x=1", "?layout=wide"]) {
    assert.equal((await serveCard(new Request(`https://x.test/${search}`), render)).status, 400);
  }
  assert.equal(rendered, false);
  assert.equal((await serveCard(new Request("https://x.test/?theme=light"), render)).status, 200);
});

test("a GitHub failure is an uncached 502 that hides details", async (t) => {
  t.mock.method(console, "error", () => {});
  const response = await serveCard(new Request("https://x.test/"), async () => {
    throw new Error("secret detail");
  });
  assert.equal(response.status, 502);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.doesNotMatch(await response.text(), /secret/);
});

test("the cron needs its secret", async () => {
  const call = (authorization: string) =>
    refresh(new Request("https://x.test/", { headers: { authorization } }));
  assert.equal((await call("Bearer undefined")).status, 401);
  process.env.CRON_SECRET = "right";
  assert.equal((await call("Bearer wrong")).status, 401);
});
