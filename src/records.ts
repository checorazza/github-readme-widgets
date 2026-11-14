import type { ContributionDay } from "./streak.js";

export interface Records {
  bestDay: ContributionDay | null;
  /** YYYY-MM */
  bestMonth: { month: string; count: number } | null;
  activeDaysThisYear: number;
}

/** `days` must be sorted. On a tie, the first one keeps the record. */
export function computeRecords(days: ContributionDay[], today: string): Records {
  const active = days.filter((day) => day.date <= today && day.count > 0);
  const months = new Map<string, number>();
  for (const { date, count } of active) {
    const month = date.slice(0, 7);
    months.set(month, (months.get(month) ?? 0) + count);
  }

  let bestDay: Records["bestDay"] = null;
  for (const day of active) if (!bestDay || day.count > bestDay.count) bestDay = day;
  let bestMonth: Records["bestMonth"] = null;
  for (const [month, count] of months) if (!bestMonth || count > bestMonth.count) bestMonth = { month, count };

  return {
    bestDay,
    bestMonth,
    activeDaysThisYear: active.filter(({ date }) => date.startsWith(today.slice(0, 4))).length,
  };
}
