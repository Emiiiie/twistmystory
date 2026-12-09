// Called by the app after it saved a story: sends the e-mails this change calls for (see lib/server.ts).
import { db, notifyStory, siteUrl } from "@/lib/server";

export async function POST(req: Request) {
  try {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { id } = await req.json().catch(() => ({}));
    if (!token || typeof id !== "string") return Response.json({ ok: false }, { status: 400 });
    const { data: u } = await db().auth.getUser(token);
    const uid = u && u.user && u.user.id;
    if (!uid) return Response.json({ ok: false }, { status: 401 });
    const { data: row } = await db().from("stories").select("id,owner_id,coauthor_id,data").eq("id", id).maybeSingle();
    if (!row || (row.owner_id !== uid && row.coauthor_id !== uid)) return Response.json({ ok: false }, { status: 404 });
    const log = await notifyStory(row, uid, siteUrl(req));
    // What happened, without addresses: visible in Vercel → Logs, to check why an e-mail did or didn't go out.
    console.log("notify", id, `status=${row.data && row.data.status}`, log.join(" · ") || "nothing to send");
    return Response.json({ ok: true, log });
  } catch (e) {
    console.error("notify failed", e instanceof Error ? e.message : e);
    return Response.json({ ok: false }, { status: 500 });
  }
}
