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
  current: Streak;
  longest: Streak;
}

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

  for (const { date, count } of past) {
    if (count > 0) {
      run = { length: run.length + 1, start: run.length ? run.start : date, end: date };
      if (run.length > longest.length) longest = run;
    } else if (date !== today) {
      // Today can still get a contribution, so an empty today keeps the streak alive.
      run = none;
    }
  }
  return { current: run, longest };
}
