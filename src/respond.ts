import { themes, type Theme } from "./theme.js";

// Each distinct query string is a separate cache entry, so only known ones may reach GitHub.
const variants: Record<string, { theme: Theme; wide: boolean }> = {
  "": { theme: themes.dark, wide: false },
  "?theme=dark": { theme: themes.dark, wide: false },
  "?theme=light": { theme: themes.light, wide: false },
  "?layout=wide&theme=dark": { theme: themes.dark, wide: true },
  "?layout=wide&theme=light": { theme: themes.light, wide: true },
};

export const CACHE_TAG = "widgets";

/**
 * Serves an SVG card. The CDN keeps it for a day, or until the cron invalidates it, and
 * keeps showing the last good card if GitHub fails. Browsers and GitHub's image proxy
 * hold it for an hour at most.
 */
export async function serveCard(request: Request, render: (theme: Theme, wide: boolean) => Promise<string>): Promise<Response> {
  const { search } = new URL(request.url);
  const variant = Object.hasOwn(variants, search) ? variants[search] : undefined;
  if (!variant) return error(400, `Supported: ${Object.keys(variants).filter(Boolean).join(", ")}`);

  try {
    return new Response(await render(variant.theme, variant.wide), {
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
