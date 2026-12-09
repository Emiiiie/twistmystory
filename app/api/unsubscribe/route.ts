// "Ne plus recevoir les rappels" / "Stop reminders" link at the bottom of the e-mails.
// GET only shows a confirmation button: e-mail security scanners open links on their own,
// so a plain visit must never change anything. The button sends a POST, which turns the reminders off.
// The same POST also accepts one-click unsubscribe requests from mail apps.
import { db, sign } from "@/lib/server";

type Lang = "fr" | "en";

const TXT = {
  fr: {
    ask: "Vous ne recevrez plus les rappels avant la fin du délai.",
    keep: "Vous serez toujours prévenu quand c’est à vous d’écrire, quand votre coauteur vous attend et quand une histoire se termine.",
    confirm: "Ne plus recevoir les rappels",
    done: "C’est noté : vous ne recevrez plus de rappels.",
    manage: "Changer d’avis ou gérer mes notifications",
    bad: "Ce lien ne fonctionne pas.",
    err: "Un problème est survenu. Réessayez dans un instant.",
    home: "Aller sur Twist My Story",
  },
  en: {
    ask: "You won’t get reminders before the deadline anymore.",
    keep: "You’ll still be told when it’s your turn to write, when your co-author is waiting for you and when a story ends.",
    confirm: "Stop reminders",
    done: "Done: you won’t get reminders anymore.",
    manage: "Changed your mind? Manage notifications",
    bad: "This link doesn’t work.",
    err: "Something went wrong. Please try again in a moment.",
    home: "Go to Twist My Story",
  },
};

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

const page = (lang: Lang, body: string, status = 200) =>
  new Response(
    `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Twist My Story</title></head>
<body style="margin:0;background:#fbf9f4;font-family:'EB Garamond',Georgia,serif;color:#141311">
<div style="max-width:520px;margin:80px auto;padding:0 24px;text-align:center">
<div style="font-size:28px;color:#2b241c;margin-bottom:32px">Twist My <i>Story</i></div>
${body}</div></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

const link = (href: string, text: string) => `<p style="margin-top:32px"><a href="${href}" style="color:#5d5294">${esc(text)} &rarr;</a></p>`;

// Checks the signed link and finds the person's language.
async function check(req: Request): Promise<{ uid: string; lang: Lang } | null> {
  const q = new URL(req.url).searchParams, uid = q.get("u") || "", t = q.get("t") || "";
  if (!uid || t !== sign(uid)) return null;
  const { data } = await db().from("profiles").select("lang").eq("id", uid).maybeSingle();
  return { uid, lang: data && data.lang === "en" ? "en" : "fr" };
}

export async function GET(req: Request) {
  const who = await check(req).catch(() => null);
  if (!who) return page("fr", `<p style="font-size:20px">${TXT.fr.bad}</p><p style="color:#5c5750">${TXT.en.bad}</p>${link("/", TXT.fr.home)}`, 400);
  const L = TXT[who.lang], q = new URL(req.url).search;
  return page(who.lang, `<p style="font-size:20px;line-height:1.5">${esc(L.ask)}</p>
<p style="font-size:16px;line-height:1.5;color:#5c5750">${esc(L.keep)}</p>
<form method="post" action="/api/unsubscribe${esc(q)}" style="margin-top:28px">
<button type="submit" style="font:inherit;font-size:18px;min-height:48px;padding:10px 28px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;cursor:pointer">${esc(L.confirm)}</button>
</form>
${link("/?account=notifications", L.manage)}`);
}

export async function POST(req: Request) {
  const who = await check(req).catch(() => null);
  if (!who) return page("fr", `<p style="font-size:20px">${TXT.fr.bad}</p><p style="color:#5c5750">${TXT.en.bad}</p>`, 400);
  const L = TXT[who.lang];
  const { error } = await db().from("profiles").update({ no_reminders: true }).eq("id", who.uid);
  if (error) {
    console.error("unsubscribe failed", error.message);
    return page(who.lang, `<p style="font-size:20px">${esc(L.err)}</p>`, 500);
  }
  return page(who.lang, `<p style="font-size:20px;line-height:1.5">${esc(L.done)}</p>
<p style="font-size:16px;line-height:1.5;color:#5c5750">${esc(L.keep)}</p>
${link("/?account=notifications", L.manage)}`);
}
