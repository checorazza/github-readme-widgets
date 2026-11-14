import { invalidateByTag } from "@vercel/functions";
import { CACHE_TAG } from "../../src/respond.js";

/** Called once a day by Vercel. The next visit to each card fetches fresh data. */
export async function GET(request: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  await invalidateByTag(CACHE_TAG);
  return Response.json({ refreshed: true }, { headers: { "Cache-Control": "no-store" } });
}
