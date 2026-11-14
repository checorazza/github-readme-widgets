export interface ContributionDay {
  /** YYYY-MM-DD */
  date: string;
  count: number;
}

export interface Streak {
  length: number;
  start: string;
  end: string;
}

export interface StreakStats {
  total: number;
  firstDate: string;
  current: Streak;
  longest: Streak;
  /** The last 30 days, oldest first. */
  recent: ContributionDay[];
}

const RECENT_DAYS = 30;

export function todayIn(timeZone: string, now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** `days` must be consecutive and sorted. Days after `today` are ignored. */
export function computeStreaks(days: ContributionDay[], today: string): StreakStats {
  const past = days.filter((day) => day.date <= today);
  const none: Streak = { length: 0, start: today, end: today };
  let run = none;
  let longest = none;
  let total = 0;
  let firstDate: string | undefined;

  for (const { date, count } of past) {
    if (count > 0) {
      total += count;
      firstDate ??= date;
      run = { length: run.length + 1, start: run.length ? run.start : date, end: date };
      if (run.length > longest.length) longest = run;
    } else if (date !== today) {
      // Today can still get a contribution, so an empty today keeps the streak alive.
      run = none;
    }
  }
  return { total, firstDate: firstDate ?? today, current: run, longest, recent: past.slice(-RECENT_DAYS) };
}
