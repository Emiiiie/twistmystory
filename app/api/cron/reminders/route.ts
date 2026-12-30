// Called every hour by Supabase (pg_cron): sends the turn reminders, handles accounts unused for 3 years and cleans the notebooks. Protected by CRON_SECRET.
import { sendReminders, sweepInactive, sweepNotebooks, siteUrl } from "@/lib/server";

async function run(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ ok: false }, { status: 401 });
  const base = siteUrl(req);
  const out = await sendReminders(base);
  // Accounts unused for 3 years: warning, then deletion. A failure here must not stop the reminders.
  const inactive = await sweepInactive(base).catch((e) => { console.error("inactive sweep failed", e instanceof Error ? e.message : e); return null; });
  const images = await sweepNotebooks().catch((e) => { console.error("notebook sweep failed", e instanceof Error ? e.message : e); return null; });
  return Response.json({ ok: true, ...out, inactive, images });
}

export const GET = run;
export const POST = run;
