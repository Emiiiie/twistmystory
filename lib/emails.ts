// The app's e-mails (FR / EN), built on the layout designed by Claude Design (design-handoff/emails).
// Each builder returns { subject, html }. Texts avoid "il / elle" because the app doesn't know genders.

export type Lang = "fr" | "en";

const FONT = "'EB Garamond',Georgia,'Times New Roman',serif";

const esc = (s: string) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Turns a passage (plain text with tabs / new lines, *italics*) into a short excerpt.
export function excerpt(text: string, max = 320): string {
  const plain = String(text || "").replace(/<[^>]+>/g, "").replace(/\*/g, "").replace(/\s+/g, " ").trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : max).replace(/[,;:.!?…\s]+$/, "") + "…";
}

// "samedi 11 octobre à 18 h" / "Saturday 11 October at 6 pm" (Paris time).
export function when(ms: number, lang: Lang): string {
  const d = new Date(ms);
  const tz = "Europe/Paris";
  if (lang === "fr") {
    const day = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: tz }).format(d);
    const h = Number(new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hourCycle: "h23", timeZone: tz }).format(d).replace(/\D/g, ""));
    const m = Number(new Intl.DateTimeFormat("fr-FR", { minute: "numeric", timeZone: tz }).format(d));
    return `${day} à ${h} h${m ? "\u00a0" + String(m).padStart(2, "0") : ""}`;
  }
  const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: tz }).format(d).replace(",", "");
  const t = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: tz }).format(d).toLowerCase().replace(":00", "").replace(/\s/, " ");
  return `${day} at ${t}`;
}

// "jeudi 14 janvier" / "Thursday 14 January" (Paris time).
const whenDay = (ms: number, lang: Lang) =>
  new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" }).format(new Date(ms)).replace(",", "").replace(/^(\S+) 1 (?=\S+$)/, lang === "fr" ? "$1 1er " : "$1 1 ");

type Layout = {
  lang: Lang;
  title: string; // <title> and subject
  preheader: string;
  kicker: string;
  heading: string;
  story?: { title: string; with?: string; quote?: string }; // story card: title, co-author, excerpt
  quote?: string; // excerpt with a purple bar (invitation)
  body: string; // HTML allowed (already escaped)
  cta?: { label: string; url: string };
  why?: string; // "You're getting this e-mail because…" (only the Supabase account e-mails have one)
  manage?: { url: string; stopUrl: string }; // notification links
};

// The story block ("your turn" e-mail): a thin purple bar on the left, the story title, who it is written with and an excerpt.
function storyCard(lang: Lang, c: NonNullable<Layout["story"]>): string {
  // Title and co-author stay small and grey on one line, so the eye goes to the excerpt.
  const withPart = c.with && c.title.toLowerCase() !== ((lang === "fr" ? "avec " : "with ") + c.with).toLowerCase()
    ? ` &middot; ${lang === "fr" ? "avec" : "with"} ${esc(c.with)}` : "";
  const quote = c.quote
    ? `<tr><td style="padding:10px 0 0;font-family:${FONT};font-size:18px;line-height:29px;mso-line-height-rule:exactly;font-style:italic;color:#141311;">${esc(c.quote)}</td></tr>` : "";
  return `<tr><td class="px" style="padding:28px 48px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="2" bgcolor="#5d5294" style="background:#5d5294;width:2px;font-size:0;line-height:0;">&nbsp;</td><td style="padding:2px 0 2px 20px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td style="font-family:${FONT};font-size:16px;line-height:22px;mso-line-height-rule:exactly;color:#6d6860;"><i>${esc(c.title)}</i>${withPart}</td></tr>
${quote}
</table></td></tr></table></td></tr>`;
}

