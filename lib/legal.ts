// Legal pages (FR / EN): legal notice, terms of use, privacy & cookies. Served by app/mentions-legales,
// app/conditions and app/confidentialite (English with ?lang=en).
// Written from what the app actually does: update them whenever data, e-mails, providers or payment change.

// ───────── The publisher (to fill in by the owner) ─────────
// While a field is empty, the page shows "à compléter" / "to be completed".
// When a business is created (micro-entreprise…), fill in `business` with its legal form and SIRET number.
export const OWNER = {
  name: "Emie Malaval", // first and last name of the person who publishes the app
  address: "", // postal address: not required while the publisher is a private individual; required once a business exists
  email: "hello@twistmystory.com", // contact address (must receive e-mail)
  business: "", // e.g. "Micro-entreprise, SIRET 123 456 789 00012" (empty while there is none)
  // Supabase region where the database is hosted (eu-west-1 = Ireland).
  dataRegion: { fr: "Union européenne (Irlande)", en: "European Union (Ireland)" },
};

export const UPDATED = { fr: "30 décembre 2026", en: "30 December 2026" };

export type Lang = "fr" | "en";
export type LegalKey = "mentions" | "conditions" | "confidentialite";
export type Section = { h: string; p: string[] }; // p: paragraphs, simple HTML allowed (links, lists, bold)

export const PATHS: Record<LegalKey, string> = { mentions: "/mentions-legales", conditions: "/conditions", confidentialite: "/confidentialite" };

const todo = (lang: Lang) => `<span class="todo">${lang === "fr" ? "à compléter" : "to be completed"}</span>`;
const v = (x: string, lang: Lang) => (x ? x : todo(lang));
const mail = () => `<a href="mailto:${OWNER.email}">${OWNER.email}</a>`;
const link = (k: LegalKey, lang: Lang, text: string) => `<a href="${PATHS[k]}${lang === "en" ? "?lang=en" : ""}">${text}</a>`;

export const TITLES: Record<LegalKey, Record<Lang, string>> = {
  mentions: { fr: "Mentions légales", en: "Legal notice" },
  conditions: { fr: "Conditions d’utilisation", en: "Terms of use" },
  confidentialite: { fr: "Confidentialité et cookies", en: "Privacy & cookies" },
};

// ───────── Legal notice (LCEN, art. 6) ─────────
function mentions(lang: Lang): Section[] {
  if (lang === "en") return [
    { h: "Publisher", p: [
      `Twist My Story is published by ${v(OWNER.name, lang)}, an individual${OWNER.business ? ` (${OWNER.business})` : ""}.`,
      ...(OWNER.address ? [`Address: ${OWNER.address}.`] : []),
      `Contact: ${mail()}.`,
      `Publication director: ${v(OWNER.name, lang)}.`,
    ] },
    { h: "Hosting", p: [
      `The site is hosted by <b>Vercel Inc.</b>, 440 N Barranca Ave #4133, Covina, CA 91723, United States (<a href="https://vercel.com">vercel.com</a>).`,
      `Accounts and stories are stored by <b>Supabase, Inc.</b> (<a href="https://supabase.com">supabase.com</a>)${OWNER.dataRegion.en ? `, in the region: ${OWNER.dataRegion.en}` : ""}.`,
    ] },
    { h: "Intellectual property", p: [
      `The name Twist My Story, the logo, the design and the texts of the site belong to the publisher. They may not be reused without permission.`,
      `The stories belong to their authors: see the ${link("conditions", lang, "terms of use")}.`,
    ] },
    { h: "Personal data", p: [`See the ${link("confidentialite", lang, "privacy & cookies")} page.`] },
  ];
  return [
    { h: "Éditeur", p: [
      `Twist My Story est édité par ${v(OWNER.name, lang)}, particulier${OWNER.business ? ` (${OWNER.business})` : ""}.`,
      ...(OWNER.address ? [`Adresse : ${OWNER.address}.`] : []),
      `Contact : ${mail()}.`,
      `Directeur ou directrice de la publication : ${v(OWNER.name, lang)}.`,
    ] },
    { h: "Hébergement", p: [
      `Le site est hébergé par <b>Vercel Inc.</b>, 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (<a href="https://vercel.com">vercel.com</a>).`,
      `Les comptes et les histoires sont stockés par <b>Supabase, Inc.</b> (<a href="https://supabase.com">supabase.com</a>)${OWNER.dataRegion.fr ? `, dans la région : ${OWNER.dataRegion.fr}` : ""}.`,
    ] },
    { h: "Propriété intellectuelle", p: [
      `Le nom Twist My Story, le logo, le design et les textes du site appartiennent à l’éditeur. Ils ne peuvent pas être réutilisés sans autorisation.`,
      `Les histoires appartiennent à leurs auteurs : voir les ${link("conditions", lang, "conditions d’utilisation")}.`,
    ] },
    { h: "Données personnelles", p: [`Voir la page ${link("confidentialite", lang, "Confidentialité et cookies")}.`] },
  ];
}

