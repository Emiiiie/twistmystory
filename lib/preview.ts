// The card messaging apps show under a shared link: invitation (/j/<id>) and reading page (/r/<id>).
// Only says what those pages already show to anyone who has the link: first names and the story's title.
import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { db, realTitle, siteUrl, type StoryRow } from "./server";

const TAGLINE = { fr: "Deux plumes, une histoire, sans retour en arrière.", en: "Two pens, one story, no take-backs." };

export async function linkPreview(kind: "invite" | "read", id: string): Promise<Metadata> {
  const base = siteUrl({ headers: await headers() });
  let title = "Twist My Story", description = TAGLINE.fr, locale = "fr_FR";
  try {
    const { data } = await db().from("stories").select("id,owner_id,coauthor_id,data").eq("id", id).maybeSingle();
    const row = data as StoryRow | null, d = row && row.data;
    if (row && d) {
      const { data: p } = row.owner_id ? await db().from("profiles").select("lang").eq("id", row.owner_id).maybeSingle() : { data: null };
      const fr = !(p && p.lang === "en"), t = fr ? TAGLINE.fr : TAGLINE.en;
      const owner = String((d.owner && d.owner.name) || "").trim(), other = d.partner || {};
      const joined = !other.pending && !other.invited && !other.declined;
      locale = fr ? "fr_FR" : "en_US"; description = t;
      if (kind === "invite" && owner && !joined) title = fr ? `${owner} vous invite à écrire une histoire à deux` : `${owner} invites you to write a story together`;
      if (kind === "read" && owner) {
        const names = joined && other.name ? `${owner} ${fr ? "et" : "and"} ${other.name}` : owner;
        const by = d.status === "ended"
          ? (fr ? `Une histoire écrite par ${names}` : `A story written by ${names}`)
          : (fr ? `Une histoire en cours d’écriture par ${names}` : `A story being written by ${names}`);
        const own = realTitle(row);
        title = own || by;
        if (own) description = by;
      }
    }
  } catch (e) {
    console.error("link preview", e instanceof Error ? e.message : e); // the plain card is shown instead
  }
  const image = { url: `${base}/icons/link-preview.png`, width: 1200, height: 630, alt: "Twist My Story" };
  return {
    openGraph: { type: "website", siteName: "Twist My Story", title, description, locale, url: `${base}/${kind === "invite" ? "j" : "r"}/${encodeURIComponent(id)}`, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