function layout(o: Layout): string {
  const px = (pad: string, style: string, html: string) =>
    `<tr><td class="px" style="padding:${pad};font-family:${FONT};${style}">${html}</td></tr>`;
  const M = o.lang === "fr" ? { manage: "Gérer mes notifications", stop: "Ne plus recevoir les rappels" } : { manage: "Manage notifications", stop: "Stop reminders" };
  return `<!DOCTYPE html>
<html lang="${o.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${esc(o.title)}</title>
<style>@media (max-width:620px){.px{padding-left:24px !important;padding-right:24px !important}.h1{font-size:28px !important}}</style></head>
<body style="margin:0;padding:0;background:#f3efe6;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;color:#f3efe6;font-size:1px;line-height:1px;">${esc(o.preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3efe6" style="background:#f3efe6;"><tr><td align="center" style="padding:32px 12px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;">
${px("0 48px 20px", "font-size:24px;line-height:28px;mso-line-height-rule:exactly;color:#2b241c;", "Twist My <i>Story</i>")}
<tr><td bgcolor="#fffdf8" style="background:#fffdf8;border:1px solid #e3ddd0;border-radius:8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${px("44px 48px 0", "font-size:12px;line-height:16px;letter-spacing:3px;text-transform:uppercase;color:#5d5294;", esc(o.kicker))}
<tr><td class="px h1" style="padding:12px 48px 0;font-family:${FONT};font-size:32px;line-height:38px;mso-line-height-rule:exactly;color:#141311;">${esc(o.heading)}</td></tr>
${o.story ? storyCard(o.lang, o.story) : ""}${o.quote ? `<tr><td class="px" style="padding:28px 48px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="2" bgcolor="#5d5294" style="background:#5d5294;width:2px;font-size:0;line-height:0;">&nbsp;</td><td style="padding:2px 0 2px 20px;font-family:${FONT};font-size:18px;line-height:28px;mso-line-height-rule:exactly;color:#3a3632;">${esc(o.quote)}</td></tr></table></td></tr>` : ""}
${px("28px 48px 0", "font-size:18px;line-height:28px;mso-line-height-rule:exactly;color:#141311;", o.body)}
${o.cta ? `<tr><td class="px" style="padding:28px 48px 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#5d5294" style="background:#5d5294;border-radius:999px;mso-padding-alt:14px 30px;"><a href="${esc(o.cta.url)}" style="display:block;padding:14px 30px;font-family:${FONT};font-size:18px;line-height:22px;color:#fffdf8;text-decoration:none;border-radius:999px;">${esc(o.cta.label)} &rarr;</a></td></tr></table></td></tr>` : ""}
<tr><td style="padding:44px 0 0;font-size:0;line-height:0;">&nbsp;</td></tr>
</table></td></tr>
${px("24px 48px 0", "font-size:13px;line-height:20px;color:#6d6860;", [o.why ? esc(o.why) : "", o.manage ? `<a href="${esc(o.manage.url)}" style="color:#5d5294;text-decoration:underline;">${M.manage}</a> &middot; <a href="${esc(o.manage.stopUrl)}" style="color:#5d5294;text-decoration:underline;">${M.stop}</a>` : ""].filter(Boolean).join("<br>"))}
${px("8px 48px 0", "font-size:13px;line-height:20px;color:#8a857c;", "Twist My Story")}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
}

// The story, named inside a sentence: its title in italics, or "votre histoire avec Camille" when it has no title.
const storyRef = (lang: Lang, title: string, other?: string) =>
  title ? `<i>${esc(title)}</i>` : (lang === "fr" ? "votre histoire" : "your story") + (other ? (lang === "fr" ? " avec " : " with ") + esc(other) : "");

const b = (s: string) => `<b style="font-weight:600;">${esc(s)}</b>`;

export type Mail = { subject: string; html: string };

// 03 — welcome, right after sign-up
export function welcomeMail(o: { lang: Lang; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "Bienvenue sur Twist My Story !" : "Welcome to Twist My Story!";
  const text = fr
    ? "Votre compte a bien été créé et vous recevrez un e-mail à chaque fois que ce sera à vous d’écrire. Nous vous souhaitons une belle aventure !"
    : "Your account has been created, and you’ll get an e-mail every time it’s your turn to write. We wish you a wonderful adventure!";
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: text,
      kicker: fr ? "Bienvenue" : "Welcome",
      heading: subject,
      body: esc(text).replace(/ !/g, "&nbsp;!"),
      cta: { label: fr ? "Accéder à mon compte" : "Go to my account", url: o.url },
      manage: o.manage,
    }),
  };
}

// 04 — a past co-author is invited to a new story
export function inviteMail(o: { lang: Lang; from: string; story: string; quote?: string; url: string }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? `${o.from} vous invite à écrire une histoire à deux` : `${o.from} invites you to write a story together`;
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: o.quote
        ? (fr ? `${o.from} a commencé une histoire et vous passe la plume.` : `${o.from} started a story and is handing you the pen.`)
        : (fr ? `Ce sera à ${o.from} de commencer à écrire. Acceptez-vous l’invitation\u00a0?` : `${o.from} will write the beginning. Will you accept the invitation?`),
      kicker: "Invitation",
      heading: o.quote
        ? (fr ? `${o.from} vous invite à écrire une histoire à deux.` : `${o.from} invites you to write a story together.`)
        : (fr ? `${o.from} vous propose d’écrire une nouvelle histoire ensemble !` : `${o.from} would like to write a new story with you!`),
      quote: o.quote,
      body: o.quote
        ? esc(fr ? `${o.from} a écrit le début d’une histoire et vous confie la suite. Vous écrirez chacun à votre tour, un passage après l’autre. Qui sait où cela vous mènera ?` : `${o.from} wrote the beginning of a story and is handing you what comes next. You’ll take turns, one passage after the other. Who knows where it will take you?`)
        : esc(fr ? `Ce sera à ${o.from} de commencer à écrire. Acceptez-vous l’invitation\u00a0?` : `${o.from} will write the beginning. Will you accept the invitation?`),
      cta: { label: o.quote ? (fr ? "Lire le début et écrire la suite" : "Read the beginning and write on") : (fr ? `Répondre à ${o.from}` : `Reply to ${o.from}`), url: o.url },
    }),
  };
}

