import { config } from "../src/config.js";
import { fetchContributionDays, fetchRepoLanguages } from "../src/github.js";
import { computeStreaks, todayIn } from "../src/streak.js";
import { loadToken } from "./env.js";

const source = loadToken();
const [repos, days] = await Promise.all([
  fetchRepoLanguages(config.username),
  fetchContributionDays(config.username),
]);
const privateRepos = repos.filter((repo) => repo.isPrivate);
console.log({
  tokenFrom: source,
  publicRepos: repos.length - privateRepos.length,
  privateRepos: privateRepos.length,
  privateReposWithLanguages: privateRepos.filter((repo) => repo.languages.length > 0).length,
  streak: computeStreaks(days, todayIn(config.timeZone)),
});
