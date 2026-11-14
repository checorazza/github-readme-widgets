import { themes, type Theme } from "./theme.js";

export const CACHE_TAG = "widgets";

/**
 * Serves an SVG card. The CDN keeps it for a day, or until the cron invalidates it, and
 * keeps showing the last good card if GitHub fails. Browsers and GitHub's image proxy
 * hold it for an hour at most.
 */
export async function serveCard(request: Request, render: (theme: Theme) => Promise<string>): Promise<Response> {
  // Each distinct query string is a separate cache entry, so only known ones may reach GitHub.
  const { search } = new URL(request.url);
  const theme = { "": themes.dark, "?theme=dark": themes.dark, "?theme=light": themes.light }[search];
  if (!theme) return error(400, "Only ?theme=dark or ?theme=light is supported");

  try {
    return new Response(await render(theme), {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        "Vercel-CDN-Cache-Control": "max-age=86400, stale-while-revalidate=86400, stale-if-error=604800",
        "Vercel-Cache-Tag": CACHE_TAG,
      },
    });
  } catch (cause) {
    console.error("Could not render the card:", cause);
    return error(502, "Could not load data from GitHub");
  }
}

function error(status: number, message: string): Response {
  return new Response(message, { status, headers: { "Cache-Control": "no-store" } });
}