// 04b — the co-author accepted the invitation (sent to the person who invited). ownerTurn: the inviter writes the beginning.
// o.story is the story's own title, empty when it has none.
export function acceptedMail(o: { lang: Lang; from: string; story: string; ownerTurn: boolean; deadline: number; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? `${o.from} a accepté votre invitation !` : `${o.from} accepted your invitation!`;
  const ref = storyRef(o.lang, o.story);
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: o.ownerTurn
        ? (fr ? `C’est à vous d’écrire le début. Ne tardez pas, le décompte est lancé ! Vous avez jusqu’au ${when(o.deadline, "fr")}.` : `It’s your turn to write the beginning. Don’t wait, the clock is running! You have until ${when(o.deadline, "en")}.`)
        : (fr ? `C’est maintenant à ${o.from} d’écrire la suite. Vous recevrez un e-mail dès que ce sera à vous !` : `It’s now ${o.from}’s turn to write what comes next. You’ll get an e-mail as soon as it’s your turn!`),
      kicker: fr ? "Invitation acceptée" : "Invitation accepted",
      heading: subject,
      body: o.ownerTurn
        ? (fr ? `C’est à vous d’écrire le début de ${ref}. Ne tardez pas, le décompte est lancé&nbsp;! Vous avez jusqu’au ${b(when(o.deadline, "fr"))} pour valider votre texte.` : `It’s your turn to write the beginning of ${ref}. Don’t wait, the clock is running! You have until ${b(when(o.deadline, "en"))} to commit your text.`)
        : (fr ? `C’est maintenant à ${esc(o.from)} d’écrire la suite de ${ref}. Vous recevrez un e-mail dès que ce sera à vous&nbsp;!` : `It’s now ${esc(o.from)}’s turn to write what comes next in ${ref}. You’ll get an e-mail as soon as it’s your turn!`),
      cta: { label: o.ownerTurn ? (fr ? "Écrire le début" : "Write the beginning") : (fr ? "Voir l’histoire" : "See the story"), url: o.url },
      manage: o.manage,
    }),
  };
}

// 05 — the co-author committed their turn
export function turnMail(o: { lang: Lang; from: string; story: string; quote: string; deadline: number; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? `${o.from} a écrit la suite. À vous de jouer !` : `${o.from} wrote what comes next. Your turn!`;
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? `À vous de jouer ! Vous avez jusqu’au ${when(o.deadline, "fr")}.` : `Your turn! You have until ${when(o.deadline, "en")}.`,
      kicker: fr ? "À vous" : "Your turn",
      heading: fr ? "La suite est là !" : "The next part is here!",
      story: { title: o.story, with: o.from, quote: excerpt(o.quote, 220) },
      body: fr
        ? `À vous de jouer&nbsp;! Vous avez jusqu’au ${b(when(o.deadline, "fr"))}.`
        : `Your turn! You have until ${b(when(o.deadline, "en"))}.`,
      cta: { label: fr ? "Écrire la suite" : "Write what comes next", url: o.url },
      manage: o.manage,
    }),
  };
}

