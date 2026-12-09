// One legal page (legal notice, terms, privacy), in French or English (?lang=en). Content: lib/legal.ts.
import type { Metadata } from "next";
import { legalPage, PATHS, TITLES, type Lang, type LegalKey } from "@/lib/legal";

type Props = { searchParams: Promise<{ lang?: string }> };

export const langOf = async (p: Props): Promise<Lang> => ((await p.searchParams).lang === "en" ? "en" : "fr");

export async function legalMetadata(key: LegalKey, p: Props): Promise<Metadata> {
  return { title: `${TITLES[key][await langOf(p)]} · Twist My Story` };
}

const CSS = `
.legal{max-width:680px;margin:0 auto;padding:clamp(20px,4vw,40px) clamp(18px,5vw,40px) 64px;font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;color:#141311}
.legal a{color:#5d5294}
.legal-top{display:flex;align-items:center;justify-content:space-between;gap:12px;font-family:Inter,system-ui,sans-serif;font-size:14px}
.legal-logo{font-family:'EB Garamond',Georgia,serif;font-size:24px;color:#2b241c !important;text-decoration:none}
.legal h1{font-family:'EB Garamond',Georgia,serif;font-weight:400;font-size:clamp(32px,6vw,42px);margin:36px 0 4px;letter-spacing:-.01em}
.legal-date{margin:0 0 28px;font-size:14px;color:#6d6860;font-style:italic}
.legal h2{font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:23px;color:#2b241c;margin:34px 0 10px}
.legal p,.legal li{font-size:17px;line-height:1.6}
.legal p{margin:0 0 12px}
.legal ul{margin:0 0 12px;padding-left:20px}
.legal li{margin-bottom:8px}
.legal .todo{background:#fbe9c9;color:#7a4b00;padding:0 6px;border-radius:4px;font-style:italic}
.legal-nav{margin-top:48px;padding-top:18px;border-top:1px solid rgba(28,30,42,.12);display:flex;flex-wrap:wrap;justify-content:center;gap:6px 20px;font-family:Inter,system-ui,sans-serif;font-size:12px}
.legal-nav a{color:#5c5750}
`;

export async function LegalPage({ k, p }: { k: LegalKey; p: Props }) {
  const lang = await langOf(p);
  const page = legalPage(k, lang);
  const q = lang === "en" ? "?lang=en" : "";
  const keys: LegalKey[] = ["mentions", "conditions", "confidentialite"];
  return (
    <main className="legal" lang={lang}>
      <style>{CSS}</style>
      <div className="legal-top">
        <a className="legal-logo" href="/">Twist My <i>Story</i></a>
        <a href={PATHS[k] + (lang === "en" ? "" : "?lang=en")}>{lang === "en" ? "Français" : "English"}</a>
      </div>
      <h1>{page.title}</h1>
      <p className="legal-date">{lang === "en" ? "Last updated: " : "Dernière mise à jour : "}{page.updated}</p>
      {page.sections.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {s.p.map((html, i) => (html.startsWith("<ul") ? <div key={i} dangerouslySetInnerHTML={{ __html: html }} /> : <p key={i} dangerouslySetInnerHTML={{ __html: html }} />))}
        </section>
      ))}
      <nav className="legal-nav">
        <a href="/">{lang === "en" ? "Back to Twist My Story" : "Retour à Twist My Story"}</a>
        {keys.filter((x) => x !== k).map((x) => <a key={x} href={PATHS[x] + q}>{TITLES[x][lang]}</a>)}
      </nav>
    </main>
  );
}
