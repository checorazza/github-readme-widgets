# GitHub README widgets

SVG cards for a GitHub profile, hosted on Vercel's free plan and refreshed once a day.

| Card | URL |
|---|---|
| Streak and personal records | `/api/streak` |
| Top languages | `/api/languages` |

They are dark by default. Add `?theme=light` for the light version. `?layout=wide&theme=dark` and `?layout=wide&theme=light` fill the width of the page, at the same height. Other parameters are rejected, so nobody can use up the GitHub quota.

## Settings

- `src/config.ts`: user, time zone, number of languages and languages to hide.
- `src/theme.ts`: card colors.
- `src/language-colors.ts`: pastel color of each language.
- `vercel.json`: refresh time, in UTC. `0 3 * * *` is midnight in Argentina.

Languages are measured in bytes across all repositories the user owns, private ones included and forks excluded. Only names and percentages are published.

## Run locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:4321. It uses `GITHUB_TOKEN` from `.env`, or your `gh` session if there is none.

`pnpm test` and `pnpm typecheck` check the code.

## Deploy

1. Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) with access to **All repositories** and no extra permissions (Metadata read-only is included).
2. Copy `.env.example` to `.env`, paste the token and run `pnpm check:token`. If `privateRepos` is lower than expected, add **Contents: read-only** to the token.
3. Import the repository in Vercel. Keep the default settings.
4. Before deploying, add `GITHUB_TOKEN` and `CRON_SECRET` as environment variables. `openssl rand -hex 32` generates a good secret.

When the token expires, the cards keep their last cached version for a while and then stop loading. Replace the token in Vercel and redeploy.

## Use in a profile

Replace `YOUR-PROJECT` with the Vercel domain. Phones and tablets get the regular card, and larger screens the wide one:

```html
<picture>
  <source media="(max-width: 1011px) and (prefers-color-scheme: light)" srcset="https://YOUR-PROJECT.vercel.app/api/streak?theme=light">
  <source media="(max-width: 1011px)" srcset="https://YOUR-PROJECT.vercel.app/api/streak?theme=dark">
  <source media="(prefers-color-scheme: light)" srcset="https://YOUR-PROJECT.vercel.app/api/streak?layout=wide&theme=light">
  <img width="100%" src="https://YOUR-PROJECT.vercel.app/api/streak?layout=wide&theme=dark" alt="GitHub streak">
</picture>
<picture>
  <source media="(max-width: 1011px) and (prefers-color-scheme: light)" srcset="https://YOUR-PROJECT.vercel.app/api/languages?theme=light">
  <source media="(max-width: 1011px)" srcset="https://YOUR-PROJECT.vercel.app/api/languages?theme=dark">
  <source media="(prefers-color-scheme: light)" srcset="https://YOUR-PROJECT.vercel.app/api/languages?layout=wide&theme=light">
  <img width="100%" src="https://YOUR-PROJECT.vercel.app/api/languages?layout=wide&theme=dark" alt="Top languages">
</picture>
```

## How the refresh works

Vercel's CDN stores each card for a day. The daily cron marks them as stale, and the next visit triggers an update. That first visit can still see the old card, and GitHub's image proxy may hold it for about another hour.