// 06 — reminder before the end of the turn: 2 days before, or 1 day before for 3-day turns (o.days).
// o.story is the story's own title, empty when it has none.
export function reminderMail(o: { lang: Lang; from: string; story: string; deadline: number; days: 1 | 2; end: boolean; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr", one = o.days === 1;
  const left = fr ? (one ? "Plus qu’un jour" : "Plus que 2 jours") : (one ? "Only 1 day left" : "Only 2 days left");
  const subject = o.end ? (fr ? `${left} pour répondre à ${o.from}` : `${left} to answer ${o.from}`) : fr ? `${left} pour écrire la suite` : `${left} to write what comes next`;
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: o.end ? subject : fr ? `${left} pour valider votre suite, votre tour se termine ${when(o.deadline, "fr")}\u00a0!` : `${left} to commit your part: your turn ends ${when(o.deadline, "en")}!`,
      kicker: fr ? left : (one ? "1 day left" : "2 days left"),
      heading: fr ? "Délai bientôt écoulé !" : "Time is almost up!",
      body: fr
        ? `Votre tour dans ${storyRef("fr", o.story, o.from)} se termine ${b(when(o.deadline, "fr"))}. Passé ce délai, ${esc(o.from)} pourra décider de reprendre la plume, et ce sera alors à son tour d’écrire la suite.`
        : `Your turn in ${storyRef("en", o.story, o.from)} ends ${b(when(o.deadline, "en"))}. After that, ${esc(o.from)} can decide to take the pen back, and it will then be their turn to write what comes next.`,
      cta: { label: fr ? "Reprendre l’histoire" : "Back to the story", url: o.url },
      manage: o.manage,
    }),
  };
}

// " de <i>Title</i>" / " in <i>Title</i>", or "" when the story has no title (the sentence then stays short).
// French contraction: "la suite de Le Phare" → "la suite du Phare".
const ofTitleWith = (lang: Lang, title: string, en: string, mark: (s: string) => string) => {
  if (!title) return "";
  if (lang !== "fr") return ` ${en} ${mark(title)}`;
  const m = /^(Le|Les) (?=\S)/.exec(title);
  return m ? ` ${m[1] === "Le" ? "du" : "des"} ${mark(title.slice(m[0].length))}` : ` de ${mark(title)}`;
};
const ofTitle = (lang: Lang, title: string, en = "in") => ofTitleWith(lang, title, en, (s) => `<i>${esc(s)}</i>`);
const ofTitlePlain = (lang: Lang, title: string, en = "in") => ofTitleWith(lang, title, en, (s) => s);
// French punctuation: no line break before "!", "?" and ":".
const nb = (html: string) => html.replace(/ ([!?:])/g, "&nbsp;$1");
// "de Mimi" / "d’Emie" (French elision before a vowel).
const deName = (n: string) => (/^[aeiouyàâäéèêëîïôöùûü]/i.test(n) ? "d’" : "de ") + n;

// 07a — the deadline passed (sent to the late author). o.from: the other author. o.story: own title, empty when none.
// o.end (here and below): the passage on hold proposes the end, so an answer is awaited rather than a text.
export function lateMail(o: { lang: Lang; from: string; story: string; end: boolean; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "Votre délai est écoulé" : "Your time is up";
  const text = (h: (s: string) => string, t: string) => o.end
    ? (fr
      ? `${h(o.from)} propose de terminer l’histoire. Vous pouvez encore répondre, mais faites vite : ${h(o.from)} peut maintenant décider de reprendre la plume !`
      : `${h(o.from)} proposes to end the story. You can still answer, but be quick: ${h(o.from)} can now decide to take the pen back!`)
    : fr
    ? `Vous pouvez encore écrire et valider votre suite${t}, mais faites vite : ${h(o.from)} peut maintenant décider de reprendre la plume !`
    : `You can still write and commit your part${t}, but be quick: ${h(o.from)} can now decide to take the pen back!`;
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: text((x) => x, ofTitlePlain(o.lang, o.story, "of")),
      kicker: fr ? "Délai écoulé" : "Time’s up",
      heading: fr ? "Votre délai s’est écoulé !" : "Your time is up!",
      body: nb(text(esc, ofTitle(o.lang, o.story, "of"))),
      cta: { label: o.end ? (fr ? "Répondre" : "Answer") : fr ? "Écrire la suite" : "Write what comes next", url: o.url },
      manage: o.manage,
    }),
  };
}

