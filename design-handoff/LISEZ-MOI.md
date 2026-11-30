# Twist My Story — dossier de design pour le développement

Webapp d'écriture d'histoires à quatre mains : deux personnes écrivent une histoire ensemble, chacune son tour, sans retour en arrière.
Slogan : « Deux plumes, une histoire, sans retour en arrière. » / « Two pens, one story, no take-backs. »

## La règle d'or

**La maquette `maquette/Twist My Story VF2.dc.html` fait foi**, pour le design comme pour les parcours et les textes.
Le site doit reproduire exactement ce design (couleurs, polices, tailles, bulles, animations). Pas de mode sombre.
Les fichiers de ce dossier complètent la maquette pour ce qui lui manque. Ils ne la remplacent pas.

## Contenu du dossier

| Dossier | Contenu |
|---|---|
| `maquette/` | La maquette complète et interactive de l'app (VF2), avec sa feuille de style de base `_ds/styles.css`. |
| `design/tokens.css` | Les variables CSS (couleurs, polices, tailles, espacements, rayons, ombres), reprises de la VF2, plus la classe du bouton principal. |
| `logo/` | Le logo H6 en SVG : `twistmystory-logo.svg` (carré plein, la source), `-arrondi`, `-maskable` (Android), `symbole-clair/fonce`, `logo-complet-clair/fonce` (symbole + nom). |
| `logo/icones/` | Les PNG prêts à l'emploi : `icon-512`, `icon-192`, `icon-maskable-512`, `apple-touch-icon-180`, `favicon.ico` / `-32` / `-16`, versions 1024. |
| `emails/fr`, `emails/en` | Les 8 e-mails en HTML compatible clients mail (tableaux, styles en ligne), en français et en anglais. |
| `ecrans/ecrans-complementaires.html` | Les écrans qui n'existent pas dans la VF2, dans le même style (avec un sélecteur FR/EN) : lien magique, vérification de l'e-mail, 404, lien expiré, invitation expirée, suppression du compte. |

## Comment lire la maquette `.dc.html`

C'est un format de prototype : du HTML normal avec des « trous » de gabarit.

