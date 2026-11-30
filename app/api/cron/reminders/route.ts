// Called every hour by Supabase (pg_cron): sends the turn reminders. Protected by CRON_SECRET.
import { sendReminders, siteUrl } from "@/lib/server";

async function run(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ ok: false }, { status: 401 });
  const out = await sendReminders(siteUrl(req));
  return Response.json({ ok: true, ...out });
}

export const GET = run;
export const POST = run;
