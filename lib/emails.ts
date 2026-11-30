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
  return cut.slice(0, cut.lastIndexOf(" ") > 200 ? cut.lastIndexOf(" ") : max).replace(/[,;:.!?…\s]+$/, "") + "…";
}

// "samedi 11 octobre à 18 h" / "Saturday 11 October at 6 pm" (Paris time).
export function when(ms: number, lang: Lang): string {
  const d = new Date(ms);
  const tz = "Europe/Paris";
  if (lang === "fr") {
    const day = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: tz }).format(d);
    const h = Number(new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hourCycle: "h23", timeZone: tz }).format(d).replace(/\D/g, ""));
    const m = Number(new Intl.DateTimeFormat("fr-FR", { minute: "numeric", timeZone: tz }).format(d));
    return `${day} à ${h} h${m ? String(m).padStart(2, "0") : ""}`;
  }
  const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: tz }).format(d).replace(",", "");
  const t = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: tz }).format(d).toLowerCase().replace(":00", "").replace(/\s/, " ");
  return `${day} at ${t}`;
}

type Layout = {
  lang: Lang;
  title: string; // <title> and subject
  preheader: string;
  kicker: string;
  heading: string;
  story?: string; // story title, in italics
  quote?: string; // excerpt with a purple bar
  body: string; // HTML allowed (already escaped)
  cta?: { label: string; url: string };
  why: string; // "You're getting this e-mail because…"
  manage?: { url: string; stopUrl: string }; // notification links
};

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
${o.story ? px("8px 48px 0", "font-size:18px;line-height:26px;font-style:italic;color:#5c5750;", esc(o.story)) : ""}${o.quote ? `<tr><td class="px" style="padding:28px 48px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="2" bgcolor="#5d5294" style="background:#5d5294;width:2px;font-size:0;line-height:0;">&nbsp;</td><td style="padding:2px 0 2px 20px;font-family:${FONT};font-size:18px;line-height:28px;mso-line-height-rule:exactly;color:#3a3632;">${esc(o.quote)}</td></tr></table></td></tr>` : ""}
${px("28px 48px 0", "font-size:18px;line-height:28px;mso-line-height-rule:exactly;color:#141311;", o.body)}
${o.cta ? `<tr><td class="px" style="padding:28px 48px 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#5d5294" style="background:#5d5294;border-radius:999px;mso-padding-alt:14px 30px;"><a href="${esc(o.cta.url)}" style="display:block;padding:14px 30px;font-family:${FONT};font-size:18px;line-height:22px;color:#fffdf8;text-decoration:none;border-radius:999px;">${esc(o.cta.label)} &rarr;</a></td></tr></table></td></tr>` : ""}
<tr><td style="padding:44px 0 0;font-size:0;line-height:0;">&nbsp;</td></tr>
</table></td></tr>
${px("24px 48px 0", "font-size:13px;line-height:20px;color:#6d6860;", esc(o.why) + (o.manage ? `<br><a href="${esc(o.manage.url)}" style="color:#5d5294;text-decoration:underline;">${M.manage}</a> &middot; <a href="${esc(o.manage.stopUrl)}" style="color:#5d5294;text-decoration:underline;">${M.stop}</a>` : ""))}
${px("8px 48px 0", "font-size:13px;line-height:20px;color:#8a857c;", "Twist My Story")}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
}

const b = (s: string) => `<b style="font-weight:600;">${esc(s)}</b>`;

export type Mail = { subject: string; html: string };

// 04 — a past co-author is invited to a new story
export function inviteMail(o: { lang: Lang; from: string; story: string; quote?: string; url: string }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? `${o.from} vous invite à écrire une histoire à deux` : `${o.from} invites you to write a story together`;
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? `${o.from} a commencé une histoire et vous passe la plume.` : `${o.from} started a story and is handing you the pen.`,
      kicker: "Invitation",
      heading: fr ? `${o.from} vous invite à écrire une histoire à deux.` : `${o.from} invites you to write a story together.`,
      story: o.story, quote: o.quote,
      body: o.quote
        ? esc(fr ? `${o.from} a écrit le début d’une histoire et vous confie la suite. Vous écrirez chacun à votre tour, un passage après l’autre. Qui sait où cela vous mènera ?` : `${o.from} wrote the beginning of a story and is handing you what comes next. You’ll take turns, one passage after the other. Who knows where it will take you?`)
        : esc(fr ? `${o.from} vous propose d’écrire une nouvelle histoire, et c’est vous qui commencez. Vous écrirez chacun à votre tour, un passage après l’autre.` : `${o.from} is starting a new story with you, and you write the beginning. You’ll take turns, one passage after the other.`),
      cta: { label: o.quote ? (fr ? "Lire le début et écrire la suite" : "Read the beginning and write on") : (fr ? "Écrire le début" : "Write the beginning"), url: o.url },
      why: fr ? `Vous recevez cet e-mail parce que ${o.from} vous propose d’écrire une histoire sur Twist My Story.` : `You’re getting this e-mail because ${o.from} invited you to write on Twist My Story.`,
    }),
  };
}