// 07b — the deadline passed (sent to the other author, who may take the pen back). o.from: the late author.
// o.draft: they have started writing, so they would get 48 more hours.
export function chooseMail(o: { lang: Lang; from: string; story: string; draft: boolean; end: boolean; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "Vous pouvez reprendre la plume" : "You can take the pen back";
  const text = (h: (s: string) => string, t: string) => o.end
    ? (fr
      ? `${h(o.from)} n’a pas encore répondu à votre proposition de terminer l’histoire. Vous pouvez attendre, ou reprendre la plume pour écrire la suite.`
      : `${h(o.from)} hasn’t answered your proposal to end the story. You can keep waiting, or take the pen back and write on.`)
    : o.draft
    ? (fr
      ? `${h(o.from)} n’a pas validé sa suite${t} à temps, mais a commencé un texte. Vous pouvez attendre, ou reprendre la plume : ${h(o.from)} aura alors encore 48 h pour valider, sinon ce sera à vous.`
      : `${h(o.from)} didn’t commit their part${t} in time, but has started writing. You can wait, or take the pen back: ${h(o.from)} will then have 48 more hours to commit, otherwise it’s your turn.`)
    : (fr
      ? `${h(o.from)} n’a pas écrit la suite${t} à temps. Vous pouvez reprendre la plume dès maintenant si vous le souhaitez.`
      : `${h(o.from)} didn’t write their part${t} in time. You can take the pen back right now if you like.`);
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: text((x) => x, ofTitlePlain(o.lang, o.story, "of")),
      kicker: fr ? "Délai écoulé" : "Time’s up",
      heading: fr ? `Le délai ${deName(o.from)} s’est écoulé !` : `${o.from}’s time is up!`,
      body: nb(text(esc, ofTitle(o.lang, o.story, "of"))),
      cta: { label: fr ? "Voir l’histoire" : "See the story", url: o.url },
      manage: o.manage,
    }),
  };
}

// 07c — the other author asked for the pen: the late author has until o.until to commit their draft.
// Sent when it starts, then 6 hours before the end (o.last).
export function claimMail(o: { lang: Lang; from: string; story: string; until: number; last: boolean; end: boolean; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const what = o.end ? (fr ? "répondre" : "answer") : fr ? "valider votre texte" : "commit your text";
  const subject = o.last ? (fr ? `Dernières heures pour ${what}` : `Last hours to ${what}`) : (fr ? `Plus que 48 h pour ${what}` : `Only 48 hours left to ${what}`);
  const text = (h: (s: string) => string, t: string, w: string) => o.end
    ? (fr ? `${h(o.from)} propose de terminer l’histoire. ${o.last ? `Sans réponse, la plume passera à ${h(o.from)} après ${w}.` : `Vous avez jusqu’au ${w} pour répondre. Sinon, la plume passera à ${h(o.from)} !`}` : `${h(o.from)} proposes to end the story. You have until ${w} to answer. Otherwise, the pen goes to ${h(o.from)}!`)
    : o.last
    ? (fr ? `Votre brouillon n’est pas encore validé. Après ${w}, la plume passera à ${h(o.from)}.` : `Your draft isn’t committed yet. After ${w}, the pen goes to ${h(o.from)}.`)
    : (fr ? `Vous avez jusqu’au ${w} pour valider votre suite${t}. Sinon, la plume passera à ${h(o.from)} !` : `You have until ${w} to commit your part${t}. Otherwise, the pen goes to ${h(o.from)}!`);
  // "le mardi 5 janvier à 18 h" after "Après"
  const at = (o.last && fr ? "le " : "") + when(o.until, o.lang);
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: text((x) => x, ofTitlePlain(o.lang, o.story, "of"), at),
      kicker: fr ? (o.last ? "Dernières heures" : "Plus que 48 h") : (o.last ? "Last hours" : "48 hours left"),
      heading: subject,
      body: nb(text(esc, ofTitle(o.lang, o.story, "of"), b(at))),
      cta: { label: o.end ? (fr ? "Répondre" : "Answer") : o.last ? (fr ? "Valider mon texte" : "Commit my text") : (fr ? "Finir mon texte" : "Finish my text"), url: o.url },
      manage: o.manage,
    }),
  };
}

// 07e — the 48 hours are over: the pen is theirs. o.from: the late author. o.open: they can still commit until this one starts writing.
export function wonMail(o: { lang: Lang; from: string; story: string; open: boolean; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "La plume est à vous !" : "The pen is yours!";
  const text = (h: (s: string) => string, t: string, t2: string) => fr
    ? `${h(o.from)} n’a pas validé son texte à temps. À vous d’écrire la suite${t} !${o.open ? ` ${h(o.from)} peut encore valider tant que vous n’avez pas commencé à écrire.` : ""}`
    : `${h(o.from)} didn’t commit their text in time. It’s your turn to write what comes next${t2}!${o.open ? ` ${h(o.from)} can still commit until you start writing.` : ""}`;
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: text((x) => x, ofTitlePlain(o.lang, o.story), ofTitlePlain(o.lang, o.story)),
      kicker: fr ? "À vous" : "Your turn",
      heading: subject,
      body: nb(text(esc, ofTitle(o.lang, o.story), ofTitle(o.lang, o.story))),
      cta: { label: fr ? "Écrire la suite" : "Write what comes next", url: o.url },
      manage: o.manage,
    }),
  };
}

