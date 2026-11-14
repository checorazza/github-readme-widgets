/** The year is shown only when it is not the current one. */
export function formatDate(date: string, currentYear: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: date.startsWith(currentYear) ? undefined : "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** `month` is YYYY-MM. */
export function formatMonth(month: string, currentYear: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: month.startsWith(currentYear) ? undefined : "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
}
