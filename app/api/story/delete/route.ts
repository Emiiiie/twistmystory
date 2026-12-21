// "Delete this story": called by the app with the person's session. See deleteStory in lib/server.ts.
import { db, deleteStory } from "@/lib/server";

export async function POST(req: Request) {
  try {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const body = await req.json().catch(() => ({}));
    const id = typeof body.id === "string" ? body.id : "";
    if (!token || !id) return Response.json({ ok: false }, { status: 400 });
    const { data: u } = await db().auth.getUser(token);
    const uid = u && u.user && u.user.id;
    if (!uid) return Response.json({ ok: false }, { status: 401 });
    const ok = await deleteStory(uid, id);
    if (!ok) return Response.json({ ok: false }, { status: 403 });
    console.log("story deleted");
    return Response.json({ ok: true });
  } catch (e) {
    console.error("story deletion failed", e instanceof Error ? e.message : e);
    return Response.json({ ok: false }, { status: 500 });
  }
}