// 07f — nobody moved since the deadline: a week later, then a last one a month later (o.last). To both authors.
// o.late: this person holds the pen; otherwise they may take it back.
export function nudgeMail(o: { lang: Lang; from: string; story: string; late: boolean; last: boolean; end: boolean; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = o.last ? (fr ? "Et si vous repreniez votre histoire ?" : "How about picking your story back up?") : (fr ? "Rappel pour votre histoire" : "A reminder about your story");
  const Ref = (h: (s: string) => string) => o.story ? (h === esc ? `<i>${esc(o.story)}</i>` : o.story) : (fr ? "Votre histoire" : "Your story");
  const text = (h: (s: string) => string) => o.last
    ? (fr ? `${Ref(h)} n’a pas eu de suite depuis un moment, mais il suffit que l’un de vous deux écrive la suite pour que l’histoire reparte !` : `Nothing has been added to ${o.story ? Ref(h) : "your story"} for a while, but it only takes one of you writing what comes next to get it going again!`)
    : o.late && o.end
      ? (fr ? `Votre histoire n’a pas eu de suite depuis un petit moment, vous pouvez encore répondre à ${h(o.from)}, qui propose de la terminer !` : `Nothing has been added to your story for a little while. You can still answer ${h(o.from)}, who proposes to end it!`)
    : o.late
      ? (fr ? "Votre histoire n’a pas eu de suite depuis un petit moment, sachez que vous pouvez encore écrire et valider la suite de votre histoire !" : "Nothing has been added to your story for a little while. You can still write and commit what comes next!")
      : (fr ? `Votre histoire n’a pas eu de suite depuis un petit moment, vous pouvez continuer d’attendre ${h(o.from)} ou décider de reprendre la plume !` : `Nothing has been added to your story for a little while. You can keep waiting for ${h(o.from)}, or decide to take the pen back!`);
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: text((x) => x),
      kicker: o.story || (fr ? `Avec ${o.from}` : `With ${o.from}`),
      heading: subject,
      body: nb(text(esc)),
      cta: { label: fr ? "Reprendre l’histoire" : "Back to the story", url: o.url },
      manage: o.manage,
    }),
  };
}

// 07d — the other author took the pen (sent to the late author). o.from: the one who took it.
export function claimedMail(o: { lang: Lang; from: string; story: string; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? `${o.from} a repris la plume` : `${o.from} took the pen back`;
  const text = (h: (s: string) => string, t: string) => fr
    ? `${h(o.from)} a choisi d’écrire la suite${t}. Vous recevrez un e-mail dès que ce sera de nouveau à vous !`
    : `${h(o.from)} chose to write what comes next${t}. You’ll get an e-mail as soon as it’s your turn again!`;
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: text((x) => x, ofTitlePlain(o.lang, o.story)),
      kicker: fr ? "Plume reprise" : "Pen taken",
      heading: fr ? `${o.from} a repris la plume !` : `${o.from} took the pen back!`,
      body: text(esc, ofTitle(o.lang, o.story)).replace(/ !$/, "&nbsp;!"),
      cta: { label: fr ? "Voir l’histoire" : "See the story", url: o.url },
      manage: o.manage,
    }),
  };
}

// 08 — the story is finished (o.story is the story's own title, empty when it has none)
export function endedMail(o: { lang: Lang; other: string; story: string; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "Histoire terminée !" : "Story complete!";
  const text = fr
    ? "Félicitations ! Vous pouvez dès maintenant la retrouver dans votre bibliothèque et la partager à des amis si vous le souhaitez !"
    : "Congratulations! You can now find it in your library and share it with friends if you like!";
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: text,
      kicker: fr ? "Fin" : "The end",
      heading: fr ? "Histoire terminée !" : "Story complete!",
      body: fr
        ? `Félicitations&nbsp;! Vous pouvez dès maintenant retrouver ${storyRef("fr", o.story, o.other)} dans votre bibliothèque et la partager à des amis si vous le souhaitez&nbsp;!`
        : `Congratulations! You can now find ${storyRef("en", o.story, o.other)} in your library and share it with friends if you like!`,
      cta: { label: fr ? "Lire l’histoire complète" : "Read the whole story", url: o.url },
      manage: o.manage,
    }),
  };
}