// ───────── Terms of use ─────────
function conditions(lang: Lang): Section[] {
  if (lang === "en") return [
    { h: "The service", p: [
      `Twist My Story lets two people write a story together, taking turns: each one writes a passage, then hands the pen to the other. A committed passage can no longer be changed by the other author.`,
      `The app is currently in <b>beta</b>: it may change, have bugs or be interrupted. Please tell us about any problem at ${mail()}.`,
      `Using Twist My Story means accepting these terms. If you don’t accept them, please don’t use the app.`,
    ] },
    { h: "Your account", p: [
      `You need an account to write. You must be at least <b>15 years old</b>, or have the permission of a parent or guardian.`,
      `Give a real e-mail address and keep your password to yourself: you are responsible for what is done with your account.`,
      `You can delete your account at any time from <b>My account → Delete my account</b>. An account unused for 3 years is deleted, after an e-mail warning 30 days before.`,
    ] },
    { h: "What you write", p: [
      `<b>Your passages belong to you.</b> A story written together is a joint work of its two authors.`,
      `By committing a passage, you allow your co-author to read it, keep it and continue the story, and you allow Twist My Story to store and display it for the needs of the app (in your stories, your library and the reading page).`,
      `Each author can share a story with a reading link: anyone who has the link can read it, without an account, with both authors’ first names.`,
      `If you delete your account, your committed passages stay in your co-authors’ stories, signed “Former author”, because they are part of a shared work.`,
    ] },
    { h: "Rules", p: [
      `Do not write content that is illegal or that harms others: harassment, threats, hate, content sexualising minors, personal information about someone else, content copied from others without permission.`,
      `We can remove such content and suspend or delete the account that published it. To report a problem: ${mail()}.`,
    ] },
    { h: "E-mails", p: [
      `The app sends e-mails needed to use it (account confirmation, password, invitations, “your turn”, reminders before the deadline, start and end of a pause, end of a story). You can turn off reminders in <b>My account → Notifications</b> or with the link at the bottom of the e-mails.`,
    ] },
    { h: "Price", p: [
      `During the beta, <b>no payment is taken</b>: payment screens are only a simulation.`,
      `Before real payments open, these terms will be completed with the conditions of sale, and you will be told.`,
    ] },
    { h: "Responsibility", p: [
      `We do our best to keep the app working and your stories safe, but we cannot guarantee that the service is never interrupted or that no data is ever lost, especially during the beta.`,
      `Each author is responsible for what they write.`,
    ] },
    { h: "Changes and applicable law", p: [
      `These terms may change. Important changes will be announced in the app or by e-mail.`,
      `These terms are governed by French law. In case of a dispute, please contact us first at ${mail()} to find a solution together.`,
    ] },
  ];
  return [
    { h: "Le service", p: [
      `Twist My Story permet à deux personnes d’écrire une histoire ensemble, à tour de rôle : chacune écrit un passage, puis passe la plume à l’autre. Un passage validé ne peut plus être modifié par l’autre auteur.`,
      `L’app est actuellement en <b>version bêta</b> : elle peut changer, contenir des erreurs ou être interrompue. Signalez-nous tout problème à ${mail()}.`,
      `Utiliser Twist My Story, c’est accepter ces conditions. Si vous ne les acceptez pas, merci de ne pas utiliser l’app.`,
    ] },
    { h: "Votre compte", p: [
      `Il faut un compte pour écrire. Vous devez avoir au moins <b>15 ans</b>, ou l’accord d’un parent ou d’un tuteur.`,
      `Donnez une vraie adresse e-mail et gardez votre mot de passe pour vous : vous êtes responsable de ce qui est fait avec votre compte.`,
      `Vous pouvez supprimer votre compte à tout moment dans <b>Mon compte → Supprimer mon compte</b>. Un compte inutilisé pendant 3 ans est supprimé, après un e-mail d’avertissement 30 jours avant.`,
    ] },
    { h: "Ce que vous écrivez", p: [
      `<b>Vos passages vous appartiennent.</b> Une histoire écrite à deux est une œuvre commune à ses deux auteurs.`,
      `En validant un passage, vous autorisez votre coauteur à le lire, le conserver et poursuivre l’histoire, et vous autorisez Twist My Story à le stocker et à l’afficher pour les besoins de l’app (dans vos histoires, votre bibliothèque et la page de lecture).`,
      `Chaque auteur peut partager une histoire avec un lien de lecture : toute personne qui a ce lien peut la lire, sans compte, avec les prénoms des deux auteurs.`,
      `Si vous supprimez votre compte, vos passages validés restent dans les histoires de vos coauteurs, signés « Ancien auteur », car ils font partie d’une œuvre commune.`,
    ] },
    { h: "Règles", p: [
      `N’écrivez pas de contenu illégal ou qui nuit à autrui : harcèlement, menaces, haine, contenu sexualisant des mineurs, informations personnelles sur quelqu’un d’autre, textes copiés sans autorisation.`,
      `Nous pouvons retirer un tel contenu et suspendre ou supprimer le compte qui l’a publié. Pour signaler un problème : ${mail()}.`,
    ] },
    { h: "E-mails", p: [
      `L’app envoie les e-mails nécessaires à son fonctionnement (confirmation du compte, mot de passe, invitations, « à vous d’écrire », rappels avant la fin du délai, début et fin d’une pause, fin d’une histoire). Vous pouvez couper les rappels dans <b>Mon compte → Notifications</b> ou avec le lien en bas des e-mails.`,
    ] },
    { h: "Prix", p: [
      `Pendant la bêta, <b>aucun paiement n’est encaissé</b> : les écrans de paiement ne sont qu’une simulation.`,
      `Avant l’ouverture des paiements, ces conditions seront complétées par les conditions de vente, et vous en serez informé.`,
    ] },
    { h: "Responsabilité", p: [
      `Nous faisons de notre mieux pour que l’app fonctionne et que vos histoires soient en sécurité, mais nous ne pouvons pas garantir que le service ne soit jamais interrompu ni qu’aucune donnée ne soit jamais perdue, en particulier pendant la bêta.`,
      `Chaque auteur est responsable de ce qu’il écrit.`,
    ] },
    { h: "Modifications et droit applicable", p: [
      `Ces conditions peuvent évoluer. Les changements importants seront annoncés dans l’app ou par e-mail.`,
      `Ces conditions sont soumises au droit français. En cas de désaccord, écrivez-nous d’abord à ${mail()} pour trouver une solution ensemble.`,
    ] },
  ];
}

