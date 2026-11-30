// "Ne plus recevoir les rappels" link at the bottom of the e-mails.
import { db, sign } from "@/lib/server";

const page = (fr: string, en: string) =>
  new Response(
    `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Twist My Story</title></head>
<body style="margin:0;background:#fbf9f4;font-family:'EB Garamond',Georgia,serif;color:#141311">
<div style="max-width:520px;margin:80px auto;padding:0 24px;text-align:center">
<div style="font-size:28px;color:#2b241c;margin-bottom:32px">Twist My <i>Story</i></div>
<p style="font-size:20px;line-height:1.5">${fr}</p><p style="font-size:16px;line-height:1.5;color:#5c5750">${en}</p>
<p style="margin-top:32px"><a href="/" style="color:#5d5294">Twist My Story &rarr;</a></p></div></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, uid = q.get("u") || "", t = q.get("t") || "";
  if (!uid || t !== sign(uid)) return page("Ce lien ne fonctionne pas.", "This link doesn’t work.");
  await db().from("profiles").update({ no_reminders: true }).eq("id", uid);
  return page("C’est noté : vous ne recevrez plus de rappels. Vous serez toujours prévenu quand c’est à vous d’écrire.", "Done: you won’t get reminders anymore. You’ll still be told when it’s your turn to write.");
}
