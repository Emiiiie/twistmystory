// "Delete my account" (My account): called by the app with the person's session. See deleteAccount in lib/server.ts.
import { db, deleteAccount } from "@/lib/server";

export async function POST(req: Request) {
  try {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return Response.json({ ok: false }, { status: 400 });
    const { data: u } = await db().auth.getUser(token);
    const uid = u && u.user && u.user.id;
    if (!uid) return Response.json({ ok: false }, { status: 401 });
    const r = await deleteAccount(uid);
    console.log("account deleted", `kept=${r.stories}`, `removed=${r.removed}`);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("account deletion failed", e instanceof Error ? e.message : e);
    return Response.json({ ok: false }, { status: 500 });
  }
}