const whyNote = (fr: boolean) => fr ? "Vous recevez ce petit mot parce qu’une histoire s’écrit à deux avec vous sur Twist My Story." : "You’re getting this note because a story is being written with you on Twist My Story.";

// 05 — the co-author committed their turn
export function turnMail(o: { lang: Lang; from: string; story: string; quote: string; deadline: number; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? `${o.from} a écrit la suite. À vous de jouer.` : `${o.from} wrote what comes next. Your turn.`;
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? `${o.from} a validé son tour et vous confie la suite.` : `${o.from} committed their turn and is handing you what comes next.`,
      kicker: fr ? "À vous" : "Your turn",
      heading: fr ? `${o.from} a validé son tour.` : `${o.from} committed their turn.`,
      story: o.story, quote: o.quote,
      body: fr
        ? `${esc(o.from)} vous a confié la suite de l’histoire. Prenez le temps qu’il vous faut&nbsp;: vous avez jusqu’au ${b(when(o.deadline, "fr"))}.`
        : `${esc(o.from)} has handed you what comes next. Take the time you need: you have until ${b(when(o.deadline, "en"))}.`,
      cta: { label: fr ? "Écrire la suite" : "Write what comes next", url: o.url },
      why: whyNote(fr), manage: o.manage,
    }),
  };
}

// 06 — 2 days before the end of the turn
export function reminderMail(o: { lang: Lang; from: string; story: string; deadline: number; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "Plus que 2 jours pour écrire la suite" : "Only 2 days left to write what comes next";
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? `${o.from} a hâte de lire votre suite. Votre tour se termine ${when(o.deadline, "fr")}.` : `${o.from} can’t wait to read your part. Your turn ends ${when(o.deadline, "en")}.`,
      kicker: fr ? "Plus que 2 jours" : "2 days left",
      heading: fr ? `${o.from} attend la suite.` : `${o.from} is waiting for what comes next.`,
      story: o.story,
      body: fr
        ? `La suite de l’histoire n’attend plus que vous. Attention, votre tour se termine ${b(when(o.deadline, "fr"))}&nbsp;!`
        : `The story is only waiting for you. Heads up, your turn ends ${b(when(o.deadline, "en"))}!`,
      cta: { label: fr ? "Reprendre l’histoire" : "Back to the story", url: o.url },
      why: whyNote(fr), manage: o.manage,
    }),
  };
}

// 07 — the turn is over, 24 h of grace
export function lastCallMail(o: { lang: Lang; story: string; until: number; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "Dernier rappel : 24 heures pour garder la plume" : "Last reminder: 24 hours to keep the pen";
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? "Votre délai est écoulé. L’histoire vous attend encore 24 heures." : "Your time is up. The story will wait 24 more hours.",
      kicker: fr ? "Dernier rappel" : "Last reminder",
      heading: fr ? "Votre délai s’est écoulé !" : "Your time is up!",
      story: o.story,
      body: fr
        ? `Vous avez exceptionnellement 24&nbsp;heures supplémentaires, ne tardez pas&nbsp;! Vous avez jusqu’au ${b(when(o.until, "fr"))}.`
        : `You have 24 extra hours, just this once, so don’t wait! You have until ${b(when(o.until, "en"))}.`,
      cta: { label: fr ? "Écrire la suite" : "Write what comes next", url: o.url },
      why: whyNote(fr), manage: o.manage,
    }),
  };
}

// 08 — the story is finished
export function endedMail(o: { lang: Lang; other: string; story: string; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "Votre histoire est terminée" : "Your story is finished";
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? `${o.other} et vous avez écrit le mot « fin ». Relisez-la d’une traite.` : `You and ${o.other} wrote “the end”. Read it all in one go.`,
      kicker: fr ? "Fin" : "The end",
      heading: fr ? "Votre histoire est terminée." : "Your story is finished.",
      story: o.story,
      body: esc(fr
        ? `${o.other} et vous avez écrit le dernier mot. Relisez-la d’une traite, gardez-la dans votre bibliothèque, et partagez-la avec qui vous voulez.`
        : `You and ${o.other} wrote the last word. Read it in one go, keep it in your library, and share it with anyone you like.`),
      cta: { label: fr ? "Lire l’histoire complète" : "Read the whole story", url: o.url },
      why: whyNote(fr), manage: o.manage,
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