// ───────── Privacy & cookies (GDPR, art. 13) ─────────
function confidentialite(lang: Lang): Section[] {
  if (lang === "en") return [
    { h: "Who is responsible", p: [
      `The controller of your data is ${v(OWNER.name, lang)}, publisher of Twist My Story. Contact for any question about your data: ${mail()}.`,
    ] },
    { h: "What we collect, and why", p: [
      `<ul>
<li><b>Your account</b>: first name, last name (optional), e-mail address, password (stored encrypted, we never see it), language and notification preferences. <i>Why:</i> to create your account and let you sign in. <i>Basis:</i> performance of the service you asked for (contract).</li>
<li><b>Your stories</b>: the passages you commit, titles, chapter names, turns and deadlines, the drafts you haven’t committed yet (only you can see them), the short notes you send your co-author outside the story, and the text and images you put in the notebook you share with them. <i>Why:</i> it is the service itself. <i>Basis:</i> contract.</li>
<li><b>E-mails sent to you</b>: we keep which e-mail was sent for which story, so that it is sent only once. <i>Basis:</i> contract.</li>
<li><b>Technical logs</b>: like any website, our host records technical information (IP address, date, page requested) to keep the site working and secure. <i>Basis:</i> legitimate interest (security).</li>
</ul>`,
      `We don’t use your data for advertising, we don’t sell it, and the app contains <b>no tracking or audience measurement</b>.`,
    ] },
    { h: "Who can see what", p: [
      `<ul>
<li><b>Your co-author</b> sees your first name, the passages you commit, the notes you send them and everything in your shared notebook, never your e-mail address or your drafts. When it is your turn, they can see that you are writing. Once your deadline has passed, they can only see whether you have started a draft, not what it says.</li>
<li><b>Anyone with a story’s reading link</b> can read it, with both authors’ first names, but never the notes between the authors nor their notebook.</li>
<li><b>Our providers</b>, only to make the app work: Vercel (hosting), Supabase (accounts and database${OWNER.dataRegion.en ? `, region: ${OWNER.dataRegion.en}` : ""}), Resend (sending e-mails).</li>
</ul>`,
      `Accounts and stories are stored in the European Union (Ireland). Vercel, Resend and the company Supabase are based in the United States: transfers of data outside the European Union are covered by the safeguards provided by the GDPR (European Commission standard contractual clauses and/or the EU-US Data Privacy Framework).`,
    ] },
    { h: "How long we keep it", p: [
      `<ul>
<li>Your account and your drafts: as long as you use the app, until you delete your account. An account unused for <b>3 years</b> is deleted: you get an e-mail 30 days before, and signing in once is enough to keep it.</li>
<li>Your committed passages: as long as the story exists for your co-author. If you delete your account, they stay in your co-authors’ stories, signed “Former author”, without your name.</li>
<li>Your notes to your co-author: as long as the story exists. They are deleted with your account.</li>
<li>Your shared notebook: as long as the story exists. A deleted page and the earlier versions of a page are kept for 30 days, then erased; a removed image is erased within a few days at most after it is on no page any more. If you delete your account, what you wrote in it stays with your co-author, without your name.</li>
<li>Technical logs: a few days at most, at our providers.</li>
</ul>`,
    ] },
    { h: "Your rights", p: [
      `You can access your data, correct it, delete it, receive a copy of it, object to or limit its use. You can change your details in <b>My account</b> and delete everything in <b>My account → Delete my account</b>. For anything else, write to ${mail()}: we answer within one month.`,
      `If you think your rights are not respected, you can complain to the CNIL (<a href="https://www.cnil.fr">cnil.fr</a>), the French data protection authority.`,
    ] },
    { h: "Cookies and storage on your device", p: [
      `Twist My Story uses <b>no advertising or tracking cookies</b>, so no consent banner is needed.`,
      `The app only stores on your device what it needs to work: your session (to stay signed in), your language, the drafts you are writing, where you stopped reading, and a few display settings. These are essential to the service and are exempt from consent.`,
      `The fonts of the site are served by Twist My Story itself: no request is sent to Google or another third party when you browse.`,
    ] },
    { h: "Changes", p: [`This page may change, for example when payments open. The date of the last update is shown at the top.`] },
  ];
  return [
    { h: "Qui est responsable", p: [
      `Le responsable de vos données est ${v(OWNER.name, lang)}, éditeur de Twist My Story. Pour toute question sur vos données : ${mail()}.`,
    ] },
    { h: "Ce que nous collectons, et pourquoi", p: [
      `<ul>
<li><b>Votre compte</b> : prénom, nom (facultatif), adresse e-mail, mot de passe (enregistré chiffré, nous ne le voyons jamais), langue et préférences de notifications. <i>Pourquoi :</i> créer votre compte et vous permettre de vous connecter. <i>Base légale :</i> exécution du service que vous demandez (contrat).</li>
<li><b>Vos histoires</b> : les passages que vous validez, les titres, les noms de chapitres, les tours et délais, vos brouillons pas encore validés (vous seul pouvez les voir), les petits mots que vous envoyez à votre coauteur en dehors de l’histoire, ainsi que les textes et images que vous mettez dans votre carnet à deux. <i>Pourquoi :</i> c’est le service lui-même. <i>Base légale :</i> contrat.</li>
<li><b>Les e-mails qui vous sont envoyés</b> : nous gardons la trace de l’e-mail envoyé pour chaque histoire, afin qu’il ne parte qu’une fois. <i>Base légale :</i> contrat.</li>
<li><b>Les journaux techniques</b> : comme tout site, notre hébergeur enregistre des informations techniques (adresse IP, date, page demandée) pour faire fonctionner et sécuriser le site. <i>Base légale :</i> intérêt légitime (sécurité).</li>
</ul>`,
      `Nous n’utilisons pas vos données pour de la publicité, nous ne les vendons pas, et l’app ne contient <b>aucun outil de suivi ni de mesure d’audience</b>.`,
    ] },
    { h: "Qui voit quoi", p: [
      `<ul>
<li><b>Votre coauteur</b> voit votre prénom, les passages que vous validez, les petits mots que vous lui envoyez et tout ce qui est dans votre carnet à deux, jamais votre adresse e-mail ni vos brouillons. Quand c’est votre tour, cette personne peut voir que vous êtes en train d’écrire. Une fois votre délai écoulé, elle voit seulement si vous avez commencé un brouillon, pas ce qu’il contient.</li>
<li><b>Toute personne qui a le lien de lecture</b> d’une histoire peut la lire, avec les prénoms des deux auteurs, mais jamais les petits mots échangés entre eux ni leur carnet.</li>
<li><b>Nos prestataires</b>, uniquement pour faire fonctionner l’app : Vercel (hébergement), Supabase (comptes et base de données${OWNER.dataRegion.fr ? `, région : ${OWNER.dataRegion.fr}` : ""}), Resend (envoi des e-mails).</li>
</ul>`,
      `Les comptes et les histoires sont stockés dans l’Union européenne (Irlande). Vercel, Resend et la société Supabase sont établis aux États-Unis : les transferts de données hors de l’Union européenne sont encadrés par les garanties prévues par le RGPD (clauses contractuelles types de la Commission européenne et/ou Data Privacy Framework UE–États-Unis).`,
    ] },
    { h: "Combien de temps", p: [
      `<ul>
<li>Votre compte et vos brouillons : tant que vous utilisez l’app, jusqu’à la suppression de votre compte. Un compte inutilisé pendant <b>3 ans</b> est supprimé : vous recevez un e-mail 30 jours avant, et il suffit de vous connecter une fois pour le garder.</li>
<li>Vos passages validés : tant que l’histoire existe chez votre coauteur. Si vous supprimez votre compte, ils restent dans ses histoires, signés « Ancien auteur », sans votre nom.</li>
<li>Vos petits mots à votre coauteur : tant que l’histoire existe. Ils sont supprimés avec votre compte.</li>
<li>Votre carnet à deux : tant que l’histoire existe. Une page supprimée et les anciennes versions d’une page sont gardées 30 jours, puis effacées ; une image retirée est effacée au plus tard quelques jours après n’être plus sur aucune page. Si vous supprimez votre compte, ce que vous y avez écrit reste chez votre coauteur, sans votre nom.</li>
<li>Les journaux techniques : quelques jours au plus, chez nos prestataires.</li>
</ul>`,
    ] },
    { h: "Vos droits", p: [
      `Vous pouvez accéder à vos données, les corriger, les supprimer, en recevoir une copie, vous opposer à leur utilisation ou la limiter. Vous pouvez modifier vos informations dans <b>Mon compte</b> et tout supprimer dans <b>Mon compte → Supprimer mon compte</b>. Pour le reste, écrivez à ${mail()} : nous répondons sous un mois.`,
      `Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL (<a href="https://www.cnil.fr">cnil.fr</a>).`,
    ] },
    { h: "Cookies et stockage sur votre appareil", p: [
      `Twist My Story n’utilise <b>aucun cookie publicitaire ni de suivi</b> : c’est pourquoi aucun bandeau de consentement n’est nécessaire.`,
      `L’app enregistre seulement sur votre appareil ce dont elle a besoin pour fonctionner : votre session (pour rester connecté), votre langue, les brouillons en cours, l’endroit où vous vous êtes arrêté de lire et quelques réglages d’affichage. Ces éléments sont indispensables au service et dispensés de consentement.`,
      `Les polices du site sont servies par Twist My Story lui-même : aucune demande n’est envoyée à Google ni à un autre tiers pendant que vous naviguez.`,
    ] },
    { h: "Modifications", p: [`Cette page peut évoluer, par exemple à l’ouverture des paiements. La date de dernière mise à jour est indiquée en haut.`] },
  ];
}

export function legalPage(key: LegalKey, lang: Lang): { title: string; updated: string; sections: Section[] } {
  const sections = key === "mentions" ? mentions(lang) : key === "conditions" ? conditions(lang) : confidentialite(lang);
  return { title: TITLES[key][lang], updated: UPDATED[lang], sections };
}