// 08b — the story ended with a title proposal (or a counter-proposal): the other author accepts it or proposes another one.
// o.current: the story's own title, empty when it has none. "Story complete!" is sent once the title is settled.
export function titleMail(o: { lang: Lang; from: string; title: string; counter: boolean; current: string; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = o.counter
    ? (fr ? `${o.from} propose un autre titre` : `${o.from} proposes another title`)
    : (fr ? `${o.from} accepte la fin et propose un titre` : `${o.from} accepted the ending and proposes a title`);
  const instead = o.current && !o.counter ? (fr ? ` au lieu de <i>${esc(o.current)}</i>` : ` instead of <i>${esc(o.current)}</i>`) : "";
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? `Il ne reste qu’à choisir le titre : acceptez « ${o.title} » ou proposez-en un autre.` : `Only the title is left to settle: accept “${o.title}” or propose another one.`,
      kicker: fr ? "Un titre à choisir" : "A title to settle",
      heading: subject,
      quote: fr ? `« ${o.title} »` : `“${o.title}”`,
      body: (o.counter
        ? (fr ? `${esc(o.from)} propose ce titre pour votre histoire.` : `${esc(o.from)} proposes this title for your story.`)
        : (fr ? `${esc(o.from)} propose d’appeler votre histoire ainsi${instead}.` : `${esc(o.from)} proposes to call your story this${instead}.`))
        + (fr
          ? ` L’histoire est terminée dans tous les cas&nbsp;: il ne reste qu’à trancher le titre. Acceptez-le, ou proposez-en un autre. Une fois choisi, il se fige.`
          : ` The story is finished either way: only the title is left to settle. Accept it, or propose another one. Once chosen, it’s sealed.`),
      cta: { label: fr ? "Choisir le titre" : "Settle the title", url: o.url },
      manage: o.manage,
    }),
  };
}

// Account unused for 3 years: it will be deleted on o.date unless the person signs in.
export function inactiveMail(o: { lang: Lang; date: number; url: string }): Mail {
  const fr = o.lang === "fr";
  const day = new Intl.DateTimeFormat(fr ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }).format(new Date(o.date));
  const subject = fr ? "Votre compte Twist My Story va être supprimé" : "Your Twist My Story account will be deleted";
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? `Connectez-vous avant le ${day} pour le garder.` : `Sign in before ${day} to keep it.`,
      kicker: fr ? "Votre compte" : "Your account",
      heading: fr ? "Compte bientôt supprimé" : "Account soon deleted",
      body: fr
        ? `Vous ne vous êtes pas connecté à Twist My Story depuis 3 ans. Pour protéger vos données, votre compte sera supprimé le ${b(day)}.<br><br>Pour le garder, il suffit de vous connecter une fois d’ici là. Sinon, vos passages validés resteront dans les histoires de vos coauteurs, signés « Ancien auteur ».`
        : `You haven’t signed in to Twist My Story for 3 years. To protect your data, your account will be deleted on ${b(day)}.<br><br>To keep it, just sign in once before then. Otherwise, the passages you committed will stay in your co-authors’ stories, signed “Former author”.`,
      cta: { label: fr ? "Garder mon compte" : "Keep my account", url: o.url },
    }),
  };
}

// 11 — the author who holds the pen paused the story (sent to the other one). o.story: own title, empty when it has none.
export function pausedMail(o: { lang: Lang; from: string; story: string; until: number; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? `${o.from} a mis votre histoire en pause` : `${o.from} paused your story`;
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? `L’histoire reprendra au plus tard le ${whenDay(o.until, "fr")}.` : `The story will resume by ${whenDay(o.until, "en")} at the latest.`,
      kicker: fr ? "En pause" : "Paused",
      heading: subject,
      body: fr
        ? `${esc(o.from)} a mis ${storyRef("fr", o.story)} en pause jusqu’au ${b(whenDay(o.until, "fr"))}. Vous n’avez rien à faire&nbsp;: vous recevrez un e-mail dès que ce sera à vous&nbsp;!`
        : `${esc(o.from)} paused ${storyRef("en", o.story)} until ${b(whenDay(o.until, "en"))}. There’s nothing you need to do: you’ll get an e-mail as soon as it’s your turn!`,
      cta: { label: fr ? "Voir l’histoire" : "See the story", url: o.url },
      manage: o.manage,
    }),
  };
}

// 12 — the pause is over (sent to the author who paused the story and still holds the pen).
export function resumedMail(o: { lang: Lang; story: string; deadline: number; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "La pause est terminée. À vous de jouer !" : "The pause is over. Your turn!";
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? `Vous avez jusqu’au ${when(o.deadline, "fr")} pour écrire la suite.` : `You have until ${when(o.deadline, "en")} to write what comes next.`,
      kicker: fr ? "À vous" : "Your turn",
      heading: fr ? "La pause est terminée !" : "The pause is over!",
      body: fr
        ? `Le décompte a repris&nbsp;: vous avez jusqu’au ${b(when(o.deadline, "fr"))} pour écrire la suite${ofTitle("fr", o.story)}.`
        : `The clock is running again: you have until ${b(when(o.deadline, "en"))} to write what comes next${ofTitle("en", o.story)}.`,
      cta: { label: fr ? "Écrire la suite" : "Write what comes next", url: o.url },
      manage: o.manage,
    }),
  };
}

