import type { Config } from "@netlify/functions";

// Supabase pauses a free project after a stretch of no activity, and a paused
// project has to be restored by hand. One tiny read a day keeps it awake.
// It only selects the already-public published_site row, so it writes nothing
// and needs no secret key.
export default async function keepalive() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.error("keepalive: Supabase environment is not configured");
    return new Response("not configured", { status: 503 });
  }

  const started = Date.now();
  try {
    const response = await fetch(`${url}/rest/v1/published_site?select=published_at&limit=1`, {
      headers: { apikey: key, authorization: `Bearer ${key}`, accept: "application/json" },
      signal: AbortSignal.timeout(15_000),
    });

    const body = await response.text();
    if (!response.ok) {
      console.error(`keepalive: database replied ${response.status} ${body.slice(0, 200)}`);
      return new Response(`upstream ${response.status}`, { status: 502 });
    }

    console.log(`keepalive: ok in ${Date.now() - started}ms`);
    return new Response("ok");
  } catch (error) {
    console.error("keepalive: request failed", error);
    return new Response("failed", { status: 502 });
  }
}

// 21:00 UTC is midnight in Baghdad (UTC+3), which has no daylight saving.
export const config: Config = { schedule: "0 21 * * *" };
