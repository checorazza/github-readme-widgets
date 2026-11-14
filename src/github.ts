import type { ContributionDay } from "./streak.js";
import type { RepoLanguages } from "./languages.js";

async function query<T>(graphql: string, variables: Record<string, unknown>): Promise<T> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set");

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "github-readme-widgets",
    },
    body: JSON.stringify({ query: graphql, variables }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`GitHub responded ${response.status}`);

  const body = (await response.json()) as { data?: T; errors?: { message: string }[] };
  // Partial data would draw wrong numbers, so any error fails the request.
  if (body.errors?.length) throw new Error(body.errors.map((e) => e.message).join("; "));
  if (!body.data) throw new Error("GitHub returned no data");
  return body.data;
}

interface Calendar {
  contributionCalendar: {
    weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
  };
}

/** Every day since the account was created. GitHub allows one year per collection. */
export async function fetchContributionDays(login: string): Promise<ContributionDay[]> {
  const { user } = await query<{ user: { createdAt: string } }>(
    `query($login: String!) { user(login: $login) { createdAt } }`,
    { login },
  );

  const firstYear = new Date(user.createdAt).getUTCFullYear();
  const lastYear = new Date().getUTCFullYear();
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);
  const fields = years.map(
    (year) => `y${year}: contributionsCollection(from: "${year}-01-01T00:00:00Z", to: "${year}-12-31T23:59:59Z") {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }`,
  );
  const data = await query<{ user: Record<string, Calendar> }>(
    `query($login: String!) { user(login: $login) { ${fields.join("\n")} } }`,
    { login },
  );

  // Keyed by date so a day returned by two years is counted once.
  const byDate = new Map<string, number>();
  for (const { contributionCalendar } of Object.values(data.user)) {
    for (const day of contributionCalendar.weeks.flatMap((week) => week.contributionDays)) {
      byDate.set(day.date, Math.max(day.contributionCount, byDate.get(day.date) ?? 0));
    }
  }
  return [...byDate].map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date));
}

interface RepoPage {
  user: {
    repositories: {
      pageInfo: { hasNextPage: boolean; endCursor: string | null };
      nodes: {
        isPrivate: boolean;
        languages: { edges: { size: number; node: { name: string; color: string | null } }[] };
      }[];
    };
  };
}

/** Languages of every repository the user owns, forks excluded. */
export async function fetchRepoLanguages(login: string): Promise<RepoLanguages[]> {
  const repos: RepoLanguages[] = [];
  let cursor: string | null = null;
  do {
    const page: RepoPage = await query<RepoPage>(
      `query($login: String!, $cursor: String) {
        user(login: $login) {
          repositories(first: 100, after: $cursor, ownerAffiliations: OWNER, isFork: false) {
            pageInfo { hasNextPage endCursor }
            nodes {
              isPrivate
              languages(first: 50, orderBy: { field: SIZE, direction: DESC }) {
                edges { size node { name color } }
              }
            }
          }
        }
      }`,
      { login, cursor },
    );
    const { nodes, pageInfo } = page.user.repositories;
    for (const repo of nodes) {
      repos.push({
        isPrivate: repo.isPrivate,
        languages: repo.languages.edges.map(({ size, node }) => ({ ...node, size })),
      });
    }
    cursor = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  } while (cursor);
  return repos;
}