// Supabase account e-mails (pasted in Supabase → Authentication → Emails). {{ .ConfirmationURL }} is filled by Supabase.
export function authTemplate(kind: "reset" | "confirm" | "email_change" | "magic", lang: Lang): Mail {
  const fr = lang === "fr";
  const url = "{{ .ConfirmationURL }}";
  const T = {
    reset: fr
      ? { s: "Choisissez un nouveau mot de passe", p: "Le lien pour choisir un nouveau mot de passe, valable 1 heure.", k: "Mot de passe", h: "Un nouveau mot de passe ?", b: "Cliquez sur le bouton pour choisir un nouveau mot de passe. Ce lien est valable 1 heure. Vos histoires ne bougent pas.", c: "Choisir un mot de passe", w: "Vous recevez cet e-mail parce qu’une réinitialisation du mot de passe a été demandée pour cette adresse. Si ce n’est pas vous, ignorez-le simplement." }
      : { s: "Choose a new password", p: "Your link to choose a new password, valid for 1 hour.", k: "Password", h: "A new password?", b: "Click the button to choose a new password. This link is valid for 1 hour. Your stories stay exactly as they are.", c: "Choose a password", w: "You’re getting this e-mail because a password reset was requested for this address. If it wasn’t you, just ignore it." },
    confirm: fr
      ? { s: "Confirmez votre adresse e-mail", p: "Un clic pour confirmer votre adresse et garder votre histoire.", k: "Bienvenue", h: "Bienvenue sur Twist My Story !", b: "Confirmez votre adresse e-mail pour conserver votre histoire et recevoir un e-mail à chaque fois que ce sera à vous d’écrire. Ce lien est valable 24 heures.", c: "Confirmer mon adresse", w: "Vous recevez cet e-mail parce que vous venez de créer un compte sur Twist My Story. Si ce n’est pas vous, ignorez-le simplement." }
      : { s: "Confirm your e-mail address", p: "One click to confirm your address and keep your story.", k: "Welcome", h: "Welcome to Twist My Story!", b: "Confirm your e-mail address to keep your story and get an e-mail every time it’s your turn to write. This link is valid for 24 hours.", c: "Confirm my address", w: "You’re getting this e-mail because you just created a Twist My Story account. If it wasn’t you, just ignore it." },
    email_change: fr
      ? { s: "Confirmez votre nouvelle adresse e-mail", p: "Un clic pour confirmer votre nouvelle adresse.", k: "Votre compte", h: "Votre nouvelle adresse ?", b: "Cliquez sur le bouton pour confirmer votre nouvelle adresse e-mail. Le changement s’applique dès que vous cliquez.", c: "Confirmer ma nouvelle adresse", w: "Vous recevez cet e-mail parce qu’un changement d’adresse a été demandé sur Twist My Story. Si ce n’est pas vous, ignorez-le simplement." }
      : { s: "Confirm your new e-mail address", p: "One click to confirm your new address.", k: "Your account", h: "Your new address?", b: "Click the button to confirm your new e-mail address. The change applies as soon as you click.", c: "Confirm my new address", w: "You’re getting this e-mail because an address change was requested on Twist My Story. If it wasn’t you, just ignore it." },
    magic: fr
      ? { s: "Votre lien de connexion", p: "Votre lien pour vous connecter à Twist My Story, valable 15 minutes.", k: "Connexion", h: "Votre lien de connexion", b: "Cliquez sur le bouton pour vous connecter, sans mot de passe. Ce lien est valable 15 minutes et ne fonctionne qu’une fois.", c: "Me connecter", w: "Vous recevez cet e-mail parce que quelqu’un a demandé à se connecter avec cette adresse. Si ce n’est pas vous, ignorez-le simplement." }
      : { s: "Your sign-in link", p: "Your link to sign in to Twist My Story, valid for 15 minutes.", k: "Sign in", h: "Your sign-in link", b: "Click the button to sign in, no password needed. This link is valid for 15 minutes and works only once.", c: "Sign me in", w: "You’re getting this e-mail because someone asked to sign in with this address. If it wasn’t you, just ignore it." },
  }[kind];
  const html = layout({ lang, title: T.s, preheader: T.p, kicker: T.k, heading: T.h, body: esc(T.b), cta: { label: T.c, url: "__URL__" }, why: T.w });
  return { subject: T.s, html: html.replace("__URL__", url) };
}
