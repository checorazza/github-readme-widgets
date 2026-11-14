import { config } from "../src/config.js";
import { fetchContributionDays } from "../src/github.js";
import { computeRecords } from "../src/records.js";
import { serveCard } from "../src/respond.js";
import { renderStreakCard } from "../src/streak-card.js";
import { computeStreaks, todayIn } from "../src/streak.js";

export function GET(request: Request): Promise<Response> {
  return serveCard(request, async (theme, wide) => {
    const today = todayIn(config.timeZone);
    const days = await fetchContributionDays(config.username);
    return renderStreakCard(computeStreaks(days, today), computeRecords(days, today), theme, today, wide);
  });
}