- `{{ nom }}` insère une valeur. `<sc-if value="{{ cond }}">` affiche un bloc sous condition. `<sc-for list="{{ liste }}" as="x">` répète un bloc.
- Toute la logique est dans `<script type="text/x-dc">`, dans une classe `Component` : `this.state` contient l'état de l'app, et `renderVals()` calcule tout ce que le gabarit affiche.
- **Tous les textes FR et EN** sont dans deux grands objets de chaînes au début du script (une version anglaise, une version française). C'est la source des traductions de l'app.
- Les données (histoires d'exemple, comptes) sont simulées en mémoire. Le vrai site a besoin d'un back-end : comptes, histoires, tours, invitations, e-mails, paiement.
- Les styles sont surtout écrits en ligne dans le HTML. Les valeurs sont regroupées dans `design/tokens.css`.

## Polices

- **IM Fell English** : titres, noms d'histoire, boutons principaux (pilules violettes).
- **Iowan Old Style / Palatino** (pile système) : texte des histoires et sous-titres en italique.
- **EB Garamond** : quelques phrases d'accroche en italique et les e-mails.
- **Inter** : interface (libellés, champs, menus), héritée de `_ds/styles.css`.

## Les parcours (navigation entre les écrans)

### 1. Nouvel arrivant, sans compte (sa première histoire est offerte)
1. **Accueil** → bouton « Commencer à écrire » (ou « Reprendre mon histoire » s'il a déjà commencé).
2. **Bulle « Avec qui voulez-vous écrire ? »** : le prénom du coauteur, obligatoire. Sous la question : « Vous écrirez chacun à votre tour la suite de l'histoire. Qui sait où cela vous mènera ? »
3. **Page d'écriture, chapitre 1**. L'histoire s'appelle provisoirement « Avec Julie ». Une bulle « Bienvenue ! » explique : « Écrivez ici le début de votre histoire et validez-le. Vous recevrez alors le lien pour inviter Julie. »
   - Le lien d'invitation et le décompte sont cachés tant qu'il n'y a pas de compte.
   - Le texte est enregistré sur l'appareil. Le bouton retour s'appelle « ← Accueil ».
4. **« Valider »** → bulle **« Derniers réglages »** :
   - « Combien de temps chacun aura-t-il pour écrire la suite ? » (3 jours, 1 semaine, 2 semaines, 1 mois).
   - « Avez-vous déjà un titre en tête ? » (champ, ou « Je le choisirai plus tard »).
   - Le bouton « Continuer » reste inactif tant que ni le titre ni la case ne sont remplis.
5. **« Créer mon compte »** : « Vous pourrez ainsi conserver votre histoire et recevoir un e-mail à chaque fois que c'est à vous d'écrire. »
6. Le chapitre est validé (sans animation), puis la **bulle « Invitez Julie »** s'ouvre avec le lien à copier et un bouton « Compris ! » (sans croix), puis la bulle « Bienvenue Emie ! ».
7. Sa bibliothèque ne contient que sa propre histoire.

Le même parcours démarre depuis le bouton « Commencer une histoire » de la page publique de lecture et depuis la page d'invitation.

### 2. Personne qui a déjà un compte : nouvelle histoire à 1,99 €
1. **« Nouvelle histoire »** → une seule bulle : « Avec qui souhaitez-vous écrire ? » avec des pastilles « Nouvel ami » (ouvre un champ pour le prénom) et les anciens coauteurs (rond d'initiale), une ligne sur le prix, et le bouton « Créer mon histoire pour 1,99 € » (le prix en police neutre).
2. **« Êtes-vous sûr de vouloir payer ? »** → « Oui, payer 1,99 € » ou « Annuler ».
3. **L'histoire s'ouvre directement** (sans bulle de bienvenue) → au moment de valider, « Derniers réglages » → avec un nouvel ami, bulle « Invitez Julie » ; avec un ancien coauteur, validation normale (animation « la plume passe à… »).
4. La suite d'une histoire terminée passe aussi par le paiement, sans la question « Avec qui ».

### 3. Connexion
« J'ai déjà un compte · Se connecter » sur l'accueil → connexion par e-mail et mot de passe, ou « Mot de passe oublié ». Le lien magique et la vérification de l'e-mail sont dessinés dans `ecrans/`.

### 4. Mes histoires
Cartes « à vous d'écrire », « en attente de l'autre », bibliothèque des histoires terminées. En haut à droite de chaque carte d'histoire en cours qui a au moins un passage validé : **Partager**. Sinon, le crayon pour renommer.

### 5. Lire et écrire une histoire
Les passages de chaque auteur dans sa couleur (qui a écrit quoi et quand), titres de chapitres (crayon), temps restant, « c'est au tour de Julie », zone d'écriture avec brouillon enregistré automatiquement, bouton **Valider**. En haut, à côté de Réglages : **Partager** (dès qu'il y a un passage validé) et **Lien d'invitation** (tant que le coauteur n'a pas rejoint).

### 6. Partage et page publique
- Le lien de partage mène à une page publique de lecture. Elle se met à jour toute seule : elle affiche toujours les derniers passages **validés**, jamais les brouillons.
- Dans la bulle de partage : « Envoyez-leur ce lien : ils pourront suivre l'histoire au fil de son écriture ! » (histoire en cours) ; le bouton « Voir la page publique » n'est visible que des auteurs.
- En bas d'une histoire en cours : « À suivre… » puis « C'est au tour d'Emie d'écrire la suite. Revenez bientôt pour lire la suite ! » ; « Fin » pour une histoire terminée ; puis « Commencer une histoire ».
- La page publique retient où chaque lecteur s'est arrêté (dans son navigateur) et l'y ramène à sa prochaine visite.

### 7. Invitation, fin d'histoire, compte
La page d'acceptation d'invitation, la fin d'histoire (proposition de fin, bibliothèque, partage) et « Mon compte » (prénom, e-mail, mot de passe, langue) sont dans la VF2. La partie abonnement de « Mon compte » est volontairement masquée : il n'y a plus d'abonnement.

## Règles métier à respecter

- Première histoire offerte, puis **1,99 € par nouvelle histoire**, une seule fois, quelle que soit sa durée. Le coauteur ne paie rien. Plus aucun abonnement.
- **Bêta :** le paiement est simulé. « Oui, payer » ouvre l'histoire comme si le paiement avait eu lieu, sans rien débiter. Prévoir l'emplacement d'un vrai formulaire de paiement (Stripe) dans la bulle de confirmation.
- Durée de tour : 3 jours, 1 semaine, 2 semaines ou 1 mois. Rappels par e-mail 2 jours avant la fin, puis 24 h de grâce (« Dernier rappel »).
- Le décompte ne démarre que lorsque le coauteur accepte l'invitation.
- Élision en français : « qu'Emie », « d'Emie » devant une voyelle.
- Accessibilité : contrastes de la VF2, vrais `<button>` et `<label>`, tailles lisibles sur mobile, `aria-label` sur les boutons à icône.

## Logo et icônes : à brancher

```html
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
```
Dans le manifest : `name` « Twist My Story », `short_name` « TwistMyStory » (affiché sous l'icône), `icon-192.png` et `icon-512.png` (`purpose: any`), `icon-maskable-512.png` (`purpose: maskable`), `theme_color` `#fbf9f4`. Regrouper toutes les icônes dans un seul dossier pour pouvoir changer de logo facilement.
Les logos complets utilisent la police IM Fell English : la charger sur le site, ou convertir le texte en tracés avant un usage hors web.

## Points encore ouverts (à décider par Emie)

1. **Mention bêta sur le paiement :** ajouter « Version bêta : aucun paiement ne sera prélevé » sous « Êtes-vous sûr de vouloir payer ? » (demandé dans le brief, absent de la VF2). Recommandé.
2. **Droit de rétractation :** pour un contenu numérique vendu en France, prévoir au moment du vrai paiement l'accord exprès de l'acheteur pour un accès immédiat (case à cocher). À valider avec un professionnel.
3. **Pages légales :** mentions légales, CGU/CGV, politique de confidentialité, à rédiger puis à faire relire.
4. **Première histoire des coauteurs invités :** une personne qui a créé son compte en étant invitée paie aujourd'hui dès sa première histoire à elle. À trancher.
5. **Suppression du compte :** l'écran propose que les passages déjà validés restent dans les histoires des coauteurs, signés « Ancien auteur ». C'est une proposition, à confirmer.
6. **Lecteur qui installe l'app depuis une page de lecture :** l'icône ouvre l'accueil, pas son histoire. Plus tard : « Reprendre ma lecture », puis « Suivre cette histoire » par e-mail, puis des comptes lecteurs.

## Prompt conseillé pour Claude Code

> Construis la webapp Twist My Story en Next.js / React avec du CSS simple, sans Tailwind. Le dossier `twistmystory-design` est la référence : reproduis exactement le design, les parcours et les textes FR/EN de `maquette/Twist My Story VF2.dc.html`, en utilisant `design/tokens.css`, les logos de `logo/`, les e-mails de `emails/` et les écrans de `ecrans/`. Lis d'abord `LISEZ-MOI.md`, y compris les points encore ouverts, et pose-moi tes questions avant de les trancher.
