import { config } from "../src/config.js";
import { fetchRepoLanguages } from "../src/github.js";
import { renderLanguagesCard } from "../src/languages-card.js";
import { topLanguages } from "../src/languages.js";
import { serveCard } from "../src/respond.js";

export function GET(request: Request): Promise<Response> {
  return serveCard(request, async (theme, wide) => {
    const repos = await fetchRepoLanguages(config.username);
    return renderLanguagesCard(topLanguages(repos, config.languagesShown, config.hiddenLanguages), theme, wide);
  });
}
