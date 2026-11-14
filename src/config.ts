export const config = {
  username: "checorazza",
  /** Decides which day is "today" for the streak. The cron in vercel.json runs at midnight here. */
  timeZone: "America/Argentina/Buenos_Aires",
  languagesShown: 9,
  /** Languages to leave out, spelled as GitHub does. Example: ["HTML", "CSS"] */
  hiddenLanguages: [] as string[],
};
