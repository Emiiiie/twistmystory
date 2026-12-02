// Called by the app right after a new account is created: sends the welcome e-mail (once).
import { db, sendWelcome, siteUrl } from "@/lib/server";

export async function POST(req: Request) {
  try {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return Response.json({ ok: false }, { status: 400 });
    const { data: u } = await db().auth.getUser(token);
    const user = u && u.user;
    if (!user) return Response.json({ ok: false }, { status: 401 });
    // Only for accounts created in the last hour: older accounts never get it.
    if (Date.now() - new Date(user.created_at).getTime() > 60 * 60 * 1000) return Response.json({ ok: true, log: ["welcome: account too old"] });
    const log = await sendWelcome(user.id, siteUrl(req));
    return Response.json({ ok: true, log });
  } catch (e) {
    console.error("welcome failed", e instanceof Error ? e.message : e);
    return Response.json({ ok: false }, { status: 500 });
  }
}
