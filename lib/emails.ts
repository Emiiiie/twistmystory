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

// 06 — 2 days before the end of the turn (o.story is the story's own title, empty when it has none)
export function reminderMail(o: { lang: Lang; from: string; story: string; deadline: number; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "Plus que 2 jours pour écrire la suite" : "Only 2 days left to write what comes next";
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? `Plus que 2 jours pour valider votre suite, votre tour se termine ${when(o.deadline, "fr")}\u00a0!` : `Only 2 days left to commit your part: your turn ends ${when(o.deadline, "en")}!`,
      kicker: fr ? "Plus que 2 jours" : "2 days left",
      heading: fr ? "Délai bientôt écoulé !" : "Time is almost up!",
      body: fr
        ? `Il vous reste 2 jours pour écrire la suite de ${storyRef("fr", o.story, o.from)}. Attention, votre tour se termine ${b(when(o.deadline, "fr"))}&nbsp;!`
        : `You have 2 days left to write what comes next in ${storyRef("en", o.story, o.from)}. Heads up, your turn ends ${b(when(o.deadline, "en"))}!`,
      cta: { label: fr ? "Reprendre l’histoire" : "Back to the story", url: o.url },
      manage: o.manage,
    }),
  };
}

// 07 — the turn is over, 24 h of grace (o.story: same as above)
export function lastCallMail(o: { lang: Lang; from?: string; story: string; until: number; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "Dernier rappel : 24 heures pour garder la plume" : "Last reminder: 24 hours to keep the pen";
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? "Votre délai est écoulé. L’histoire vous attend encore 24 heures." : "Your time is up. The story will wait 24 more hours.",
      kicker: fr ? "Dernier rappel" : "Last reminder",
      heading: fr ? "Votre délai s’est écoulé !" : "Your time is up!",
      body: fr
        ? `Vous avez exceptionnellement 24&nbsp;heures supplémentaires pour écrire la suite de ${storyRef("fr", o.story, o.from)}, ne tardez pas&nbsp;! Vous avez jusqu’au ${b(when(o.until, "fr"))}.`
        : `You have 24 extra hours to write what comes next in ${storyRef("en", o.story, o.from)}, just this once, so don’t wait! You have until ${b(when(o.until, "en"))}.`,
      cta: { label: fr ? "Écrire la suite" : "Write what comes next", url: o.url },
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

// 09 — nobody wrote in time: the story fell asleep (sent to both authors). o.story: own title, empty when it has none.
export function asleepMail(o: { lang: Lang; other: string; story: string; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? "Votre histoire s’est endormie" : "Your story has fallen asleep";
  const ref = storyRef(o.lang, o.story, o.other);
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? "Personne n’a écrit la suite à temps. La première personne qui la réveille reprend la plume." : "Nobody wrote what comes next in time. The first one to wake it takes the pen.",
      kicker: fr ? "Endormie" : "Asleep",
      heading: fr ? "Votre histoire s’est endormie…" : "Your story has fallen asleep…",
      body: fr
        ? `Personne n’a écrit la suite de ${ref} à temps. Pas de panique, rien n’est perdu&nbsp;! La première personne qui la réveille reprend la plume.`
        : `Nobody wrote what comes next in ${ref} in time. Don’t worry, nothing is lost! The first one to wake it takes the pen.`,
      cta: { label: fr ? "Réveiller l’histoire" : "Wake the story", url: o.url },
      manage: o.manage,
    }),
  };
}

// 10 — the other author woke the story up and took the pen. o.story: own title, empty when it has none.
export function wokenMail(o: { lang: Lang; from: string; story: string; url: string; manage: Layout["manage"] }): Mail {
  const fr = o.lang === "fr";
  const subject = fr ? `${o.from} a réveillé votre histoire !` : `${o.from} woke your story up!`;
  const ref = storyRef(o.lang, o.story);
  return {
    subject,
    html: layout({
      lang: o.lang, title: subject,
      preheader: fr ? `${o.from} a repris la plume. Vous recevrez un e-mail dès que ce sera à vous !` : `${o.from} picked the pen back up. You’ll get an e-mail as soon as it’s your turn!`,
      kicker: fr ? "Réveillée" : "Awake again",
      heading: subject,
      body: fr
        ? `${esc(o.from)} a repris la plume de ${ref}. Vous recevrez un e-mail dès que ce sera à vous&nbsp;!`
        : `${esc(o.from)} picked the pen back up in ${ref}. You’ll get an e-mail as soon as it’s your turn!`,
      cta: { label: fr ? "Voir l’histoire" : "See the story", url: o.url },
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
