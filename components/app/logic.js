/* eslint-disable */
// @ts-nocheck
// App logic (state, screens, copy FR/EN), taken from the Claude Design mockup (design-handoff/maquette).
import React from "react";
import { DCLogic } from "./dc";
import * as api from "./backend";
import { NOTE_MAX } from "./Notes";
import { followCaret } from "./caret";
import { forgetNotebooks, settled as bookSettled, unsaved as bookUnsaved } from "./notebookEditor";

// Address of this site (beta.twistmystory.com, or localhost while developing), used in shared links.
const HOST = () => (typeof window !== 'undefined' ? window.location.host : 'twistmystory.app');

const DAY = 864e5, HOUR = 36e5, MIN = 6e4;
const HUES = [['rose', 'Red', 27, .21, 0], ['terracotta', 'Orange', 52, .18, .06], ['sage', 'Green', 145, .17, .02], ['teal', 'Turquoise', 195, .12, .02], ['sky', 'Blue', 245, .16, 0], ['amber', 'Indigo', 275, .17, 0], ['blurple', 'Violet', 308, .18, 0], ['plum', 'Pink', 350, .18, .04]];
const SHADES = [[0.60, 1], [0.48, .9]];
const PALETTE = SHADES.flatMap(([l, k], si) => HUES.map(([hid, nm, hue, c, dl]) => { const v = 'oklch(' + (l + dl * (si ? .7 : 1)).toFixed(3) + ' ' + (c * k).toFixed(3) + ' ' + hue + ')'; return { id: si === 0 ? hid : hid + '-' + si, hue: hid, shade: si, name: nm, css: v, ink: v }; }));
// The co-author's color in a new story: the one they had last time, unless it is already mine (two authors never share a color).
const otherColor = (last, mine) => last && last !== mine ? last : mine === 'sky' ? 'amber-1' : 'sky';
const PERIODS = [{ days: 3 }, { days: 7 }, { days: 14 }, { days: 30 }];
const ME = { name: 'Emie' };
// True once an account has signed in on this device (the guest welcome bubble is for first-timers only).
const hadAccount = () => { try { return localStorage.getItem('tms-had-account') === '1'; } catch (e) { return false; } };
const ACCT0 = { first: 'Emie', last: 'Laurent', email: 'emie@twistmystory.app' };
const PASTEL = new Proxy({ amber: ['oklch(0.9 0.07 80)', 'oklch(0.38 0.09 70)'], teal: ['oklch(0.9 0.06 190)', 'oklch(0.38 0.08 190)'], rose: ['oklch(0.9 0.06 10)', 'oklch(0.4 0.1 10)'] }, { get: (o, k) => o[k] || ['oklch(0.9 0.06 10)', 'oklch(0.4 0.1 10)'] });
let LANG = (() => { try { return localStorage.getItem('tms-lang') === 'en' ? 'en' : 'fr'; } catch (e) { return 'fr'; } })();
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const ONES_FR = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const STR = {
  en: {
    contents: 'Contents', tocTitle: 'Chap.',
    accountMenu: 'Account menu', yourPenIs: 'your pen', menuStories: 'My stories', menuArchive: 'Library', menuPlans: 'Pricing',
    plansTitle: 'Pricing', plansLead: 'You are never charged by the word, the chapter or the month of writing. What you pay for is the right to open stories. The rest is yours for as long as it takes.',
    p1Kicker: 'To begin with', p1Price: 'Free', p1Per: '', p1Title: 'Your first story', p1Body: 'A whole story, as long as it needs to be. Not a trial cut short at chapter three.', p1Note: '',
    p2Kicker: 'Recommended', p2Price: '€2.99', p2Per: '/ month', p2Title: 'Host\u2019s pen', p2Body: 'Open as many stories as you can actually keep up with. Whoever you invite never pays for anything: not the story, not a wake-up. Cancel any month.', p2Note: '$36 a year',
    p3Kicker: 'No commitment', p3Price: '$10', p3Per: 'once', p3Title: 'One-story pass', p3Body: 'One story, however long it runs. Two weeks or five months, same price, no subscription.', p3Note: '',
    plansFoot: 'If a subscription stops, you always finish and reread the stories already under way. Only opening new ones pauses. Nobody is ever asked to pay to give their co-author an ending.',
    menuAccount: 'My account', subPage: { kicker: 'One story at a time, for free', title: 'One story at a time', body: t => 'For free, you write one story at a time. Finish ' + (t ? '\u201C' + t + '\u201D' : 'the one under way') + ' to start a new one.', or: 'or', plan: 'Unlimited pen', price: '\u20AC2.99', per: '/ month', b1: 'As many stories in parallel as you like', b2: 'Your co-authors never pay', b3: 'No commitment, cancel anytime', head: 'Fancy writing several stories in parallel?', free: 'The free version doesn\u2019t let you invite someone while you already have a story under way.', cta: 'Subscribe', later: 'Not now', loc: 'en-GB', confHead: 'Confirm your purchase', confPlan: 'Unlimited pen', confPer: '\u20AC2.99 a month, no commitment', confCta: 'Subscribe', confCancel: 'Cancel', soonHead: 'Coming soon!', soonBody: 'Subscriptions aren\u2019t open yet, but they\u2019re coming soon!', soonNotify: 'Let me know when it\u2019s available', soonOk: 'Got it', soonToast: 'Noted, we\u2019ll let you know.', payHead: 'Unlimited pen', payPer: '\u20AC2.99 a month, no commitment', cardNum: 'Card number', cardExp: 'Expiry', cardCvc: 'CVC', cardName: 'Name on card', cardInfo: 'Card information', today: 'Due today', secureShort: 'Secure payment', redirHead: 'Redirecting to secure payment', redirBody: 'You\u2019ll be taken to our payment partner, then brought back here once your subscription is confirmed.', payCta: 'Subscribe', cardErr: 'Please check your card details.', paying: 'Processing\u2026', secure: 'Renews automatically every month. Cancel anytime from My account.', back: '\u2190 Back', welcome: 'Welcome to the unlimited pen!', acHead: 'Subscription', freeName: 'Free version', freeDesc: 'One story at a time. The free version doesn\u2019t let you invite someone while you already have a story under way.', upgrade: 'Get the unlimited pen', activeDesc: d => '\u20AC2.99 a month · next payment on ' + d, unsub: 'Unsubscribe', unsubQ: d => 'You keep the unlimited pen until ' + d + '. After that, your stories under way carry on as usual; to start a new one, you\u2019ll first need to finish them.', unsubYes: 'Confirm', keep: 'Keep my subscription', endsDesc: d => 'Cancelled · active until ' + d, resume: 'Reactivate', unsubDone: 'Subscription cancelled', resumed: 'Subscription reactivated' },
    acct: { title: 'My account', delLink: 'Delete my account', delHead: 'Delete my account?', delBody: 'Your information will be erased. Passages you already committed stay in your co-authors\u2019 stories, signed \u201CFormer author\u201D.', delCheck: 'I understand, this is permanent.', delCta: 'Delete permanently', delCancel: 'Cancel', delBusy: 'Deleting\u2026', delDone: 'Your account has been deleted.', ntHead: 'Notifications', ntRem: 'Reminders before the deadline', ntRemDesc: 'A short note 2 days before the end of your turn (1 day for 3-day turns).', ntAlways: 'Whatever you choose, you\u2019ll always be told when it\u2019s your turn to write, when your co-author is waiting for you and when a story ends.', ntOn: 'Reminders turned on.', ntOff: 'Reminders turned off.', infoHead: 'Your details', lastPh: 'Not provided', edit: 'Edit details', first: 'First name', last: 'Last name (optional)', email: 'E-mail', save: 'Save changes', emailNote: 'We\u2019ll send a confirmation link to the new address. The change applies once you click it.', pwHead: 'Password', viaText: w => 'You sign in with ' + w + '. No password to manage here: everything goes through your ' + w + ' account.', pwLast: '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022 \u00B7 changed 3 months ago', pwChange: 'Change my password', pwCurrent: 'Current password', pwNew: 'New password', pwSave: 'Update password', pwForgotPre: 'Forgot your current one? ', pwForgotLink: 'Get a reset link by e-mail', errCur: 'Enter your current password.', errNew: 'The new password needs at least 8 characters.', toastSaved: 'Details saved.', toastEmail: n => 'Details saved. A confirmation link is on its way to ' + n + '.', toastPw: 'Password updated.', toastReset: n => 'A reset link is on its way to ' + n + '.' }, menuSignOut: 'Sign out', toastAccount: 'Account settings are not wired up in this prototype.', toastSignOut: 'Signed out. In a prototype, nothing to sign back into.',
    langLabel: 'EN', switchLang: 'Passer en français', locale: 'en-US', partnerView: 'Partner view', partner: 'Partner',
    myStories: 'My Stories', emptyHead: 'Your shelf is empty.', emptyLead: 'One first line, and everything begins.', emptyCta: 'Start a story', beginNew: 'Begin a new story \u2192', beginNewShort: 'New story', tagline: 'Two pens, one story, no take-backs.', yourPen: 'Your turn to write what happens next!', theirPen: 'Stories being written',
    noMine: 'Nothing waits on you. Enjoy it while it lasts.', backHome: '\u2190 My stories', backLibrary: '\u2190 Library', tenDollars: '',
    library: 'Library', tenReopen: '',
    editSettings: 'Settings', colorBtn: 'Color', qrShow: 'Show the QR code', qrShort: 'QR code', qrHide: 'Hide the QR code', qrScan: 'Scan it with a phone', qrFriends: 'Let your friends scan this code', qrCoauthor: 'Let your co-author scan this code', shrSend: 'Send the story', colorHead: 'Your color', close: 'Close', turnsHead: 'Turn length', perPropose: n => 'Suggest it to ' + cap(n), perSent: per => cap(per) + ' suggested', perWait: n => 'Waiting for ' + cap(n), perWithdraw: 'Withdraw', perAskTitle: (n, per) => cap(n) + ' suggests ' + per + ' per turn', perAskLine: 'If you accept, it will apply from the next turn.', perAccept: 'Accept', perKeep: per => 'Keep ' + per, perYes: n => cap(n) + ' accepted', perYesLine: per => cap(per) + ' per turn, starting with the next turn.', perNo: (n, per) => cap(n) + ' would rather keep ' + per + ' per turn', perOk: 'Got it', inkDialogTitle: 'Your ink color', inviteLinkKicker: 'Invitation link', readBack: '\u2190 Back', readPreviewCta: 'See the public page', readTheEnd: 'The End', readMeta: (t, w) => t + (t === 1 ? ' turn' : ' turns') + ' \u00B7 ' + w + ' words', readInProgress: 'still being written', readSeriesHead: 'In this series', readCtaTitle: 'What if the next one were yours?', readCtaBody: 'You write a page. Someone else writes the next. Then it\u2019s you again, and you never know what\u2019s waiting. Nobody knows the ending, not even you.', readCtaBtn: 'Start a story', readCtaResume: 'Resume my story', themLeftKicker: 'Co-author gone', themLeftTitle: n => n + ' left the story', themLeftBody: 'Your pages are kept: they\u2019re what your next co-author will read first. Who would you like to invite instead?', withLeft: n => n + ' left', shelveCta: 'Put it in the library', shelvedOn: d => 'Stopped on ' + d, unshelveCta: 'Pick this story back up', ctaSaveCont: 'Save and continue', randomKicker: 'Finding a co-author', matchedKicker: 'Match found', matchedTitle: n => 'You\u2019re writing with ' + n, matchedLine: (n, g, p) => n + ' has already started. Read their first turn, then pick up the pen. Your ' + p + ' clock has started.', matchedLineFirst: (n, g, p) => n + ' takes the other pen. Your ' + p + ' clock has started: the first turn is yours.', matchedLineSecond: (n, g, p) => n + ' has the pen for the first turn. Their ' + p + ' clock has started. You\u2019ll see their text as soon as they commit it.', randomTitle: 'Matching in progress', randomLine: 'A stranger will take the other pen soon. You can write the beginning in the meantime, they won\u2019t see anything until you commit. The clock only starts when they join.', waitRandomLine: p => 'Your turn is committed. We\u2019re still looking for your co-author. Their ' + p + ' clock starts as soon as someone joins.', clockOnMatch: 'The clock starts once a co-author joins', invTitle: 'Invite your co-author', invSend: 'Send this link to the person you want to write with.', invOrCopy: 'If the button doesn\u2019t work, copy this link:', invSendColon: 'Send this link to the person you want to write with:', invStep1: 'Send the link', invStep2: 'Write the beginning of the story', invByMail: 'By e-mail', invBySms: 'By text', invShareCta: 'Send the invitation', invCopyMsg: 'Copy the message', invWhatsApp: 'WhatsApp', invMsgLbl: 'Your message', invGmail: 'Gmail', invOtherMail: 'Other e-mail', invAcceptNote: n => 'You\u2019ll get an e-mail as soon as ' + (n || 'your friend') + ' accepts.', copyInvite: 'Copy invitation link', inviteHint: 'Send this to your co-author. Whoever accepts the invitation takes the other pen.', copyLink: 'Copy link', editChapterTitle: 'Edit chapter title', editStoryTitle: 'Edit story title', storyTitleDialog: 'Story title', toastTitleSaved: 'Title updated.',
    blankPage: 'Blank page. Yours. Chapter 1 is where the whole thing starts, so no pressure.',
    suggestLink: 'Opening ideas', suggestBrowse: 'Browse ideas', suggestPrev: 'Previous', suggestPick: 'Choose →', suggestKicker: 'Opening idea', suggestUse: 'Start with this', suggestNext: 'Another one', suggestClose: 'Close', openings: ["I look at my watch and a wave of panic washes over me. I grab my things and run as fast as I can, but too late: the train is pulling out…","Someone knocks at my door. I’m not expecting anyone tonight. I open it carefully, and a cry escapes me. A baby is asleep on my doormat, an envelope resting on its belly.","That’s the fifth time this customer has returned the book he just bought. Five times in a month. As I put it back on the shelf, a scrap of paper slips out.","I look around, dazed. Where am I? A few yards away, I can see my boat run aground, in a sorry state.","That’s it, everything’s ready. My stomach knots at the thought of what awaits me tomorrow. I slip my plane ticket into my bag and go up to bed.","Today, a mark appeared on my wrist. I’ll remember for the rest of my life the look of horror on my mother’s face when she saw it."],
    leaveLink: 'Leave this story', leaveHead: 'Leave this story?', leaveBody: (n, g) => 'This is final: you won’t be able to write in it again. Your passages stay in the story, signed with your pen name. ' + n + ' will be told, and can carry on with someone else.',
    leaveReasonQ: n => 'Any reason? Optional, and never shared with ' + n + '.', leaveReasons: ['I’m short on time', 'The story isn’t for me anymore', 'Other'], leaveStay: 'Stay', leaveCta: 'Leave the story',
    leftHead: 'Your pen steps away from this story.', leftBody: t => '“' + t + '” has left your stories in progress. You\u2019ll find it in your library, to read whenever you like. The other pen can carry on with someone else.', leftCta: 'Back to my stories',
    agreeEnd: 'Accept the ending', agreeEndRename: 'Agree, with another title', confirmEndHeading: 'End the story here?', confirmEndBody: t => 'Careful! This can\u2019t be undone! Once you accept the ending, the story moves to the library. You\u2019ll always have access to it, but neither of you will be able to change it.', confirmEndTitleHint: 'Change it if you like. Your co-author will be asked to agree to the new title.', proposeTitleEnd: 'Propose this title and end', confirmEndTitleLabel: n => 'Final title proposed by ' + n + ':', confirmEndTitleHintFor: n => 'Change it if you\u2019d like to propose another title to ' + n + '.', titleAskKicker: n => n + ' proposes a title', titleAskTitle: (n, t) => n + ' accepted the ending and proposes \u201C' + t + '\u201D', titleAskBody: 'The story is finished either way. Only the title is left to settle. And once chosen, it\u2019s sealed.', titleAskAccept: 'Accept', counterTitleCta: 'Propose another title', counterTitleHeading: 'Propose another title', counterTitleBody: n => cap(n) + ' will get your title and can accept it or propose yet another.', counterTitleSend: 'Send proposal', titleAskCounter: (n, t) => n + ' proposes \u201C' + t + '\u201D instead', toastCounterSent: (n, t) => '\u201C' + t + '\u201D sent. Over to ' + n + '.', titleAskKeep: t => 'Keep \u201C' + t + '\u201D', titleWaitNote: (n, t) => 'You proposed \u201C' + t + '\u201D. Waiting for ' + n + ' to agree.', toastTitleAccepted: t => 'Sealed as \u201C' + t + '\u201D.', toastTitleKept: t => 'The title stays \u201C' + t + '\u201D.', confirmEndCta: 'Yes, end it', afterEndKicker: 'The End', afterEndHead: 'Congratulations!', afterEndPre: 'Your story ', afterEndPost: ' is now in the library!', afterEndTitle: t => t + ' is finished.', afterEndBody: n => 'Nicely done. Keep the momentum going with ' + n + '?', afterEndSequel: (v, n) => 'Write Book ' + v + ' with ' + n, afterEndNew: n => 'Start another story with ' + n, afterEndLater: 'Maybe later', readStory: 'Go read the story \u2192', afterEndStats: (n, w, d) => w.toLocaleString('en-US') + ' words over ' + d + (d === 1 ? ' day' : ' days') + ' of writing!', nextKicker: 'What next', nextTitle: n => n + ' and you make a good team.', nextBody: 'Fancy a sequel, or a brand-new story?', shareHint: 'Friends can read it, no account needed. Both your names stay on it.', shareCta: 'Share the story with friends', shareCopy: 'Copy link', shareOr: 'or send via', shareMail: 'Email', shareSub: 'Send them this link and they can read it!', shareDone: 'Copied \u2713', shareCopied: 'Link copied! Send it to your friends so they can read your story ;)', toastShared: 'Reading link copied. Send it to whoever you like.', endTitleHeading: 'End with another title', endTitleBody: 'The story ends here and keeps this title for good.', keepWriting: 'Keep writing',
    titlePendingMine: n => n + ' proposes a final title', titlePendingTheirs: n => 'Waiting for ' + n + ' to approve the title', titleSentToast: n => 'Title sent to ' + n + '. The story joins the library once you agree.',
    titleLockNote: 'The title is sealed with the ending: a finished book keeps the name it ended with.', seriesTitleDialog: 'The series and this book', seriesLabel: 'Series title', nameThisSeries: 'Name this series\u2026', editSeriesTitle: 'Rename the series', toastSeriesTitle: 'Series renamed. Every book follows.', volumeLabel: 'Book title',
    nameThisStory: 'Name this story\u2026', defaultTitle: 'Default title', remove: 'Remove', dontName: 'Leave this chapter unnamed', chooseLater: 'Choose title later', optional: '(optional)', chapterHint: 'Your turn opens chapter 1.', chapterHintOpens: n => 'Your turn opens chapter ' + n + '.', chapterHintStarted: 'Everything written so far becomes Chapter 1, at the very top. Your turn opens Chapter 2.',
    newChapter: 'New chapter', createChapters: 'Create chapters', firstChapter: 'Chapter 1', nameThisChapter: 'Name this chapter\u2026 (optional)', nameThisChapterEdit: 'Name this chapter\u2026', nameItOne: 'Name it: \u201COne\u201D works fine',
    rescue10: 'Wake it & take the pen', rescueReopen: '',
    graceExpired: 'Time\u2019s up',
    claimTitle: n => cap(n) + '\u2019s turn ran out.',
    takePen: 'Take the pen back', takePenCta: 'Take the pen back \u2192',
    pen: {
      draft: 'Your draft', turnOf: n => cap(n) + '\u2019s turn',
      late: 'Your time is up', lateLine: n => 'You can still write and commit your part, but be quick: ' + cap(n) + ' can now decide to take the pen back!',
      asked: h => 'Only ' + h + ' left to commit your text', askedLine: (d, n) => 'You have until ' + d + ' to commit your part. Otherwise, the pen goes to ' + cap(n) + '!',
      over: 'The 48 hours are up', overLine: n => 'You can still commit your text, as long as ' + cap(n) + ' hasn\u2019t started writing. Be quick!',
      lost: n => 'It\u2019s ' + cap(n) + '\u2019s turn', lostLine: n => cap(n) + ' has taken the pen back and started writing, so it\u2019s their turn to commit. You\u2019ll be able to commit your text again when it\u2019s your turn.',
      offer: n => cap(n) + '\u2019s time is up', offerDraft: n => cap(n) + ' has started writing. If you decide to take the pen back, ' + cap(n) + ' will still have 48 hours to commit before it\u2019s your turn. If nothing is committed in time, it will be up to you to write what comes next.',
      offerNone: n => cap(n) + ' didn\u2019t write in time. You can take the pen back right now if you like.',
      confirm: 'Take the pen back?', confirmDraft: n => cap(n) + ' will still have 48 hours to commit their text. Otherwise, it will be up to you to write what comes next.',
      confirmNone: n => 'It will be your turn to write right away, and ' + cap(n) + ' will get an e-mail.', keepWaiting: 'Keep waiting',
      soon: h => 'The pen is yours in ' + h, soonLine: (n, d) => cap(n) + ' has until ' + d + ' to commit their text. Otherwise, it will be up to you to write what comes next. You\u2019ll get an e-mail either way.',
      lateEnd: n => cap(n) + ' is waiting for your answer', lateEndLine: n => cap(n) + ' proposes to end the story. You can still answer, but be quick: ' + cap(n) + ' can now decide to take the pen back!',
      askedEnd: h => 'Only ' + h + ' left to answer', askedEndLine: (d, n) => 'You have until ' + d + ' to answer ' + cap(n) + '\u2019s proposal to end the story. Otherwise, the pen goes to ' + cap(n) + '!',
      offerEnd: n => cap(n) + ' hasn\u2019t answered your proposal to end the story. You can keep waiting, or take the pen back and write on.',
      confirmDraftEnd: n => cap(n) + ' will still have 48 hours to answer. Otherwise, your proposal to end the story will be cancelled and it will be up to you to write what comes next.',
      confirmNoneEnd: n => 'Your proposal to end the story will be cancelled. It will be your turn to write right away, and ' + cap(n) + ' will get an e-mail.',
      soonEndLine: (n, d) => cap(n) + ' has until ' + d + ' to answer your proposal to end the story. Otherwise, it will be up to you to write what comes next. You\u2019ll get an e-mail either way.',
      answerFirst: n => 'Answer ' + cap(n) + '\u2019s proposal first',
      won: 'The pen is yours!', wonLine: n => cap(n) + ' didn\u2019t commit in time, but still can as long as you haven\u2019t started writing.',
      cardLate: 'you can still commit', cardSoon: h => 'the pen is yours in ' + h,
    },
    pauseHead: 'Pause', pauseHint: 'The clock stops, but the pen stays yours: you can keep working on your draft during the pause.', pauseAsk: 'For how long?', pauseCta: d => d ? 'Pause until ' + d : 'Pause', paused: 'Paused', pausedUntil: d => 'Paused until ' + d, untilDay: d => 'until ' + d,
    commitPause: 'This will end the pause.', pausedTheirs: n => cap(n) + ' paused the story. You\u2019ll get an e-mail as soon as it\u2019s your turn.',
    toastPaused: d => 'Paused until ' + d + '.', toastResumed: t => 'Off we go again: ' + t + ' to commit.', resumedEarly: n => cap(n) + ' resumed the story earlier than planned.',
    toastTookPen: per => 'The pen is yours. ' + cap(per) + ' on the clock.',
    newStory: 'New story', title: 'Title', optionalField: 'This field is optional', eachTurn: 'Each turn lasts', yourCoauthor: 'Your co-author', cancel: 'Cancel',
    pay10: 'Pay \u20AC1.99', price: '$10.00', visa: 'Visa ending 4242', change: 'Change', notNow: 'Not now', notYet: 'Not yet', commit: 'Commit',
    leaveBlank: 'Leave blank for just the number', save: 'Save', storySettings: 'Story settings', turnLength: 'Turn length', periodFixed: '\u00B7 set when the story began, and fixed for both of you', chapters: 'Chapters', nameChapters: 'Name the chapters', yourColor: 'Your color', done: 'Done',
    inviteFriend: 'Invite a friend', randomMatch: 'Random match', untitled: 'Untitled story', anonPen: 'Mr. X', yourFriend: 'your friend', untitledWith: (a, b) => 'With ' + a, yourMatch: 'your match', writeWith: 'I want to write with', newSub: 'You write the beginning of the story, they write the next part. Turn by turn, no going back.', withWho: 'Who would you like to write with?', nhFriend: 'A friend', nhStranger: 'A stranger', nhWho: 'You\u2019ll send your friend an invitation link.', nhWelcomeLine: 'You begin, your friend carries on, and nobody knows the ending.', nhFirstLine: 'With the friend of your choice', nhSoonTip: 'Matching with a stranger is coming soon.', nhSoonBadge: 'Soon', nhSoonText: 'Writing with a stranger isn\u2019t available yet. For now, Twist My Story is played between friends.', nhWhoFirst: 'You\u2019ll write this story with a friend. You\u2019ll send them an invitation link.', nhNewFriend: 'A new friend', nhByLink: 'A friend', nhAll: n => 'See the others', nhPickerTitle: 'Your past co-authors', nhViaLink: 'You\u2019ll get an invitation link to send your friend.', nhViaPast: n => n + ' will get your invitation directly.', nhStrangerIntro: 'We\u2019ll pair you at random with another writer. You\u2019ll only know their first name, and each of you gets a week per turn.', nhLangQ: 'Which language do you want to write in?', nhTitle: 'Story title', nhTitlePh: 'e.g. The Shipwreck', nhTitleLater: 'Choose the title later', nhSuHead: 'Create my account', appleLinked: 'Signed in with Apple', nhShHead: 'Invite your co-author', invLinkShort: 'Invite link', invClose: 'Close', nhShEdit: 'Edit the story', invLinkCopied: 'Link copied \u2713', nhShLead: 'Send this invitation link to the person you want to write with. They join as soon as they accept your invitation.', nhShGo: 'Start writing', nhShLater: 'You can also send it later, from the story.', nhShNote: 'You can start writing while you wait.', nhSuLead: 'Your story is ready. All that\u2019s left is to create your account.', nhTurn: 'Turn length', nhCtaLink: 'Create my story', nhCtaPast: n => 'Create my story', nhCtaStranger: 'Find my co-author', nhCtaWith: 'Create my story', nhFootStranger: 'We\u2019ll find you a co-author while you write.', nhFootFree: 'Your first story is on us.', nhFootPaid: '$10 per story, paid at the next step.', cardFriend: 'Write with a friend', cardStranger: 'Write with a stranger', descFriendCard: 'Someone you know, or a past co-author.', friendHow: 'Invite', sendTo: n => 'The invitation will land straight in ' + n + '\u2019s stories.', byLink: 'With a link to send', back: 'Back', descPast: 'Lands straight in their stories.', descFriend: 'You get a link to send them.', descStranger: 'Someone at random, in your language.', titleOpt: 'Story title', optTag: 'optional', titlePh: 'This field is optional', turnLbl: 'Time to write a chapter', clockPast: 'The clock starts once they accept.', clockFriend: 'The clock starts once your friend accepts.', clockStranger: 'Start writing now. The clock starts once you’re matched.', whichCoauthor: 'Which one?', seeInvite: 'See what they\u2019ll get \u2192', randomPeriod: p => p + ' \u00B7 fixed with a stranger', invitesHead: n => n > 1 ? 'Invitations' : 'Invitation', inviteTag: 'Invitation', inviteNewTag: 'Invitation to a new story', declineHeading: 'Decline the invitation?', declineBody: n => n + '\u2019s story will disappear from your stories.', acceptHeading: 'Ready to pick up the pen?', acceptBody: p => 'You\u2019ll have ' + p + ' to write what comes next. The clock starts as soon as you accept.', acceptHeadingBlank: n => 'Write with ' + n + '?', acceptBodyBlank: (n, g, p) => 'As soon as you accept, ' + n + ' has ' + (p === '1 week' ? 'a week' : p === '1 month' ? 'a month' : p) + ' to write the first turn. Then the pen is yours.', declineCta: 'Yes, decline', inboundLine: (n, g) => n + ' invites you to write a new story.', inboundSub: p => 'Each of you gets ' + p + ' per turn.', inviteFrom: n => n + ' invites you to write a new story.', inviteCh1Done: 'chapter 1 written', inviteRead: 'Read the opening \u2192', inviteSee: 'See the invitation \u2192', inviteAccept: 'Accept', withInvited: n => 'invitation sent to ' + n, withDeclined: n => n + ' declined', declinedNext: 'invite someone else', inviteSomeoneCta: 'Invite someone \u2192', inviteOtherCta: 'Invite someone else? \u2192', delStory: 'Delete this story', delHeading: 'Delete this story?', delBody: t => '\u201C' + t + '\u201D will disappear from your stories, along with anything written in it. This can\u2019t be undone.', delCta: 'Delete', acceptedKicker: 'Invitation accepted', joinedTitle: n => 'You\u2019re writing with ' + n, matchedLineAfter: (n, g, p) => n + ' takes the other pen and has ' + (p === '1 week' ? 'a week' : p === '1 month' ? 'a month' : p) + ' to write what comes next. You\u2019ll see their text as soon as it\u2019s committed.', rematchNote: (n, g) => n + ' never picked up the pen. We\u2019re finding you someone else. Your text stays exactly as it is.', cancelInvite: 'Cancel the invitation', cancelMatch: 'Cancel matching', cancelHeading: k => k === 'random' ? 'Cancel matching?' : 'Cancel the invitation?', cancelBody: (k, n) => k === 'random' ? 'The search stops. Your opening is kept, and you can invite someone else.' : k === 'link' ? 'The link will stop working. Your opening is kept, and you can invite someone else.' : n + ' will no longer be able to join this story. Your opening is kept, and you can invite someone else.', cancelCta: k => k === 'random' ? 'Cancel matching' : 'Cancel the invitation', keepInvite: 'Keep it', cancelledKicker: 'Invitation cancelled', cancelledTitle: 'Nobody is writing with you yet', cancelledLine: 'You cancelled the invitation', withCancelled: 'invitation cancelled', declinedLine: n => n + ' declined your invitation', declinedKept: 'Your opening is kept', declinesHead1: 'Invitation declined', declinesHeadN: 'Invitations declined', openCta2: 'Open \u2192', withInvitedWait: n => 'Waiting for ' + n + ' to accept', declinedBlank: 'Page still blank', declinedKicker: 'Invitation declined', declinedTitle: n => n + ' won\u2019t be joining this story', declinedBodyText: g => 'Your opening is kept: it\u2019s what your next co-author will read first. Who would you like to invite instead?', declinedBodyBlank: 'Who would you like to invite instead?', declPast: 'A past co-author', declLink: 'A new friend', declRandom: 'A stranger', toastReinvited: n => 'Invitation sent to ' + n + '.', toastRandomLaunched: 'Matching started. We\u2019ll find you a co-author.', reinvPastTitle: n => 'Invite ' + n + '?', reinvPastBody: (n, g, old) => n + ' will get the invitation at the top of their stories, with your opening. The clock starts when they accept.', reinvPastCta: 'Send invitation', reinvLinkTitle: 'Invite a new friend?', reinvLinkBody: old => 'You\u2019ll get a link to send. Whoever accepts it first takes the other pen and reads your opening.', reinvLinkCta: 'Create link', reinvRandomTitle: 'Write with a stranger?', reinvRandomBody: old => 'We\u2019ll find you a co-author. They\u2019ll read your opening, and their clock starts as soon as they join.', reinvRandomCta: 'Start matching', inviteSentLine: n => 'It shows up at the top of ' + n + '\u2019s stories. The clock starts when they accept the invitation.', inviteDeclinedLine: n => n + ' declined this one. No hard feelings. You can send an open link instead.', seeInviteOf: n => 'See ' + n + '\u2019s invitation \u2192', reinviteByLink: 'Invite someone by link', joinHeadingKnown: (me, n) => me + ', ' + n + ' wants to write with you again', joinHeadingNew: (me, n) => me + ', ' + n + ' is asking you to write a story together', joinNoteKnown: 'Nothing to set up: you\u2019re already signed in.', signupKicker: 'Last step', signupTitle: 'Create your account to take the pen', signupLead: n => '', signupGoogle: 'Continue with Google', signupApple: 'Continue with Apple', signupOr: 'or', signupName: 'Your name as a writer', signupNamePh: 'e.g. L\u00E9a', signupEmail: 'Email', signupEmailPh: 'you@example.com', signupCta: 'Create my account & join', signupBack: '\u2190 Back', signupHave: 'Already have an account?', signupLogin: 'Sign in', joinBack: '\u2190 Back to the story', joinPreviewLbl: 'Prototype \u00B7 preview as:', joinModeOpen: 'Invitation', joinModeTaken: 'Link already used',
    netErr: 'Something went wrong. Check your connection and try again.', inviteMissing: 'This invitation link doesn\u2019t work anymore.', storyMissing: 'This story can\u2019t be found.', checkEmail: e => 'Almost there: click the link we just sent to ' + e + ' to confirm your account.', resetDone: 'Choose your new password below.',
    welcome: { back: 'Back', errEmailTaken: 'This e-mail already has an account. Sign in instead.', errFirst: 'Enter your first name.', errEmail: 'Enter your e-mail.', errEmailBad: 'This e-mail doesn\u2019t look right.', nameHead: 'How will you sign?', nameLead: 'This is the first name your co-authors will see.', nameGo: 'Continue', loginHead: 'Welcome', loginLead: 'Your stories are right where you left them.', phPassword: 'Password', pwMin: '8 characters minimum', pwMinErr: 'Your password has at least 8 characters.', errPw: 'Enter your password.', errLogin: 'Wrong e-mail or password.', errTooMany: 'Too many attempts. Try again in a few minutes.', showPw: 'Show password', hidePw: 'Hide password', forgot: 'Forgot your password?', resetSentPre: 'A link to choose a new password is on its way to ', resetHint: 'It\u2019s valid for 1 hour. Check your spam folder too.', backToLogin: 'Back to sign in', resend: 'Resend the link', resent: 'Link sent again', otherEmail: 'Use another address', noAccount: 'No account yet?', createAccount: 'Start your first story', kicker: 'A novel for four hands', start: 'Start writing', have: 'I already have an account', login: 'Sign in', line1: 'Taking turns,', line2: 'you write what happens next.', question: 'Who knows where it might take you?', exLabel: 'An example story', exTitle: 'The Roommate', withJulie: 'with Julie, your friend', you: 'you', perWeek: '1 week per turn', chapter: 'Chapter 1', chTitle: 'The Lease', d1: 'Sep 2', d2: 'Sep 5', d3: 'yesterday', today: 'today',
      p1: 'The rent was absurdly low, the flat full of light, and the listing set only one condition: never go into the back bedroom. Emma signed that same evening.',
      p2: 'Her roommate, Hugo, was perfect. Quiet, funny, he left croissants on the table every morning. She hardly ever saw him, but in the evenings she could hear him laughing behind the back door.',
      p3: 'One Thursday, the door was ajar. Emma couldn\u2019t help herself. On the desk lay an open notebook, and at the top of the page, in Hugo\u2019s handwriting: \u201CDay 41. She still suspects nothing.\u201D',
      placeholder: 'Your turn to write what happens next!', send: 'Commit', sentTitle: 'Nice twist.', sentBody: 'Create your account to start your own story, with a friend.', google: 'Continue with Google', email: 'With my email', rewrite: 'Rewrite',
      closeQ: 'And you, what would your first line be?', closeCta: 'Start your own story', closeWith: 'With a friend, four hands on one page.', legal: 'Legal notice', terms: 'Terms of use', privacy: 'Privacy & cookies', signupLead: 'Next, you invite a friend to write with you.', signupCta: 'Create my account', firstStory: 'Your four-handed story', stepStory: 'Your story', stepAccount: 'Your account', stepLine: 'The first line', signupHead: 'Who holds the pen?', phFirst: 'First name', phLast: 'Last name', phEmail: 'Email', apple: 'Continue with Apple', agree: 'By continuing, you accept the', agreeAnd: 'and the', privacyPolicy: 'privacy policy', withFriendR: 'With a friend', withStrangerR: 'With a stranger', withR: n => 'With ' + n, handOff: 'Julie\u2019s turn to write what happens next', signupLeadNew: 'Your story is ready. Create your account to write the first line.', word: 'word', words: 'words' },
    joinKicker: 'Invitation', joinHeading: n => n + ' is asking you to write a story together', joinNoWords: 'Not a word yet', joinExcerptLbl: n => 'What ' + n + ' wrote', joinBlank: n => n + ' hasn\u2019t started yet. The first turn is on its way.',
    joinRules: ['You take turns, one chapter each.', 'What\u2019s written stays: no rewriting the other.', 'Your clock only starts once you accept.'],
    joinAccept: 'Accept the invitation', joinDecline: 'Decline', joinNote: 'Free. A first name, an e-mail, and the pen is yours.', joinHowTitle: 'How it works', joinHowShort: (n, per) => 'Taking turns, you each write what happens next. Each time, you have ' + (per === '1 week' ? 'a week' : per === '1 month' ? 'a month' : per) + ' to commit your text. Little by little, the story takes shape. Who knows where it might take you?', joinExShow: 'See an example', joinHowGeneric: 'Taking turns, you each write what happens next. Little by little, the story takes shape. Who knows where it might take you?', joinExA: 'Julie', joinExB: 'Thomas', joinExKicker: 'Thomas\u2019s turn', joinExPh: 'Over to Thomas to write what happens next\u2026', joinExHide: 'Hide the example', joinHow: (n, per, started) => [['You take turns', started ? n + ' wrote the opening. You write what comes next, then ' + n + ' picks it up, and so on.' : n + ' writes the opening. Then it\u2019s your turn, then ' + n + '\u2019s, and so on.'], [per + ' per turn', 'Write whenever you like within that time. Your clock only starts once you accept.'], ['No rewriting the other', 'You can\u2019t change what ' + n + ' wrote, but you can surprise, twist, take the story elsewhere. That\u2019s the game.']], joinNoThanks: 'No thanks', joinReady: n => 'Take up the pen with ' + n + '?', joinCtaWrite: 'Write what comes next', joinCtaAccept: 'Accept the invitation', joinYourTurn: n => 'Your turn to write what happens next!', joinSignupCta: 'Take the pen',
    joinTakenTitle: 'This pen is already taken', joinTakenBody: n => 'Someone accepted this invitation before you and is now writing with ' + n + '. Would you like to start a story of your own?', joinTakenCta: 'Start my own story', clockOnJoin: 'No clock yet: it starts when your co-author accepts', clockOnJoinG: () => "".concat('No clock yet: it starts when your co-author accepts'), noClock: 'no clock yet', orCode: 'Or give them this code to type at twistmystory.app/join.', copyCode: 'Copy code', optPast: 'A past co-author', optFriend: 'A friend', optStranger: 'A stranger', pastCoauthors: 'Past co-authors', pairHintPast: n => n ? 'Straight to ' + n + '. No link to send. The story lands in their list.' : 'Pick someone you’ve already written with.', inviteTo: 'Email or username', inviteToPh: '(optional)', pairHintInviteTo: n => 'Only ' + n + ' can take the other pen. The link won’t work for anyone else.', langLbl: 'Language', genreLbl: 'Genre', anyOpt: 'Any', langs: { fr: 'French', en: 'English' }, genres: { mystery: 'Mystery', fantasy: 'Fantasy', scifi: 'Sci-fi', romance: 'Romance', humor: 'Humor', poetry: 'Poetry' },
    periods: { 3: '3 days', 7: '1 week', 14: '2 weeks', 30: '1 month' }, periodFallback: d => d + ' days',
    units: { d: 'd', h: 'h', m: 'm', s: 's' }, leftPrefix: 'Left', outOfTime: 'out of time', day: 'day', hour: 'hour', minute: 'minute', pluralS: 's',
    numWord: n => n < 20 ? ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'][n] : n < 100 ? ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'][Math.floor(n / 10)] + (n % 10 ? '-' + ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n % 10] : '') : String(n),
    coauthorLower: 'your co-author', withStranger: 'with a stranger, still matching', withLink: 'with whoever takes the link', withName: n => 'with ' + n, withPre: 'with ',
    perTurn: p => p + ' a turn', wordsCount: n => n.toLocaleString('en-US') + ' words', chapterN: n => 'Chapter ' + n,
    yourTurn: 'Your turn', writeBeginning: 'Write the beginning of the story', theirTurn: n => n + '\u2019s turn', toCommit: t => t + ' to commit', leftBig: t => t + ' left',
    waitPending: 'Nobody has picked up the other pen yet. Share the link, then go make tea.',
    waitInviteKicker: 'Invitation pending', waitInviteTitle: n => 'Waiting for ' + n + '\u2019s answer', waitInviteTitleLink: 'Waiting for your co-author', waitInviteLine: (n, p) => 'Your turn is committed. ' + n + ' has been invited to take the other pen. The ' + p + ' clock only starts once they accept.', waitInviteLineLink: p => 'Your turn is committed. Whoever accepts the invitation takes the other pen. The ' + p + ' clock only starts then.',
    waitLine: n => n + ' has the pen. You\u2019ll see every word the moment they commit, and not one before.',
    waitProposalNote: n => 'Your last turn carried a proposal to end. ' + cap(n) + ' can agree, or write on.',
    exploreLine: 'No rush: your story is created, you can come back and write whenever you like.', exploreCta: 'Explore your space \u2192',
    invCardKicker: 'Invitation', invCardTitle: 'Send this link to your co-author', linkCopiedLbl: 'Link copied', copyShort: 'Copy', copiedShort: 'Copied \u2713', invCardLineAfter: p => 'Send this link to the person you want to write with so they can join you!', invCardLine: (p, n) => 'Once the invitation is accepted, you have ' + (p === '1 week' ? 'a week' : p === '1 month' ? 'a month' : p) + ' to write the beginning. ' + cap(n) + ' sees nothing until you commit.', invLaterLine: 'Invite whenever you like: the clock only starts once they accept.', withdrawProposal: 'Withdraw ending proposal', proposeEnd: 'Propose to end', proposeCheck: 'Propose this turn ends the story',
    proposalNote: (n, p) => cap(n) + ' will get the ending proposal with your text. The story\u2019s current title will be proposed as the final title.',
    pron: { f: 'She', m: 'He', x: 'They' },
    commitLabel: 'Commit your turn', replyHint: (n, per) => 'It\u2019s up to you to write what happens next. Once committed, ' + n + ' receives it and has ' + (per === '1 week' ? 'a week' : per === '1 month' ? 'a month' : per) + ' to write what comes next. Then, the pen comes back to you, and so on.', firstHint: (n, per, p) => 'You write the beginning. Then ' + n + ' has ' + (per === '1 week' ? 'a week' : per === '1 month' ? 'a month' : per) + ' to write what comes next, then the pen comes back to you.', placeholderFirst: 'This is where your story begins, over to you!', placeholderNext: n => 'Pick up where ' + n + ' left off\u2026',
    respondKicker: n => n + ' proposes the end', respondTitle: (n, t) => n + ' proposes the story ends here.', respondBody: 'You can accept the ending or write on. When you accept, you can also propose another title.',
    endedKicker: d => 'Ended ' + d,
    sequelKicker: 'What next', volume: v => 'Book ' + v,
    sequelTitle: 'An ending stays an ending.',
    sequelLine: n => 'A closed story does not reopen. But nothing stops a sequel. A new book opens with ' + cap(n) + ', the pen is yours, and both texts stay linked in the library.',
    sequelCta: v => 'Write ' + v, proposeSequel: (n, v) => 'Ask ' + n + ' to write ' + v + '?', sequelOpenCta: v => 'Go to ' + v + ' \u2192', prevOpenCta: v => '\u2190 Go to ' + v,
    sequelOfLine: t => 'Sequel to \u201C' + t + '\u201D',
    seriesTag: 'Series', seriesSub: (n, w) => n + (n === 1 ? ' book \u00B7 ' : ' books \u00B7 ') + w, seriesCta: 'Open the series \u2192', seriesLast: d => 'Latest book \u00B7 ' + d, seriesLead: n => 'Read in order, or not. Each book ends where it ends.', seriesOf: (t, v) => t + ' \u00B7 ' + v, seriesWriting: 'Being written',
    toastSequel: v => v + ' opened. Blank page waiting, and the first story stays exactly as it was.',
    endedLine: (n, total) => 'Both of you called it. ' + n + ' turns, ' + total + ' words, zero take-backs.',
    turnsCount: w => w + ' turns', theEnd: d => 'The End, ' + d, ranOutYours: 'your turn ran out', ranOutTheirs: n => n + '\u2019s turn ran out',
    proposesEnd: n => n + ' proposes the end', toAnswer: t => t + ' to answer', chapterAwaits: w => 'chapter ' + w + ' awaits', remain: t => t + ' remain', theirTurnLow: n => cap(n) + '\u2019s turn', isWriting: n => cap(n) + ' is writing\u2026', youProposed: 'you proposed the end',
    reopened: (mine, n, per) => 'Reopened. ' + (mine ? 'Your' : cap(n) + '\u2019s') + ' turn, ' + per + ' on the clock.',
    rescued: (mine, n, per) => 'Rescued. ' + (mine ? 'You get' : cap(n) + ' gets') + ' a fresh ' + per + '.',
    priceFree: 'Your first story is on us. After that, \u20AC1.99 a story.', pricePaid: '\u20AC1.99 for one story of any length.',
    toolItalic: 'Italic', chapterMark: 'New chapter', chapterAddLbl: 'Start a new chapter?', chapterAddShort: 'New chapter?', chapterFirstLbl: 'Open chapter 1?', titleHintLine: 'To change the story’s title, click the pencil at the top right.', privateLine: n => cap(n) + ' sees nothing until you commit.', sealKicker: 'Turn committed', sealTitle: n => 'The pen passes to ' + n, sealSub: (n, per) => cap(n) + ' has ' + per + ' to write what comes next.', sealSubWait: 'Your text is waiting for your co-author.', propOnLabel: 'Ending proposed', proposalShort: n => cap(n) + ' gets it with your text. The current title will be proposed as the final one.', propUndo: 'Undo', chapterTitlePh: 'E.g. The back bedroom', toolIndent: 'New paragraph', writeCta: 'Write on \u2192', answerCta: 'Answer \u2192', readCta: 'Read \u2192', leftTag: 'you left it', leftOn: d => 'Left on ' + d,
    allPens: 'Every pen is in your hand right now.', seeEvery: 'You will see every word the moment they commit, and not one before.',
    restLabel: n => 'Ended \u00B7 ' + n + (n === 1 ? ' story' : ' stories') + ' \u2192',
    libraryLabel: n => 'Library \u00B7 ' + n + (n === 1 ? ' finished story' : ' finished stories') + ' \u2192',
    draftStatus: (w, sv) => w + (w === 1 ? ' word' : ' words') + (sv === 'saving' ? ' \u00B7 saving\u2026' : sv === 'saved' ? ' \u00B7 draft saved' : ''),
    toastProposalOn: n => 'Noted. Commit your chapter and ' + cap(n) + ' gets the proposal with it.', toastProposalOff: 'Proposal withdrawn. The story goes on.',
    toastCommitted: (tick, later, ch, n, per) => 'Committed' + (tick ? ' as a new chapter' : later ? ' as a new chapter, title to come' : ch ? ' under \u201C' + ch + '\u201D' : '') + '. ' + cap(n) + '\u2019s ' + per + ' starts now.',
    toastTheEnd: 'The End. Nicely done, both of you.', toastLapsed: 'Proposal lapsed. The pen is yours.', toastPeriod: l => 'Turns are ' + l + ' now. The clock adjusted with it.',
    toastCopied: 'Link copied. Send it to someone with opinions.', shareShort: 'Share', sqKicker: t => 'Sequel to \u201C' + t + '\u201D', sqCta: n => 'Ask ' + n, sqFoot: n => n + ' gets the invitation. The blank page is yours in the meantime. The clock starts when they accept.', shareEndHead: 'Worth reading? Pass it on.', shareClose: 'Close', toastRenamed: 'Chapter renamed.', toastCleared: 'Title cleared. Just the number now.',
    pairHintInvite: 'You get a link on the story page. Whoever accepts the invitation takes the other pen. Start the story whenever you like. The clock only starts once they accept.', pairHintRandom: 'You\u2019re paired with the next person who asks for a stranger in your language. If someone\u2019s already waiting, you join them straight away. Could be anyone. That\u2019s the fun.',
    priceTagFree: 'Your free story', priceTagPaid: '\u20AC1.99 \u00B7 one story of any length', ctaFree: 'Start writing', ctaPaid: 'Pay \u20AC1.99 & start',
    arrivalOk: 'Let\u2019s go!', invGotIt: 'Got it!', vfStart: 'Write a story together', vfWithSub: 'You\u2019ll take turns, one chapter at a time.', vfSkip: 'I don\u2019t know yet', vfCommit: () => 'Commit', vfWithTitle: n => 'With ' + n, vfArrHead: 'Welcome!', vfArrNote: n => 'Write the beginning of your story here and commit it. You\u2019ll then get the link to invite ' + (n || 'your co-author') + '.', vfValSub: n => 'Two quick questions before you send it to ' + (n || 'your co-author') + '.', vfSuHead: 'Just one more step!', vfSuLead: () => 'You\u2019ll be able to keep your story and get an e-mail every time it\u2019s your turn to write.', vfBackText: 'Back to my text', vfBuyHead: 'New story', vfBuyGoWord: 'Create my story for', vfBuyPrice: '\u20AC1.99', vfBuyItem: '', vfBuyNote: '\u20AC1.99, just once, for the whole story, however long it runs.', vfBuyGo: 'Start for \u20AC1.99', vfSureHead: 'Are you sure you want to pay?', vfSureBody: '', vfSureYes: 'Yes, pay \u20AC1.99', vfSureYesWord: 'Yes, pay', vfSureNo: 'Cancel', vfWhoHead: 'Who would you like to write with?', vfWhoNewLabel: 'New friend', vfWhoNamePh: 'Your friend\u2019s first name', vfWhoPastSub: 'Written together before', vfWhoGo: 'Create my story', vfBuyToast: 'Payment confirmed. The blank page awaits!', shareSubLive: 'Send them this link: they can follow the story as it\u2019s being written!', shareOngoing: 'This story is still being written: the link always shows the latest committed passages and updates by itself.', readToBeCont: 'To be continued\u2026', readTurnLine: n => 'It\u2019s ' + n + '\u2019s turn to write what happens next.', readComeBack: 'Come back soon to read what happens next!', readToBeContSub: 'This story is being written right now. Come back soon to read what happens next!', vfBackWelcome: '\u2190 Home', vfInvHead: n => 'Invite ' + n, vfInvLead: n => 'Send this link to ' + n + ': it lets them join your story and write what comes next.', vfHint: () => 'Your text saves automatically on this device.', vfValHead: () => 'Final settings', vfTitlePh2: 'The letter never sent', vfTitleQ: 'Do you already have a title in mind?', vfTitleLaterQ: 'I\u2019ll choose it later', vfTitleLabel: 'Your story\u2019s title', vfTitlePh: 'The title of your story', vfTitleNote: 'Optional: you can choose or change it later.', vfPerLabel: 'How long will each of you have to write what comes next?', vfPerNote: 'When it\u2019s their turn, each of you has this long to write the next part. We\u2019ll send a reminder before time runs out.', vfValGo: 'Continue', arrivalNoteJoin: (n, g) => n + ' invited you to write a story together. It\u2019s saved in My stories. You can come back to it anytime!', arrivalHead: n => 'Welcome, ' + n + '!', arrivalNote: 'Your story is created and saved in My stories. You can come back to it anytime!', arrivalNoteVF: p => 'Write your first chapter here, at your own pace: it saves automatically.\nWhen it\u2019s ready, click \u201CCommit your turn\u201D. Your co-author then takes over and writes what comes next.\nYou each have ' + p + ' to write your turn.', toastFree: 'The blank page awaits.', toastPaid: 'Paid. The blank page awaits.',
    payItemRescue: t => 'Rescue \u00B7 ' + t, payItemNew: 'One story \u00B7 as many chapters as it takes',
    payNoteReopen: 'Reopens the story for another round. The pen goes to whoever didn\u2019t write last.', payNoteWake: 'Wakes the story up, hands you the pen and restarts the clock.',
    payNoteNew: 'One payment, one story, no matter how long it runs, two weeks or five months. Your co-author pays nothing.',
    payItemSub: 'Host\u2019s pen \u00B7 monthly', payItemPass: 'One-story pass \u00B7 any length',
    payNoteSub: 'Open as many stories as you can keep up with, for as long as they run. Everyone you invite writes for free. Cancel any month. Stories already under way are always finishable.',
    payNotePass: 'One story, however long it runs, with no subscription. Your co-author pays nothing.',
    priceSub: '€2.99', paySubTitle: 'Subscribe', subscribe: 'Subscribe', takePass: 'Take a pass', currentPlan: 'In use',
    toastSub: 'Host\u2019s pen in hand. Invite whoever you like. They pay nothing.', toastPass: 'Pass in hand. Your next story is covered, however long it runs.',
    // Notebook shared by the two authors (Notebook.jsx).
    book: { title: 'Shared notebook', off: n => 'A page of notes for two, outside the story: characters, places, ideas\u2026' + (n ? ' It opens for ' + n + ' too.' : '') + ' None of it appears in the story.', on: 'If you turn it off, it only disappears for you. Your notes will come back untouched when you turn it on again.', tipMine: n => 'Your notebook is here. ' + n + ' can see it too.', tipTheirs: n => n + ' opened a notebook for the two of you: characters, places, ideas\u2026', gotIt: 'Got it', fresh: 'Something new', back: 'Back to the story', trash: 'Recently deleted', daysLeft: n => n === 1 ? '1 day left' : n + ' days left', restore: 'Recover', pages: 'Notebook pages', page: 'Notebook page', add: '+ Page', untitled: 'Untitled', name: 'Page name', placeholder: 'Write here\u2026', delPage: 'Delete the page', delAsk: 'Delete this page?', delBody: t => '\u201C' + t + '\u201D will disappear for both of you. You can recover it for 30 days.', del: 'Delete', cancel: 'Cancel', close: 'Close', deletedBy: (n, t) => n + ' deleted the page \u201C' + t + '\u201D.', tools: 'Formatting', tSize: 'Text size', tBold: 'Bold', tItalic: 'Italic', tUnder: 'Underline', tCenter: 'Centre', tList: 'List', tImage: 'Image', tUndo: 'Undo', tRedo: 'Redo', kBold: 'B', kUnder: 'U', sizes: ['Small', 'Normal', 'Large', 'Very large'], imgOff: 'Remove the image', imgAlt: n => 'Image added by ' + n, imgAdding: 'Adding the image\u2026', imgBad: 'This image can\u2019t be read. Try a JPG or PNG photo.', imgFull: 'The image wasn\u2019t added. A notebook holds 20 images at most.', notSaved: 'Your latest notes aren\u2019t saved yet. Check your connection.', loadErr: 'This page couldn\u2019t be opened.', retry: 'Try again', netErr: 'Something went wrong. Try again.' },
    // Notes between the two authors (Notes.jsx).
    notes: { open: n => 'Notes with ' + n, unread: n => n === 1 ? '1 unread' : n + ' unread', slip: n => '+ Slip ' + n + ' a note', add: n => '+ New note for ' + n, field: n => 'A note for ' + n, placeholder: 'Write your note here\u2026', remove: 'Remove the note', send: 'Send', cancel: 'Cancel', edit: 'Edit', save: 'Save', delete: 'Delete', deleteAsk: 'Delete this note?', keep: 'No', tooLate: n => n + ' has just read this note: it can\u2019t be changed any more.', netErr: 'Something went wrong. Please try again.', close: 'Close', prev: 'Previous note', next: 'Next note', pos: (i, n) => i + ' of ' + n, fresh: 'New', left: n => n + (n === 1 ? ' character left' : ' characters left'), full: 'Limit reached', sent: n => 'Note sent to ' + n + '.', failed: 'Your note didn\u2019t go through. Please try again.', tip: n => 'A little something to tell ' + n + ', outside the story? It\u2019s right here.', gotIt: 'Got it', now: 'just now', today: 'today', yesterday: 'yesterday', daysAgo: n => n + ' days ago' },
    commitTitle: 'Commit your turn?', commitOpens: (n, nm) => 'This turn opens chapter ' + n + (nm ? ': \u201C' + nm + '\u201D.' : ', untitled for now.'), commitOpensPlain: n => 'This turn opens chapter ' + n + '.', commitBody: (n, per) => cap(n) + ' gets your text immediately and has ' + per + ' to answer it.', commitBodyAwait: (n, per) => cap(n) + ' hasn\u2019t accepted the invitation yet: they\u2019ll read your text when they do, and their ' + per + ' starts then.', commitBodyRandom: () => 'We\u2019re still looking for your co-author; their clock starts once they join.', retouchTip: 'Edit?', retouchTitle: 'Edit your passage', toastRetouched: 'Passage updated.', toastCommittedAwait: n => 'Committed. ' + cap(n) + ' will read it when they accept the invitation, no clock until then.',
    swatchTaken: n => n + '\u2019s', inkTheirs: n => n + '\u2019s color, unavailable', swatchTitle: (n, c) => n + ' already writes in ' + c,
    colors: { rose: 'Red', terracotta: 'Orange', amber: 'Indigo', sage: 'Green', teal: 'Turquoise', sky: 'Blue', blurple: 'Violet', plum: 'Pink' }, shadeNames: ['', 'dark'], inkPreview: 'Once upon a time…',
  },
  fr: {
    contents: 'Sommaire', tocTitle: 'Chap.',
    accountMenu: 'Menu du compte', yourPenIs: 'votre plume', menuStories: 'Mes histoires', menuArchive: 'Biblioth\u00E8que', menuPlans: 'Tarifs',
    plansTitle: 'Tarifs', plansLead: 'On ne vous facture ni le mot, ni le chapitre, ni le mois d\u2019\u00E9criture. Ce qui se paie, c\u2019est le droit d\u2019ouvrir des histoires. Le reste vous appartient, aussi longtemps qu\u2019il le faudra.',
    p1Kicker: 'Pour commencer', p1Price: 'Offerte', p1Per: '', p1Title: 'La premi\u00E8re histoire', p1Body: 'Une histoire enti\u00E8re, aussi longue qu\u2019il le faut. Pas un essai coup\u00E9 au chapitre trois.', p1Note: '',
    p2Kicker: 'Recommand\u00E9', p2Price: '2,99 €', p2Per: '/ mois', p2Title: 'Plume d\u2019h\u00F4te', p2Body: 'Ouvrez autant d\u2019histoires que vous pouvez en tenir. Qui vous invitez ne paie jamais rien\u00A0: ni l\u2019histoire, ni un r\u00E9veil. R\u00E9siliable chaque mois.', p2Note: '36 $ par an',
    p3Kicker: 'Sans engagement', p3Price: '10 $', p3Per: 'une fois', p3Title: 'Pass une histoire', p3Body: 'Une histoire, quelle que soit sa dur\u00E9e. Deux semaines ou cinq mois, m\u00EAme prix, sans abonnement.', p3Note: '',
    plansFoot: 'Si l\u2019abonnement s\u2019arr\u00EAte, vous terminez et relisez toujours les histoires en cours. Seule l\u2019ouverture de nouvelles histoires s\u2019interrompt. Personne ne paiera jamais pour rendre une fin \u00E0 son coauteur.',
    menuAccount: 'Mon compte', subPage: { kicker: 'Une histoire à la fois, gratuitement', title: 'Une histoire à la fois', body: t => 'Gratuitement, vous écrivez une histoire à la fois. Terminez ' + (t ? '\u00AB\u00A0' + t + '\u00A0\u00BB' : 'celle en cours') + ' pour en commencer une nouvelle.', or: 'ou', plan: 'Plume illimitée', price: '2,99\u00A0\u20AC', per: '/ mois', b1: 'Autant d\u2019histoires en parallèle que vous voulez', b2: 'Vos coauteurs ne paient jamais', b3: 'Sans engagement, résiliable à tout moment', head: 'Envie d\u2019écrire plusieurs histoires en parallèle\u00A0?', free: 'La version gratuite ne permet pas d\u2019inviter quelqu\u2019un tant que vous avez déjà une histoire en cours.', cta: 'S\u2019abonner', later: 'Pas maintenant', loc: 'fr-FR', confHead: 'Confirmer votre achat', confPlan: 'Plume illimitée', confPer: '2,99\u00A0\u20AC par mois, sans engagement', confCta: 'S\u2019abonner', confCancel: 'Annuler', soonHead: 'Bientôt disponible\u00A0!', soonBody: 'L\u2019abonnement n\u2019est pas encore ouvert, mais il arrive bientôt\u00A0!', soonNotify: 'Me prévenir dès qu\u2019il est disponible', soonOk: 'Compris', soonToast: 'C\u2019est noté, nous vous préviendrons\u00A0!', payHead: 'Plume illimitée', payPer: '2,99\u00A0\u20AC par mois, sans engagement', cardNum: 'Numéro de carte', cardExp: 'Expiration', cardCvc: 'CVC', cardName: 'Nom sur la carte', cardInfo: 'Informations de la carte', today: 'À payer aujourd\u2019hui', secureShort: 'Paiement sécurisé', redirHead: 'Redirection vers le paiement sécurisé', redirBody: 'Vous allez être redirigé vers notre partenaire de paiement, puis ramené ici une fois l\u2019abonnement validé.', payCta: 'S\u2019abonner', cardErr: 'Vérifiez les informations de la carte.', paying: 'Paiement en cours\u2026', secure: 'Renouvellement automatique chaque mois. Résiliable à tout moment depuis Mon compte.', back: '\u2190 Retour', welcome: 'Bienvenue dans la plume illimitée\u00A0!', acHead: 'Abonnement', freeName: 'Version gratuite', freeDesc: 'Une histoire à la fois. La version gratuite ne permet pas d\u2019inviter quelqu\u2019un tant que vous avez déjà une histoire en cours.', upgrade: 'Passer à la plume illimitée', activeDesc: d => '2,99\u00A0\u20AC par mois · prochain prélèvement le ' + d, unsub: 'Se désabonner', unsubQ: d => 'Vous gardez la plume illimitée jusqu\u2019au ' + d + '. Ensuite, vos histoires en cours continuent normalement\u00A0; pour en commencer une nouvelle, il faudra d\u2019abord terminer celles-ci.', unsubYes: 'Confirmer', keep: 'Garder mon abonnement', endsDesc: d => 'Résilié · actif jusqu\u2019au ' + d, resume: 'Réactiver', unsubDone: 'Abonnement résilié', resumed: 'Abonnement réactivé' },
    acct: { title: 'Mon compte', delLink: 'Supprimer mon compte', delHead: 'Supprimer mon compte\u00A0?', delBody: 'Vos informations seront effacées. Les passages que vous avez déjà validés restent dans les histoires de vos coauteurs, signés \u00AB\u00A0Ancien auteur\u00A0\u00BB.', delCheck: 'J\u2019ai compris, c\u2019est définitif.', delCta: 'Supprimer définitivement', delCancel: 'Annuler', delBusy: 'Suppression\u2026', delDone: 'Votre compte a été supprimé.', ntHead: 'Notifications', ntRem: 'Rappels avant la fin du délai', ntRemDesc: 'Un petit mot 2\u00A0jours avant la fin de votre tour (1\u00A0jour pour les tours de 3\u00A0jours).', ntAlways: 'Quoi que vous choisissiez, vous serez toujours prévenu quand c\u2019est à vous d\u2019écrire, quand votre coauteur vous attend et quand une histoire se termine.', ntOn: 'Rappels activés.', ntOff: 'Rappels désactivés.', infoHead: 'Vos informations', lastPh: 'Non renseigné', edit: 'Modifier les informations', first: 'Prénom', last: 'Nom (facultatif)', email: 'E-mail', save: 'Enregistrer', emailNote: 'Un lien de confirmation partira vers la nouvelle adresse. Le changement s\u2019applique dès que vous cliquez dessus.', pwHead: 'Mot de passe', viaText: w => 'Vous vous connectez avec ' + w + '. Pas de mot de passe à gérer ici\u00A0: tout passe par votre compte ' + w + '.', pwLast: '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022 \u00B7 modifié il y a 3 mois', pwChange: 'Changer mon mot de passe', pwCurrent: 'Mot de passe actuel', pwNew: 'Nouveau mot de passe', pwSave: 'Mettre à jour', pwForgotPre: 'Vous avez oublié l\u2019actuel\u00A0? ', pwForgotLink: 'Recevoir un lien par e-mail', errCur: 'Saisissez votre mot de passe actuel.', errNew: 'Le nouveau mot de passe doit faire au moins 8 caractères.', toastSaved: 'Informations enregistrées.', toastEmail: n => 'Informations enregistrées. Un lien de confirmation part vers ' + n + '.', toastPw: 'Mot de passe mis à jour.', toastReset: n => 'Un lien de réinitialisation part vers ' + n + '.' }, menuSignOut: 'Se déconnecter', toastAccount: 'Les réglages du compte ne sont pas branchés dans ce prototype.', toastSignOut: 'Déconnectée. Dans un prototype, il n\u2019y a rien où se reconnecter.',
    langLabel: 'FR', switchLang: 'Switch to English', locale: 'fr-FR', partnerView: 'Vue partenaire', partner: 'Partenaire',
    myStories: 'Mes histoires', emptyHead: 'Votre étagère est vide.', emptyLead: 'Une première ligne, et tout commence.', emptyCta: 'Commencer une histoire', beginNew: 'Commencer une nouvelle histoire \u2192', beginNewShort: 'Nouvelle histoire', tagline: 'Deux plumes, une histoire, sans retour en arrière.', yourPen: '\u00C0 vous d\u2019\u00E9crire la suite\u00A0!', theirPen: 'Chez l\u2019autre plume',
    library: 'Biblioth\u00E8que', tenReopen: '',
    noMine: 'Rien ne vous attend. Profitez-en tant que ça dure.', backHome: '\u2190 Mes histoires', backLibrary: '\u2190 Biblioth\u00E8que', tenDollars: '',
    editSettings: 'Réglages', colorBtn: 'Couleur', qrShow: 'Afficher le QR code', qrShort: 'QR code', qrHide: 'Cacher le QR code', qrScan: 'Scannez avec votre téléphone', qrFriends: 'Faites scanner ce code à vos amis', qrCoauthor: 'Faites scanner ce code à votre coauteur', shrSend: 'Envoyer l’histoire', colorHead: 'Votre couleur', close: 'Fermer', turnsHead: 'Durée des tours', perPropose: n => 'Proposer à ' + cap(n), perSent: per => cap(per) + (/^1 semaine/.test(per) ? ' proposée' : /semaines/.test(per) ? ' proposées' : /jours/.test(per) ? ' proposés' : ' proposé'), perWait: n => 'En attente de ' + cap(n), perWithdraw: 'Retirer', perAskTitle: (n, per) => cap(n) + ' propose ' + per + ' par tour', perAskLine: 'Si vous acceptez, cela sera effectif à partir du prochain tour.', perAccept: 'Accepter', perKeep: per => 'Garder ' + per, perYes: n => cap(n) + ' a accepté', perYesLine: per => cap(per) + ' par tour, à partir du prochain tour.', perNo: (n, per) => cap(n) + ' préfère garder ' + per + ' par tour', perOk: 'Compris', inkDialogTitle: 'Votre couleur d\u2019encre', inviteLinkKicker: 'Lien d\u2019invitation', readBack: '\u2190 Retour', readPreviewCta: 'Voir la page publique', readTheEnd: 'Fin', readMeta: (t, w) => t + (t === 1 ? ' tour' : ' tours') + ' \u00B7 ' + w + ' mots', readInProgress: 'en cours d\u2019écriture', readSeriesHead: 'Dans cette série', readCtaTitle: 'Et si la prochaine, c\u2019était la vôtre ?', readCtaBody: 'Chacun à votre tour, vous écrivez la suite de l\u2019histoire. Lancez une idée et voyez ce que l\u2019autre en fera. Qui sait où cela pourrait vous mener\u00A0?', readCtaBtn: 'Commencer une histoire', readCtaResume: 'Reprendre mon histoire', themLeftKicker: 'Coauteur parti', themLeftTitle: n => n + ' a quitté l\u2019histoire', themLeftBody: 'Vos pages sont gardées\u00A0: ce sont elles que découvrira votre prochain coauteur. Qui voulez-vous inviter à la place\u00A0?', withLeft: n => n + ' a quitté l\u2019histoire', shelveCta: 'Ranger dans la bibliothèque', shelvedOn: d => 'Arrêtée le ' + d, unshelveCta: 'Reprendre cette histoire', ctaSaveCont: 'Enregistrer et continuer', randomKicker: 'Recherche d\u2019un coauteur', matchedKicker: 'Jumelage réussi', matchedTitle: n => 'Vous écrivez avec ' + n, matchedLine: (n, g, p) => n + ' a déjà commencé. Lisez son premier tour, puis prenez la plume. Votre décompte de ' + p + ' a démarré.', matchedLineFirst: (n, g, p) => n + ' prend l\u2019autre plume. Votre décompte de ' + p + ' a démarré\u00A0: à vous d\u2019écrire le premier tour.', matchedLineSecond: (n, g, p) => n + ' tient la plume pour le premier tour. Son décompte de ' + p + ' a démarré. Vous verrez son texte dès qu\u2019il sera validé.', randomTitle: 'Le jumelage est en cours', randomLine: 'Un inconnu prendra bientôt l\u2019autre plume. Vous pouvez \u00E9crire le d\u00E9but en attendant, il ne verra rien avant votre validation. Le décompte ne démarre qu\u2019à son arrivée.', waitRandomLine: p => 'Votre tour est validé. Le jumelage est en cours. Le décompte de votre coauteur (' + p + ') démarrera dès qu\u2019il vous aura rejoint.', clockOnMatch: 'Le décompte démarre dès qu\u2019un coauteur est trouvé', invTitle: 'Invitez votre coauteur', invSend: 'Envoyez ce lien \u00E0 la personne avec qui vous voulez \u00E9crire.', invOrCopy: 'Si le bouton ne marche pas, copiez ce lien\u00A0:', invSendColon: 'Envoyez ce lien \u00E0 la personne avec qui vous voulez \u00E9crire\u00A0:', invStep1: 'Envoyez le lien', invStep2: '\u00C9crivez le d\u00E9but de l\u2019histoire', invByMail: 'Par e-mail', invBySms: 'Par SMS', invShareCta: 'Envoyer l\u2019invitation', invCopyMsg: 'Copier le message', invWhatsApp: 'WhatsApp', invMsgLbl: 'Votre message', invGmail: 'Gmail', invOtherMail: 'Autre e-mail', invAcceptNote: n => 'Vous recevrez un e-mail d\u00E8s ' + (n ? (/^[aeiouy\u00E0\u00E2\u00E4\u00E9\u00E8\u00EA\u00EB\u00EE\u00EF\u00F4\u00F6\u00F9\u00FB\u00FC\u0153\u00E6]/i.test(n) ? 'qu\u2019' : 'que ') + n : 'que votre ami') + ' accepte.', copyInvite: 'Copier le lien d\u2019invitation', inviteHint: 'Envoyez ceci à votre ami afin qu\u2019il reçoive l\u2019invitation.', copyLink: 'Copier le lien', editChapterTitle: 'Modifier le titre du chapitre', editStoryTitle: 'Modifier le titre de l\u2019histoire', storyTitleDialog: 'Titre de l\u2019histoire', toastTitleSaved: 'Titre mis \u00E0 jour.',
    blankPage: 'Page blanche. La vôtre. Tout commence au chapitre 1, alors aucune pression.',
    suggestLink: 'Idées de début', suggestBrowse: 'Parcourir les idées', suggestPrev: 'Précédente', suggestPick: 'Choisir →', suggestKicker: 'Idée de début', suggestUse: 'Commencer avec', suggestNext: 'Une autre', suggestClose: 'Fermer', openings: ["Je regarde ma montre, une bouffée de panique m’envahit. Je rassemble mes affaires en vitesse et cours aussi vite que je le peux, mais trop tard : le train démarre…","On toque à ma porte. Je n’attends personne ce soir. J’ouvre prudemment la porte quand soudain un cri m’échappe. Un bébé est endormi sur mon paillasson, avec une enveloppe posée sur son ventre.","Cela fait cinq fois que ce client me retourne le livre qu’il vient d’acheter. Cinq fois en un mois. Au moment de ranger le livre sur l’étagère, un bout de papier s’en échappe.","Je regarde autour de moi, tout étourdi. Où suis-je ? J’aperçois mon bateau échoué à quelques mètres de moi, dans un piteux état.","Ça y est, tout est prêt. Mon ventre se serre à l’idée de ce qui m’attend demain. Je glisse mon billet d’avion dans mon sac et monte me coucher.","Aujourd’hui, une marque est apparue sur mon poignet. Je me souviendrai toute ma vie du regard d’effroi que ma mère a eu lorsqu’elle l’a découverte."],
    leaveLink: 'Quitter l’histoire', leaveHead: 'Quitter cette histoire ?', leaveBody: (n, g) => 'C’est définitif : vous ne pourrez plus y écrire. Vos passages restent dans l’histoire, signés de votre nom de plume. ' + n + ' sera ' + (g === 'f' ? 'prévenue' : 'prévenu') + ' et pourra continuer avec quelqu’un d’autre.',
    leaveReasonQ: n => 'Une raison ? ' + n + ' ne saura pas ce que vous avez coché.', leaveReasons: ['Je manque de temps', 'L’histoire ne me plaît plus', 'Autre'], leaveStay: 'Rester', leaveCta: 'Quitter l’histoire',
    leftHead: 'Votre plume se retire de cette histoire.', leftBody: t => '« ' + t + ' » a quitté vos histoires en cours. Vous la retrouverez dans votre bibliothèque, pour la relire quand vous voulez. L\u2019autre plume pourra la poursuivre avec quelqu\u2019un d\u2019autre.', leftCta: 'Retour à mes histoires',
    agreeEnd: 'Accepter la fin', agreeEndRename: 'Accepter avec un autre titre', confirmEndHeading: 'Terminer l\u2019histoire ici ?', confirmEndBody: t => 'Attention ! Cette action est irr\u00E9versible ! En acceptant la fin, l\u2019histoire ira dans la biblioth\u00E8que. Vous y aurez toujours acc\u00E8s, mais aucun de vous ne pourra la modifier.', confirmEndTitleHint: 'Modifiez-le si vous le souhaitez. Votre coauteur devra accepter le nouveau titre.', proposeTitleEnd: 'Proposer ce titre et terminer', confirmEndTitleLabel: n => 'Titre final propos\u00E9 par ' + n + ' :', confirmEndTitleHintFor: n => 'Modifiez-le si vous souhaitez proposer un autre titre \u00E0 ' + n + '.', titleAskKicker: n => n + ' propose un titre', titleAskTitle: (n, t) => n + ' accepte la fin et propose le titre \u00AB ' + t + ' \u00BB', titleAskBody: 'L\u2019histoire est termin\u00E9e dans tous les cas. Il ne reste qu\u2019\u00E0 trancher le titre. Une fois choisi, il se fige.', titleAskAccept: 'Accepter', counterTitleCta: 'Proposer un autre titre', counterTitleHeading: 'Proposer un autre titre', counterTitleBody: n => cap(n) + ' recevra votre titre et pourra l\u2019accepter ou en proposer encore un autre.', counterTitleSend: 'Envoyer la proposition', titleAskCounter: (n, t) => n + ' propose plut\u00F4t \u00AB ' + t + ' \u00BB', toastCounterSent: (n, t) => '\u00AB ' + t + ' \u00BB envoy\u00E9. \u00C0 ' + n + ' de r\u00E9pondre.', titleAskKeep: t => 'Garder \u00AB ' + t + ' \u00BB', titleWaitNote: (n, t) => 'Vous avez propos\u00E9 \u00AB ' + t + ' \u00BB. En attente de la r\u00E9ponse de ' + n + '.', toastTitleAccepted: t => 'Titre fig\u00E9 : \u00AB ' + t + ' \u00BB.', toastTitleKept: t => 'Le titre reste \u00AB ' + t + ' \u00BB.', confirmEndCta: 'Oui, terminer', afterEndKicker: 'Fin', afterEndHead: 'F\u00E9licitations !', afterEndPre: 'Votre histoire ', afterEndPost: ' se trouve d\u00E9sormais dans la biblioth\u00E8que !', afterEndTitle: t => 'F\u00E9licitations ! Votre histoire ' + t + ' se trouve d\u00E9sormais dans la biblioth\u00E8que !', afterEndBody: n => 'Voulez-vous \u00E9crire la suite de cette histoire avec ' + n + ' ?', afterEndSequel: (v, n) => 'Proposer \u00E0 ' + n + ' d\u2019\u00E9crire le tome ' + v, afterEndNew: n => 'Commencer une autre histoire avec ' + n, afterEndLater: 'Plus tard', readStory: 'Aller lire l\u2019histoire \u2192', afterEndStats: (n, w, d) => w.toLocaleString('fr-FR') + ' mots pour un total de ' + d + (d === 1 ? ' jour' : ' jours') + ' d\u2019\u00E9criture !', nextKicker: 'Et apr\u00E8s ?', nextTitle: n => n + ' et vous formez une belle \u00E9quipe.', nextBody: 'Envie d\u2019\u00E9crire la suite, ou une toute nouvelle histoire ?', shareHint: 'Vos amis peuvent la lire sans cr\u00E9er de compte. Vos deux noms y figurent.', shareCta: 'Partager l\u2019histoire avec des amis', shareCopy: 'Copier le lien', shareOr: 'ou envoyer par', shareMail: 'E-mail', shareSub: 'Envoyez-leur ce lien et ils pourront y acc\u00E9der !', shareDone: 'Copi\u00E9 \u2713', shareCopied: 'Lien copi\u00E9 ! Envoyez-le \u00E0 vos amis pour qu\u2019ils puissent lire votre histoire ;)', toastShared: 'Lien de lecture copi\u00E9. Envoyez-le \u00E0 qui vous voulez.', endTitleHeading: 'Terminer avec un autre titre', endTitleBody: 'L\u2019histoire se termine ici et gardera ce titre pour de bon.', keepWriting: 'Continuer d\u2019écrire',
    titlePendingMine: n => n + ' propose un titre final', titlePendingTheirs: n => 'En attente de l\u2019accord de ' + n + ' sur le titre', titleSentToast: n => 'Titre envoy\u00E9 \u00E0 ' + n + '. L\u2019histoire rejoindra la biblioth\u00E8que d\u00E8s que vous serez d\u2019accord.',
    titleLockNote: 'Le titre se fige avec la fin\u00A0: un tome termin\u00E9 garde le nom qu\u2019il avait en finissant.', seriesTitleDialog: 'La s\u00E9rie et ce tome', seriesLabel: 'Titre de la s\u00E9rie', nameThisSeries: 'Nommez cette s\u00E9rie\u2026', editSeriesTitle: 'Renommer la s\u00E9rie', toastSeriesTitle: 'S\u00E9rie renomm\u00E9e. Tous les tomes suivent.', volumeLabel: 'Titre du tome',
    nameThisStory: 'Nommez cette histoire\u2026', defaultTitle: 'Titre par défaut', remove: 'Annuler', dontName: 'Ne pas nommer ce chapitre', chooseLater: 'Choisir le titre plus tard', optional: '(facultatif)', chapterHint: 'Votre tour ouvre le chapitre 1.', chapterHintOpens: n => 'Votre tour ouvre le chapitre ' + n + '.', chapterHintStarted: 'Tout ce qui est déjà écrit devient le chapitre 1. Votre tour ouvre le chapitre 2.',
    newChapter: 'Démarrer un nouveau chapitre', createChapters: 'Créer des chapitres', firstChapter: 'Chapitre 1', nameThisChapter: 'Nommez ce chapitre\u2026 (facultatif)', nameThisChapterEdit: 'Nommez ce chapitre\u2026', nameItOne: 'Nommez-le\u00A0: « Un » fera l\u2019affaire',
    rescue10: 'R\u00E9veiller et prendre la plume', rescueReopen: '',
    graceExpired: 'D\u00E9lai \u00E9coul\u00E9',
    claimTitle: n => 'Le d\u00E9lai ' + vfDe(cap(n)) + ' s\u2019est \u00E9coul\u00E9.',
    takePen: 'Reprendre la plume', takePenCta: 'Reprendre la plume \u2192',
    pen: {
      draft: 'Votre brouillon', turnOf: n => 'Au tour ' + vfDe(cap(n)),
      late: 'Votre délai s\u2019est écoulé', lateLine: n => 'Vous pouvez encore écrire et valider votre suite, mais faites vite\u00A0: ' + cap(n) + ' peut maintenant décider de reprendre la plume\u00A0!',
      asked: h => 'Plus que ' + h + ' pour valider votre texte', askedLine: (d, n) => 'Vous avez jusqu\u2019à ' + d + ' pour valider votre suite. Sinon, la plume passera à ' + cap(n) + '\u00A0!',
      over: 'Les 48\u00A0h sont passées', overLine: n => 'Vous pouvez encore valider votre texte, tant que ' + cap(n) + ' n\u2019a pas commencé à écrire. Faites vite\u00A0!',
      lost: n => 'C\u2019est au tour ' + vfDe(cap(n)), lostLine: n => cap(n) + ' a récupéré la plume et a commencé à écrire\u00A0: c\u2019est donc à son tour de valider. Vous pourrez de nouveau valider votre texte lorsque ce sera à vous.',
      offer: n => 'Le délai ' + vfDe(cap(n)) + ' s\u2019est écoulé', offerDraft: n => cap(n) + ' a commencé à écrire un texte. Si vous décidez de reprendre la plume, ' + cap(n) + ' aura encore 48\u00A0h pour valider le sien avant que ce ne soit à votre tour. Sans validation à temps, ce sera à vous d\u2019écrire la suite.',
      offerNone: n => cap(n) + ' n\u2019a pas écrit à temps. Vous pouvez reprendre la plume dès maintenant si vous le souhaitez.',
      confirm: 'Reprendre la plume\u00A0?', confirmDraft: n => cap(n) + ' aura encore 48\u00A0h pour valider son texte. Sinon, ce sera à vous d\u2019écrire la suite.',
      confirmNone: n => 'Ce sera tout de suite à vous d\u2019écrire la suite, et ' + cap(n) + ' recevra un e-mail.', keepWaiting: 'Attendre encore',
      soon: h => 'La plume est à vous dans ' + h, soonLine: (n, d) => cap(n) + ' a jusqu\u2019à ' + d + ' pour valider son texte. Sinon, ce sera à vous d\u2019écrire la suite. Vous recevrez un e-mail dans les deux cas.',
      lateEnd: n => cap(n) + ' attend votre réponse', lateEndLine: n => cap(n) + ' propose de terminer l\u2019histoire. Vous pouvez encore répondre, mais faites vite\u00A0: ' + cap(n) + ' peut maintenant décider de reprendre la plume\u00A0!',
      askedEnd: h => 'Plus que ' + h + ' pour répondre', askedEndLine: (d, n) => 'Vous avez jusqu\u2019à ' + d + ' pour répondre à la proposition de fin ' + vfDe(cap(n)) + '. Sinon, la plume passera à ' + cap(n) + '\u00A0!',
      offerEnd: n => cap(n) + ' n\u2019a pas encore répondu à votre proposition de terminer l\u2019histoire. Vous pouvez attendre, ou reprendre la plume pour écrire la suite.',
      confirmDraftEnd: n => cap(n) + ' aura encore 48\u00A0h pour répondre. Sinon, votre proposition de fin sera annulée et ce sera à vous d\u2019écrire la suite.',
      confirmNoneEnd: n => 'Votre proposition de fin sera annulée. Ce sera tout de suite à vous d\u2019écrire la suite, et ' + cap(n) + ' recevra un e-mail.',
      soonEndLine: (n, d) => cap(n) + ' a jusqu\u2019à ' + d + ' pour répondre à votre proposition de fin. Sinon, ce sera à vous d\u2019écrire la suite. Vous recevrez un e-mail dans les deux cas.',
      answerFirst: n => 'Répondez d\u2019abord à la proposition ' + vfDe(cap(n)),
      won: 'La plume est à vous\u00A0!', wonLine: n => cap(n) + ' n\u2019a pas validé à temps, mais peut encore le faire tant que vous n\u2019avez pas commencé à écrire.',
      cardLate: 'vous pouvez encore valider', cardSoon: h => 'la plume est à vous dans ' + h,
    },
    pauseHead: 'Mettre en pause', pauseHint: 'Le décompte s\u2019arrête, mais la plume reste à vous\u00A0: vous pouvez continuer votre brouillon pendant la pause.', pauseAsk: 'Pendant combien de temps\u00A0?', pauseCta: d => d ? 'Mettre en pause jusqu\u2019au ' + d : 'Mettre en pause', paused: 'En pause', pausedUntil: d => 'En pause jusqu\u2019au ' + d, untilDay: d => 'jusqu\u2019au ' + d,
    commitPause: 'Cela mettra fin à la pause.', pausedTheirs: n => cap(n) + ' a mis l\u2019histoire en pause. Vous recevrez un e-mail dès que ce sera à vous.',
    toastPaused: d => 'En pause jusqu\u2019au ' + d + '.', toastResumed: t => 'C\u2019est reparti\u00A0: ' + t + ' pour valider.', resumedEarly: n => cap(n) + ' a repris l\u2019histoire plus tôt que prévu.',
    toastTookPen: per => 'La plume est \u00E0 vous. ' + cap(per) + ' au compteur.',
    newStory: 'Nouvelle histoire', title: 'Titre', optionalField: 'Ce champ est facultatif', eachTurn: 'Chaque tour dure', yourCoauthor: 'Votre coauteur', cancel: 'Annuler',
    pay10: 'Payer 1,99\u00A0\u20AC', price: '10,00 $', visa: 'Visa se terminant par 4242', change: 'Changer', notNow: 'Pas maintenant', notYet: 'Pas encore', commit: 'Valider',
    leaveBlank: 'Laissez vide pour n\u2019afficher que le numéro', save: 'Enregistrer', storySettings: 'Réglages de l\u2019histoire', turnLength: 'Durée du tour', periodFixed: '\u00B7 fix\u00E9e \u00E0 la cr\u00E9ation, pour vous deux', chapters: 'Chapitres', nameChapters: 'Nommer les chapitres', yourColor: 'Votre couleur', done: 'Terminé',
    inviteFriend: 'Inviter un ami', randomMatch: 'Au hasard', untitled: 'Histoire sans titre', anonPen: 'M. X', yourFriend: 'votre ami', untitledWith: (a, b) => 'Avec ' + a, yourMatch: 'votre binôme', writeWith: 'Je souhaite écrire avec', newSub: 'Vous écrivez le début de l\u2019histoire, l\u2019autre la suite. Chacun son tour, sans retour en arrière.', withWho: 'Avec qui souhaitez-vous écrire ?', nhFriend: 'Un ami', nhStranger: 'Un inconnu', nhWho: 'Un lien d\u2019invitation sera à envoyer à votre ami.', nhWelcomeLine: 'Vous commencez, votre ami continue, et personne ne connaît la fin.', nhFirstLine: 'Avec l\u2019ami de votre choix', nhSoonTip: 'Le jumelage avec un inconnu arrive bientôt.', nhSoonBadge: 'Bientôt', nhSoonText: 'Écrire avec un inconnu n\u2019est pas encore possible. Pour l\u2019instant, Twist My Story se joue entre amis.', nhWhoFirst: 'Vous écrirez cette histoire à deux, avec un ami. Un lien d\u2019invitation sera à lui envoyer.', nhNewFriend: 'Un nouvel ami', nhByLink: 'Un ami', nhAll: n => 'Voir les autres', nhPickerTitle: 'Vos anciens coauteurs', nhViaLink: 'Un lien d\u2019invitation sera à envoyer à votre ami.', nhViaPast: n => n + ' recevra directement votre invitation.', nhStrangerIntro: 'On vous associe au hasard à un autre auteur. Vous ne connaîtrez que son prénom, et chacun aura une semaine par tour.', nhLangQ: 'En quelle langue souhaitez-vous écrire ?', nhTitle: 'Titre de l\u2019histoire', nhTitlePh: 'Ex\u00A0: Le naufrage', nhTitleLater: 'Choisir le titre plus tard', nhSuHead: 'Créer mon compte', appleLinked: 'Connecté avec Apple', nhShHead: 'Invitez votre coauteur', invLinkShort: 'Lien d\u2019invitation', invClose: 'Fermer', nhShEdit: 'Modifier l\u2019histoire', invLinkCopied: 'Lien copié \u2713', nhShLead: 'Envoyez ce lien d\u2019invitation à la personne avec qui vous voulez écrire. Elle vous rejoint dès qu\u2019elle accepte votre invitation.', nhShGo: 'Commencer à écrire', nhShLater: 'Vous pourrez aussi l\u2019envoyer plus tard, depuis l\u2019histoire.', nhShNote: 'Vous pouvez commencer à écrire en attendant.', nhSuLead: 'Votre histoire est prête. Il ne reste qu\u2019à créer votre compte.', nhTurn: 'Durée d\u2019un tour', nhCtaLink: 'Créer mon histoire', nhCtaPast: n => 'Créer mon histoire', nhCtaStranger: 'Lancer le jumelage', nhCtaWith: 'Créer mon histoire', nhFootStranger: 'On vous trouve un coauteur pendant que vous écrivez.', nhFootFree: 'Première histoire offerte.', nhFootPaid: '10 € par histoire, réglés à l\u2019étape suivante.', cardFriend: 'Écrire avec un ami', cardStranger: 'Écrire avec un inconnu', descFriendCard: 'Un proche, ou un ancien coauteur.', friendHow: 'Inviter', sendTo: n => 'L\u2019invitation arrivera directement dans les histoires de ' + n + '.', byLink: 'Par un lien à envoyer', back: 'Retour', descPast: 'L\u2019histoire arrive directement chez lui.', descFriend: 'Vous recevez un lien à lui envoyer.', descStranger: 'Quelqu\u2019un au hasard, dans votre langue.', titleOpt: 'Titre de l\u2019histoire', optTag: 'facultatif', titlePh: 'Ce champ est facultatif', turnLbl: 'Temps pour écrire un chapitre', clockPast: 'Le décompte démarre quand il accepte.', clockFriend: 'Le décompte démarre quand votre ami accepte.', clockStranger: 'Écrivez dès maintenant. Le décompte démarre au jumelage.', whichCoauthor: 'Lequel ?', seeInvite: 'Voir ce que reçoit votre ami \u2192', randomPeriod: p => p + ' \u00B7 fixe avec un inconnu', invitesHead: n => n > 1 ? 'Invitations' : 'Invitation', inviteTag: 'Invitation', inviteNewTag: 'Invitation pour une nouvelle histoire', declineHeading: 'Refuser l\u2019invitation ?', declineBody: n => 'L\u2019histoire de ' + n + ' disparaîtra de vos histoires.', acceptHeading: 'Prêt à prendre la plume ?', acceptBody: p => 'Vous aurez ' + p + ' pour écrire la suite. Le décompte démarre dès que vous acceptez.', acceptHeadingBlank: n => 'Écrire avec ' + n + ' ?', acceptBodyBlank: (n, g, p) => 'Dès que vous acceptez, ' + n + ' a ' + (p === '1 semaine' ? 'une semaine' : p === '1 mois' ? 'un mois' : p) + ' pour écrire le premier tour. Ensuite, à vous de prendre la plume.', declineCta: 'Oui, refuser', inboundLine: (n, g) => n + ' vous invite à écrire une nouvelle histoire.', inboundSub: p => 'Chacun aura ' + p + ' pour écrire son tour.', inviteFrom: n => n + ' vous invite à écrire une nouvelle histoire.', inviteCh1Done: 'chapitre 1 écrit', inviteRead: 'Lire le début \u2192', inviteSee: 'Voir l\u2019invitation \u2192', inviteAccept: 'Accepter', withInvited: n => 'invitation envoyée à ' + n, withDeclined: n => n + ' a décliné', declinedNext: 'à vous d\u2019inviter quelqu\u2019un d\u2019autre', inviteSomeoneCta: 'Inviter quelqu\u2019un \u2192', inviteOtherCta: 'Inviter quelqu\u2019un d\u2019autre\u00A0? \u2192', delStory: 'Supprimer cette histoire', delHeading: 'Supprimer cette histoire\u00A0?', delBody: t => '\u00AB\u00A0' + t + '\u00A0\u00BB dispara\u00EEtra de vos histoires, avec tout ce qui y est \u00E9crit. Impossible de revenir en arri\u00E8re.', delCta: 'Supprimer', acceptedKicker: 'Invitation accept\u00E9e', joinedTitle: n => 'Vous \u00E9crivez avec ' + n, matchedLineAfter: (n, g, p) => n + ' prend l\u2019autre plume et a ' + (p === '1 semaine' ? 'une semaine' : p === '1 mois' ? 'un mois' : p) + ' pour \u00E9crire la suite. Vous verrez son texte d\u00E8s qu\u2019il sera valid\u00E9.', rematchNote: (n, g) => n + ' n\u2019a jamais pris la plume. Nous vous cherchons quelqu\u2019un d\u2019autre. Votre texte reste tel quel.', cancelInvite: 'Annuler l\u2019invitation', cancelMatch: 'Annuler le jumelage', cancelHeading: k => k === 'random' ? 'Annuler le jumelage\u00A0?' : 'Annuler l\u2019invitation\u00A0?', cancelBody: (k, n, g) => k === 'random' ? 'La recherche s\u2019arr\u00EAte. Votre d\u00E9but est gard\u00E9, et vous pourrez inviter quelqu\u2019un d\u2019autre.' : k === 'link' ? 'Le lien ne fonctionnera plus. Votre d\u00E9but est gard\u00E9, et vous pourrez inviter quelqu\u2019un d\u2019autre.' : n + ' ne pourra plus rejoindre cette histoire. Votre d\u00E9but est gard\u00E9, et vous pourrez inviter quelqu\u2019un d\u2019autre.', cancelCta: k => k === 'random' ? 'Annuler le jumelage' : 'Annuler l\u2019invitation', keepInvite: 'Garder', cancelledKicker: 'Invitation annul\u00E9e', cancelledTitle: 'Personne n\u2019\u00E9crit encore avec vous', cancelledLine: 'Vous avez annul\u00E9 l\u2019invitation', withCancelled: 'invitation annul\u00E9e', declinedLine: n => n + ' a refusé votre invitation', declinedKept: 'Votre début est gardé', declinesHead1: 'Invitation refusée', declinesHeadN: 'Invitations refusées', openCta2: 'Ouvrir \u2192', withInvitedWait: n => 'En attente de l\u2019acceptation de ' + n, declinedBlank: 'Page encore blanche', declinedKicker: 'Invitation refusée', declinedTitle: n => n + ' ne rejoindra pas cette histoire', declinedBodyText: g => 'Votre début est gardé : c\u2019est lui que découvrira votre prochain coauteur. Qui voulez-vous inviter à la place ?', declinedBodyBlank: 'Qui voulez-vous inviter à la place ?', declPast: 'Un ancien coauteur', declLink: 'Un nouvel ami', declRandom: 'Un inconnu', toastReinvited: n => 'Invitation envoyée à ' + n + '.', toastRandomLaunched: 'Jumelage lancé. On vous trouve un coauteur.', reinvPastTitle: n => 'Inviter ' + n + ' ?', reinvPastBody: (n, g, old) => n + ' recevra l\u2019invitation en haut de ses histoires, avec votre début. Le décompte démarrera dès que ' + n + ' aura accepté.', reinvPastCta: 'Envoyer l\u2019invitation', reinvLinkTitle: 'Inviter un nouvel ami ?', reinvLinkBody: old => 'Vous recevrez un lien à envoyer. La première personne qui l\u2019accepte prend l\u2019autre plume et découvre votre début.', reinvLinkCta: 'Créer le lien', reinvRandomTitle: 'Écrire avec un inconnu ?', reinvRandomBody: old => 'Nous vous trouverons un coauteur. Il découvrira votre début, et son décompte démarrera dès qu\u2019il vous aura rejoint.', reinvRandomCta: 'Lancer le jumelage', inviteSentLine: (n, g) => 'Elle apparaît en haut des histoires de ' + n + '. Le décompte démarrera dès que ' + n + ' aura accepté.', inviteDeclinedLine: n => n + ' a décliné cette invitation. Sans rancune. Vous pouvez envoyer un lien ouvert à la place.', seeInviteOf: n => 'Voir l\u2019invitation de ' + n + ' \u2192', reinviteByLink: 'Inviter quelqu\u2019un par lien', joinHeadingKnown: (me, n) => me + ', ' + n + ' veut réécrire avec vous', joinHeadingNew: (me, n) => me + ', ' + n + ' vous invite à écrire une histoire à deux', joinNoteKnown: 'Rien à configurer\u00A0: vous êtes déjà connecté.', signupKicker: 'Dernière étape', signupTitle: 'Créez votre compte pour prendre la plume', signupLead: n => '', signupGoogle: 'Continuer avec Google', signupApple: 'Continuer avec Apple', signupOr: 'ou', signupName: 'Votre nom d\u2019auteur', signupNamePh: 'ex. L\u00E9a', signupEmail: 'E-mail', signupEmailPh: 'vous@exemple.com', signupCta: 'Créer mon compte et rejoindre', signupBack: '\u2190 Retour', signupHave: 'Déjà un compte ?', signupLogin: 'Se connecter', joinBack: '\u2190 Retour à l\u2019histoire', joinPreviewLbl: 'Prototype \u00B7 aperçu :', joinModeOpen: 'Invitation', joinModeTaken: 'Lien déjà pris',
    netErr: 'Un problème est survenu. Vérifiez votre connexion et réessayez.', inviteMissing: 'Ce lien d\u2019invitation ne fonctionne plus.', storyMissing: 'Cette histoire est introuvable.', checkEmail: e => 'Presque fini : cliquez sur le lien que nous venons d\u2019envoyer à ' + e + ' pour confirmer votre compte.', resetDone: 'Choisissez votre nouveau mot de passe ci-dessous.',
    welcome: { back: 'Retour', errEmailTaken: 'Cet e-mail a déjà un compte. Connectez-vous plutôt.', errFirst: 'Indiquez votre prénom.', errEmail: 'Indiquez votre e-mail.', errEmailBad: 'Cet e-mail semble incomplet.', nameHead: 'Comment voulez-vous signer\u00A0?', nameLead: 'C\u2019est le prénom que verront vos coauteurs.', nameGo: 'Continuer', loginHead: 'Connexion', loginLead: 'Vos histoires vous attendent là où vous les avez laissées.', phPassword: 'Mot de passe', pwMin: '8 caractères minimum', pwMinErr: 'Votre mot de passe fait au moins 8 caractères.', errPw: 'Indiquez votre mot de passe.', errLogin: 'E-mail ou mot de passe incorrect.', errTooMany: 'Trop d\u2019essais. Réessayez dans quelques minutes.', showPw: 'Afficher le mot de passe', hidePw: 'Masquer le mot de passe', forgot: 'Mot de passe oublié\u00A0?', resetSentPre: 'Un lien pour choisir un nouveau mot de passe vient de partir vers ', resetHint: 'Il reste valable 1 heure. Pensez à regarder dans vos indésirables.', backToLogin: 'Retour à la connexion', resend: 'Renvoyer le lien', resent: 'Lien renvoyé', otherEmail: 'Utiliser une autre adresse', noAccount: 'Pas encore de compte\u00A0?', createAccount: 'Commencer votre première histoire', kicker: 'Un roman à quatre mains', start: 'Commencer à écrire', have: 'J\u2019ai déjà un compte', login: 'Se connecter', line1: 'Chacun votre tour,', line2: 'vous écrivez la suite de l\u2019histoire.', question: 'Qui sait où cela pourrait vous mener ?', exLabel: 'Un exemple d\u2019histoire', exTitle: 'Le colocataire', withJulie: 'avec Julie, votre amie', you: 'vous', perWeek: '1 semaine par tour', chapter: 'Chapitre 1', chTitle: 'Le contrat', d1: '2 sept.', d2: '5 sept.', d3: 'hier', today: 'auj.',
      p1: 'Le loyer était ridicule, l\u2019appartement lumineux, et l\u2019annonce ne posait qu\u2019une condition : ne jamais entrer dans la chambre du fond. Emma signa le soir même.',
      p2: 'Son colocataire, Hugo, était parfait. Discret, drôle, il laissait chaque matin des croissants sur la table. Elle ne le croisait presque jamais, mais elle l\u2019entendait rire, le soir, derrière la porte du fond.',
      p3: 'Un jeudi, la porte était entrouverte. Emma ne put s\u2019en empêcher. Sur le bureau, il y avait un carnet ouvert, et en haut de la page, de l\u2019écriture de Hugo : « Jour 41. Elle ne se doute toujours de rien. »',
      placeholder: 'À vous d\u2019écrire la suite !', send: 'Valider', sentTitle: 'Joli rebondissement.', sentBody: 'Créez votre compte pour lancer votre propre histoire, avec un ami.', google: 'Continuer avec Google', email: 'Avec mon e-mail', rewrite: 'Réécrire',
      closeQ: 'Et vous, quelle serait votre première phrase ?', closeCta: 'Commencer votre propre histoire', closeWith: 'Avec un ami, à quatre mains.', legal: 'Mentions légales', terms: 'Conditions d\u2019utilisation', privacy: 'Confidentialité et cookies', signupLead: 'Ensuite, vous invitez un ami à écrire avec vous.', signupCta: 'Créer mon compte', firstStory: 'Votre histoire à quatre mains', stepStory: 'Votre histoire', stepAccount: 'Votre compte', stepLine: 'La première ligne', signupHead: 'Qui tient la plume ?', phFirst: 'Prénom', phLast: 'Nom', phEmail: 'E-mail', apple: 'Continuer avec Apple', agree: 'En continuant, vous acceptez les', agreeAnd: 'et la', privacyPolicy: 'politique de confidentialité', withFriendR: 'Avec un ami', withStrangerR: 'Avec un inconnu', withR: n => 'Avec ' + n, handOff: 'À Julie d\u2019écrire la suite', signupLeadNew: 'Votre histoire est prête. Créez votre compte pour en écrire la première ligne.', word: 'mot', words: 'mots' },
    joinKicker: 'Invitation', joinHeading: n => n + ' vous invite à écrire une histoire à deux', joinNoWords: 'Pas encore un mot', joinExcerptLbl: n => 'Ce qu\u2019a écrit ' + n, joinBlank: n => n + ' n\u2019a pas encore commencé. Le premier tour arrive.',
    joinRules: ['Chacun son tour, un chapitre chacun.', 'Ce qui est écrit reste\u00A0: on ne réécrit pas l\u2019autre.', 'Votre délai ne démarre qu\u2019une fois l\u2019invitation acceptée.'],
    joinAccept: 'Accepter l\u2019invitation', joinDecline: 'Refuser', joinNote: 'Gratuit. Un prénom, un e-mail, et la plume est à vous.', joinHowTitle: 'Comment ça marche', joinHowShort: (n, per) => 'Chacun à votre tour, vous écrivez la suite de l\u2019histoire. Vous avez à chaque fois ' + (per === '1 semaine' ? 'une semaine' : per === '1 mois' ? 'un mois' : per) + ' pour valider votre texte. Peu à peu, l\u2019histoire prend forme\u2026 Qui sait où cela pourrait vous mener\u00A0?', joinExShow: 'Voir un exemple', joinHowGeneric: 'Chacun à votre tour, vous écrivez la suite de l\u2019histoire. Peu à peu, elle prend forme\u2026 Qui sait où cela pourrait vous mener\u00A0?', joinExA: 'Julie', joinExB: 'Thomas', joinExKicker: '\u00C0 Thomas', joinExPh: 'Au tour de Thomas d\u2019\u00E9crire la suite\u2026', joinExHide: 'Masquer l\u2019exemple', joinHow: (n, per, started) => [['Vous écrivez à tour de rôle', started ? n + ' a écrit le début. Vous écrivez la suite, puis ' + n + ' reprend, et ainsi de suite.' : n + ' écrit le début. Ensuite c\u2019est à vous, puis à ' + n + ', et ainsi de suite.'], [per.charAt(0).toUpperCase() + per.slice(1) + ' par tour', 'Vous écrivez quand vous voulez dans ce délai. Il ne démarre qu\u2019une fois l\u2019invitation acceptée.'], ['On ne réécrit pas l\u2019autre', 'Impossible de modifier ce qu\u2019a écrit ' + n + ', mais vous pouvez surprendre, détourner, emmener l\u2019histoire ailleurs. C\u2019est tout le jeu.']], joinNoThanks: 'Non merci', joinReady: n => 'Prendre la plume avec ' + n + '\u00A0?', joinCtaWrite: 'Écrire la suite', joinCtaAccept: 'Accepter l\u2019invitation', joinYourTurn: n => '\u00C0 vous d\u2019\u00E9crire la suite\u00A0!', joinSignupCta: 'Prendre la plume',
    joinTakenTitle: 'Cette plume est déjà prise', joinTakenBody: n => 'Quelqu\u2019un a accepté cette invitation avant vous et écrit maintenant avec ' + n + '. Souhaitez-vous d\u00E9marrer votre propre histoire\u00A0?', joinTakenCta: 'Commencer ma propre histoire', clockOnJoin: 'Le décompte démarre lorsqu\u2019il accepte l\u2019invitation', clockOnJoinG: g => 'Le décompte démarre dès que l\u2019invitation est acceptée', noClock: 'pas encore de décompte', orCode: 'Ou donnez-lui ce code à taper sur twistmystory.app/rejoindre.', copyCode: 'Copier le code', optPast: 'Un ancien coauteur', optFriend: 'Un ami', optStranger: 'Un inconnu', pastCoauthors: 'Anciens coauteurs', pairHintPast: n => n ? 'Directement à ' + n + '. Pas de lien à envoyer. L’histoire arrive dans sa liste.' : 'Choisissez quelqu’un avec qui vous avez déjà écrit.', inviteTo: 'E-mail ou pseudo', inviteToPh: '(facultatif)', pairHintInviteTo: n => 'Seul·e ' + n + ' pourra prendre l’autre plume. Le lien ne marchera pour personne d’autre.', langLbl: 'Langue', genreLbl: 'Genre', anyOpt: 'Peu importe', langs: { fr: 'Français', en: 'Anglais' }, genres: { mystery: 'Polar', fantasy: 'Fantastique', scifi: 'Science-fiction', romance: 'Romance', humor: 'Humour', poetry: 'Poésie' },
    periods: { 3: '3 jours', 7: '1 semaine', 14: '2 semaines', 30: '1 mois' }, periodFallback: d => d + ' jours',
    units: { d: 'j', h: 'h', m: 'min', s: 's' }, leftPrefix: 'Reste', outOfTime: 'temps écoulé', day: 'jour', hour: 'heure', minute: 'minute', pluralS: 's',
    numWord: n => n < 20 ? ONES_FR[n] : String(n),
    coauthorLower: 'votre coauteur', withStranger: 'avec un inconnu, jumelage en cours', withLink: 'invitation en attente', withName: n => 'avec ' + n, withPre: 'avec ',
    perTurn: p => p + ' par tour', wordsCount: n => n.toLocaleString('fr-FR') + ' mots', chapterN: n => 'Chapitre ' + n,
    yourTurn: 'Votre tour', writeBeginning: 'Écrivez le début de l\u2019histoire', theirTurn: n => 'Au tour de ' + n, toCommit: t => t + ' pour valider', leftBig: t => 'Reste ' + t,
    waitPending: 'Personne n\u2019a encore pris l\u2019autre plume. Partagez le lien, puis allez faire du thé.',
    waitInviteKicker: 'Invitation en cours', waitInviteTitle: n => 'En attente de la r\u00E9ponse de ' + n, waitInviteTitleLink: 'En attente de votre coauteur', waitInviteLine: (n, p, g) => 'Votre tour est valid\u00E9. L\u2019invitation attend ' + n + '. Le d\u00E9compte de ' + p + ' d\u00E9marrera d\u00E8s que ' + n + ' aura accept\u00E9.', waitInviteLineLink: p => 'Votre tour est valid\u00E9. Qui accepte l\u2019invitation prend l\u2019autre plume. Le d\u00E9compte de ' + p + ' ne d\u00E9marre qu\u2019\u00E0 ce moment-l\u00E0.',
    waitLine: n => n + ' a la plume. Vous verrez chaque mot dès la validation, et pas un avant.',
    waitProposalNote: n => 'Votre dernier tour portait une proposition de fin. ' + cap(n) + ' peut accepter, ou continuer d\u2019écrire.',
    exploreLine: 'Rien ne presse\u00A0: votre histoire est cr\u00E9\u00E9e, vous pouvez revenir l\u2019\u00E9crire quand vous voulez.', exploreCta: 'D\u00E9couvrir votre espace \u2192',
    invCardKicker: 'Invitation', invCardTitle: 'Envoyez ce lien \u00E0 votre coauteur', linkCopiedLbl: 'Lien copi\u00E9', copyShort: 'Copier', copiedShort: 'Copi\u00E9\u00A0\u2713', invCardLineAfter: p => 'Envoyez ce lien \u00E0 la personne avec qui vous voulez \u00E9crire pour qu\u2019elle vous rejoigne\u00A0!', invCardLine: (p, n) => 'D\u00E8s que l\u2019invitation est accept\u00E9e, vous avez ' + (p === '1 semaine' ? 'une semaine' : p === '1 mois' ? 'un mois' : p) + ' pour \u00E9crire le d\u00E9but. ' + cap(n) + ' ne voit rien tant que vous n\u2019avez pas valid\u00E9.', invLaterLine: 'Invitez quand vous voulez\u00A0: le d\u00E9compte ne d\u00E9marre qu\u2019\u00E0 l\u2019acceptation.', withdrawProposal: 'Retirer la proposition de fin', proposeEnd: 'Proposer la fin', proposeCheck: 'Proposer que ce tour termine l\u2019histoire',
    proposalNote: (n, p) => cap(n) + ' recevra la proposition de fin avec votre texte. Le titre actuel de l\u2019histoire sera alors propos\u00E9 comme titre final.',
    pron: { f: 'Elle', m: 'Il', x: 'Il ou elle' },
    commitLabel: 'Valider votre tour', replyHint: (n, per) => 'C\u2019est \u00E0 vous d\u2019\u00E9crire la suite. Une fois valid\u00E9, ' + n + ' le re\u00E7oit et a ' + (per === '1 semaine' ? 'une semaine' : per === '1 mois' ? 'un mois' : per) + ' pour \u00E9crire la suite. Puis, la plume vous revient, et ainsi de suite.', firstHint: (n, per, p) => '\u00C0 vous d\u2019\u00E9crire le d\u00E9but. Ensuite, ' + n + ' a ' + (per === '1 semaine' ? 'une semaine' : per === '1 mois' ? 'un mois' : per) + ' pour \u00E9crire la suite, puis la plume vous revient.', placeholderFirst: '\u00C9cris ici le d\u00E9but de ton histoire !', placeholderNext: n => 'Reprenez où ' + n + ' s\u2019est arrêté\u2026',
    respondKicker: n => n + ' propose la fin', respondTitle: (n, t) => n + ' propose que l\u2019histoire se termine ici.', respondBody: 'Vous pouvez accepter la proposition de fin ou \u00E9crire la suite. En acceptant la proposition de fin, vous avez \u00E9galement la possibilit\u00E9 de proposer un autre titre.',
    endedKicker: d => 'Termin\u00E9e le ' + d,
    sequelKicker: 'Et apr\u00E8s', volume: v => 'Tome ' + v,
    sequelTitle: 'Cette fin reste une fin.',
    sequelLine: n => 'On ne rouvre pas une histoire close. Mais rien n\u2019emp\u00EAche d\u2019en \u00E9crire la suite. Un nouveau tome s\u2019ouvre avec ' + cap(n) + ', la plume est \u00E0 vous, et les deux textes restent li\u00E9s dans la biblioth\u00E8que.',
    sequelCta: v => '\u00C9crire le ' + v, proposeSequel: (n, v) => 'Proposer \u00E0 ' + n + ' d\u2019\u00E9crire le ' + v + ' ?', sequelOpenCta: v => 'Aller au ' + v + ' \u2192', prevOpenCta: v => '\u2190 Aller au ' + v,
    sequelOfLine: t => 'Suite de \u00AB\u00A0' + t + '\u00A0\u00BB',
    seriesTag: 'S\u00E9rie', seriesSub: (n, w) => n + (n === 1 ? ' tome \u00B7 ' : ' tomes \u00B7 ') + w, seriesCta: 'Ouvrir la s\u00E9rie \u2192', seriesLast: d => 'Dernier tome \u00B7 ' + d, seriesLead: n => 'Lisez dans l\u2019ordre, ou pas. Chaque tome finit o\u00F9 il finit.', seriesOf: (t, v) => t + ' \u00B7 ' + v, seriesWriting: 'En cours d\u2019\u00E9criture',
    toastSequel: v => v + ' ouvert. La page blanche attend, et la pr\u00E9c\u00E9dente histoire reste intacte.',
    endedLine: (n, total) => 'Vous l\u2019avez décidé à deux. ' + n + ' tours, ' + total + ' mots, zéro retour en arrière.',
    turnsCount: w => w + ' tours', theEnd: d => 'Terminée le ' + d, ranOutYours: 'votre tour est écoulé', ranOutTheirs: n => 'le tour de ' + n + ' est écoulé',
    proposesEnd: n => n + ' propose la fin', toAnswer: t => t + ' pour répondre', chapterAwaits: w => 'le chapitre ' + w + ' attend', remain: t => 'il reste ' + t, theirTurnLow: n => 'au tour ' + vfDe(cap(n)), isWriting: n => cap(n) + ' est en train d\u2019écrire\u2026', youProposed: 'vous avez proposé la fin',
    reopened: (mine, n, per) => 'Rouverte. ' + (mine ? 'Votre tour' : 'Au tour de ' + cap(n)) + ', ' + per + ' au compteur.',
    rescued: (mine, n, per) => 'Sauvée. ' + (mine ? 'Vous repartez' : cap(n) + ' repart') + ' avec ' + per + ' de plus.',
    priceFree: 'Votre premi\u00E8re histoire est offerte. Ensuite, 1,99\u00A0\u20AC par histoire.', pricePaid: '1,99\u00A0\u20AC pour une histoire de n\u2019importe quelle dur\u00E9e.',
    toolItalic: 'Italique', chapterMark: 'Nouveau chapitre', chapterAddLbl: 'Commencer un nouveau chapitre ?', chapterAddShort: 'Nouveau chapitre\u00A0?', chapterFirstLbl: 'Ouvrir le chapitre 1 ?', titleHintLine: 'Pour changer le titre de l’histoire, cliquez sur le crayon en haut à droite.', privateLine: n => cap(n) + ' ne voit rien tant que vous n’avez pas validé.', sealKicker: 'Tour validé', sealTitle: n => 'La plume passe à ' + n, sealSub: (n, per) => cap(n) + ' a ' + per + ' pour écrire la suite.', sealSubWait: 'Votre texte attend votre coauteur.', propOnLabel: 'Fin proposée', proposalShort: n => cap(n) + ' la recevra avec votre texte. Le titre actuel sera proposé comme titre final.', propUndo: 'Annuler', chapterTitlePh: 'Ex\u00A0: La chambre du fond', toolIndent: 'Alin\u00E9a', writeCta: 'Écrire la suite \u2192', answerCta: 'Répondre \u2192', readCta: 'Lire \u2192', leftTag: 'quittée', leftOn: d => 'Quittée le ' + d,
    allPens: 'Toutes les plumes sont dans votre main en ce moment.', seeEvery: 'Vous verrez chaque mot dès la validation, et pas un avant.',
    restLabel: n => 'Terminées \u00B7 ' + n + (n === 1 ? ' histoire' : ' histoires') + ' \u2192',
    libraryLabel: n => 'Biblioth\u00E8que \u00B7 ' + n + (n === 1 ? ' histoire termin\u00E9e' : ' histoires termin\u00E9es') + ' \u2192',
    draftStatus: (w, sv) => w + (w === 1 ? ' mot' : ' mots') + (sv === 'saving' ? ' \u00B7 enregistrement\u2026' : sv === 'saved' ? ' \u00B7 brouillon enregistré' : ''),
    toastProposalOn: n => 'Noté. Validez votre chapitre et ' + cap(n) + ' reçoit la proposition avec.', toastProposalOff: 'Proposition retirée. L\u2019histoire continue.',
    toastCommitted: (tick, later, ch, n, per) => 'Validé' + (tick ? ' comme nouveau chapitre' : later ? ' comme nouveau chapitre, titre à venir' : ch ? ' sous « ' + ch + ' »' : '') + '. Le compte à rebours de ' + cap(n) + ' (' + per + ') commence maintenant.',
    toastTheEnd: 'Fin. Bien joué, tous les deux.', toastLapsed: 'Proposition caduque. La plume est à vous.', toastPeriod: l => 'Les tours durent maintenant ' + l + '. Le compteur s\u2019est ajusté.',
    toastCopied: 'Lien copié. Envoyez-le à quelqu\u2019un qui a des opinions.', shareShort: 'Partager', sqKicker: t => 'Suite de \u00AB\u00A0' + t + '\u00A0\u00BB', sqCta: n => 'Proposer \u00E0 ' + n, sqFoot: n => n + ' re\u00E7oit l\u2019invitation. La page blanche est \u00E0 vous en attendant. Le d\u00E9compte d\u00E9marre \u00E0 son acceptation.', shareEndHead: 'Elle mérite d\u2019être lue. Faites-la circuler.', shareClose: 'Fermer', toastRenamed: 'Chapitre renommé.', toastCleared: 'Titre effacé. Juste le numéro maintenant.',
    pairHintInvite: 'Le lien vous attend sur la page de l\u2019histoire. Qui accepte l\u2019invitation prend l\u2019autre plume. Commencez l\u2019histoire quand vous voulez. Le décompte ne démarre qu\u2019à son acceptation.', pairHintRandom: 'Vous êtes jumelé avec la prochaine personne qui demande un inconnu dans votre langue. Si quelqu\u2019un attend déjà, vous le rejoignez aussitôt. N\u2019importe qui. C\u2019est ça le plaisir.',
    priceTagFree: 'Votre histoire gratuite', priceTagPaid: '1,99\u00A0\u20AC \u00B7 une histoire de toute dur\u00E9e', ctaFree: 'Commencer à écrire', ctaPaid: 'Payer 1,99\u00A0\u20AC et commencer',
    arrivalOk: 'C\u2019est parti\u00A0!', invGotIt: 'Compris\u00A0!', vfStart: '\u00C9crire une histoire \u00E0 deux', vfWithSub: 'Vous \u00E9crirez chacun votre tour, un chapitre \u00E0 la fois.', vfSkip: 'Je ne sais pas encore', vfCommit: () => 'Valider', vfWithTitle: n => 'Avec ' + n, vfArrHead: 'Bienvenue\u00A0!', vfArrNote: n => '\u00C9crivez ici le d\u00E9but de votre histoire et validez-le. Vous recevrez alors le lien pour inviter ' + (n || 'votre coauteur') + '.', vfValSub: n => 'Deux petites questions avant de l\u2019envoyer \u00E0 ' + (n || 'votre coauteur') + '.', vfSuHead: 'Plus qu\u2019une \u00E9tape\u00A0!', vfSuLead: () => 'Vous pourrez ainsi conserver votre histoire et recevoir un e-mail \u00E0 chaque fois que c\u2019est \u00E0 vous d\u2019\u00E9crire.', vfBackText: 'Revenir \u00E0 mon texte', vfBuyHead: 'Nouvelle histoire', vfBuyGoWord: 'Cr\u00E9er mon histoire pour', vfBuyPrice: '1,99\u00A0\u20AC', vfBuyItem: '', vfBuyNote: '1,99\u00A0\u20AC, une seule fois, pour toute l\u2019histoire, aussi longue soit-elle.', vfBuyGo: 'Commencer pour 1,99\u00A0\u20AC', vfSureHead: '\u00CAtes-vous s\u00FBr de vouloir payer\u00A0?', vfSureBody: '', vfSureYes: 'Oui, payer 1,99\u00A0\u20AC', vfSureYesWord: 'Oui, payer', vfSureNo: 'Annuler', vfWhoHead: 'Avec qui souhaitez-vous \u00E9crire\u00A0?', vfWhoNewLabel: 'Nouvel ami', vfWhoNamePh: 'Le pr\u00E9nom de votre ami', vfWhoPastSub: 'D\u00E9j\u00E0 \u00E9crit ensemble', vfWhoGo: 'Cr\u00E9er mon histoire', vfBuyToast: 'Paiement valid\u00E9. La page blanche vous attend\u00A0!', shareSubLive: 'Envoyez-leur ce lien\u00A0: ils pourront suivre l\u2019histoire au fil de son \u00E9criture\u00A0!', shareOngoing: 'L\u2019histoire est encore en cours\u00A0: ce lien affiche toujours les derniers passages valid\u00E9s et se met \u00E0 jour tout seul.', readToBeCont: '\u00C0 suivre\u2026', readTurnLine: n => 'C\u2019est au tour ' + vfDe(n) + ' d\u2019\u00E9crire la suite.', readComeBack: 'Revenez bient\u00F4t pour lire la suite\u00A0!', readToBeContSub: 'Cette histoire s\u2019\u00E9crit en ce moment. Revenez bient\u00F4t pour lire la suite\u00A0!', vfBackWelcome: '\u2190 Accueil', vfInvHead: n => 'Invitez ' + n, vfInvLead: n => 'Envoyez ce lien \u00E0 ' + n + '\u00A0: il lui permettra de rejoindre votre histoire et d\u2019\u00E9crire la suite.', vfHint: () => 'Votre texte s\u2019enregistre automatiquement sur cet appareil.', vfValHead: () => 'Derniers r\u00E9glages', vfTitlePh2: 'La lettre jamais envoy\u00E9e', vfTitleQ: 'Avez-vous d\u00E9j\u00E0 un titre en t\u00EAte\u00A0?', vfTitleLaterQ: 'Je le choisirai plus tard', vfTitleLabel: 'Le titre de votre histoire', vfTitlePh: 'Le titre de votre histoire', vfTitleNote: 'Facultatif\u00A0: vous pourrez le choisir ou le changer plus tard.', vfPerLabel: 'Combien de temps chacun aura-t-il pour \u00E9crire la suite\u00A0?', vfPerNote: 'Quand c\u2019est son tour, chacun a ce temps pour \u00E9crire sa suite. On vous envoie un rappel avant la fin.', vfValGo: 'Continuer', arrivalNoteJoin: (n, g) => n + ' vous invite \u00E0 \u00E9crire une histoire \u00E0 deux. L\u2019histoire est rang\u00E9e dans Mes histoires. Vous pouvez y revenir \u00E0 tout moment\u00A0!', arrivalHead: n => 'Bienvenue, ' + n + '\u00A0!', arrivalNote: 'Votre histoire est cr\u00E9\u00E9e et rang\u00E9e dans Mes histoires. Vous pouvez y revenir \u00E0 tout moment\u00A0!', arrivalNoteVF: p => '\u00C9crivez votre premier chapitre ici, \u00E0 votre rythme\u00A0: il s\u2019enregistre tout seul.\nQuand il est pr\u00EAt, cliquez sur \u00AB\u00A0Valider votre tour\u00A0\u00BB. Votre coauteur re\u00E7oit alors la main pour \u00E9crire la suite.\nChacun a ' + p + ' pour \u00E9crire son tour.', toastFree: 'La page blanche attend.', toastPaid: 'Payé. La page blanche attend.',
    payItemRescue: t => 'Sauvetage \u00B7 ' + t, payItemNew: 'Une histoire \u00B7 autant de chapitres qu\u2019il en faut',
    payNoteReopen: 'Rouvre l\u2019histoire pour un autre tour. La plume va à qui n\u2019a pas écrit en dernier.', payNoteWake: 'Réveille l\u2019histoire, vous met la plume en main et relance le compteur.',
    payNoteNew: 'Un paiement, une histoire, quelle que soit sa dur\u00E9e, deux semaines ou cinq mois. Votre coauteur ne paie rien.',
    payItemSub: 'Plume d\u2019h\u00F4te \u00B7 mensuel', payItemPass: 'Pass une histoire \u00B7 toute dur\u00E9e',
    payNoteSub: 'Ouvrez autant d\u2019histoires que vous pouvez en tenir, aussi longtemps qu\u2019elles durent. Tous vos invit\u00E9s \u00E9crivent gratuitement. R\u00E9siliable chaque mois. Les histoires en cours restent toujours finissables.',
    payNotePass: 'Une histoire, quelle que soit sa dur\u00E9e, sans abonnement. Votre coauteur ne paie rien.',
    priceSub: '2,99 €', paySubTitle: 'S\u2019abonner', subscribe: 'S\u2019abonner', takePass: 'Prendre un pass', currentPlan: 'En cours',
    toastSub: 'Plume d\u2019h\u00F4te en main. Invitez qui vous voulez. Ils ne paient rien.', toastPass: 'Pass en main. Votre prochaine histoire est couverte, quelle que soit sa dur\u00E9e.',
    // Notebook shared by the two authors (Notebook.jsx).
    book: { title: 'Carnet \u00E0 deux', off: n => 'Une page de notes \u00E0 deux, en dehors de l\u2019histoire\u00A0: personnages, lieux, id\u00E9es\u2026' + (n ? ' Elle s\u2019ouvre aussi pour ' + n + '.' : '') + ' Rien de tout cela n\u2019appara\u00EEt dans l\u2019histoire.', on: 'Si vous le d\u00E9sactivez, il dispara\u00EEt seulement pour vous. Vos notes reviendront intactes en le r\u00E9activant.', tipMine: n => 'Votre carnet est ici. ' + n + ' le voit aussi.', tipTheirs: n => n + ' a ouvert un carnet pour vous deux\u00A0: personnages, lieux, id\u00E9es\u2026', gotIt: 'Compris', fresh: 'Du nouveau', back: 'Retour \u00E0 l\u2019histoire', trash: 'Supprim\u00E9es r\u00E9cemment', daysLeft: n => n === 1 ? '1 jour restant' : n + ' jours restants', restore: 'R\u00E9cup\u00E9rer', pages: 'Pages du carnet', page: 'Page du carnet', add: '+ Page', untitled: 'Sans nom', name: 'Nom de la page', placeholder: '\u00C9crivez ici\u2026', delPage: 'Supprimer la page', delAsk: 'Supprimer cette page\u00A0?', delBody: t => '\u00AB\u00A0' + t + '\u00A0\u00BB dispara\u00EEtra pour vous deux. Vous pourrez la r\u00E9cup\u00E9rer pendant 30 jours.', del: 'Supprimer', cancel: 'Annuler', close: 'Fermer', deletedBy: (n, t) => n + ' a supprim\u00E9 la page \u00AB\u00A0' + t + '\u00A0\u00BB.', tools: 'Mise en forme', tSize: 'Taille du texte', tBold: 'Gras', tItalic: 'Italique', tUnder: 'Soulign\u00E9', tCenter: 'Centrer', tList: 'Liste', tImage: 'Image', tUndo: 'Annuler', tRedo: 'R\u00E9tablir', kBold: 'G', kUnder: 'S', sizes: ['Petit', 'Normal', 'Grand', 'Tr\u00E8s grand'], imgOff: 'Retirer l\u2019image', imgAlt: n => 'Image ajout\u00E9e par ' + n, imgAdding: 'Ajout de l\u2019image\u2026', imgBad: 'Cette image n\u2019a pas pu \u00EAtre lue. Essayez une photo JPG ou PNG.', imgFull: 'L\u2019image n\u2019a pas \u00E9t\u00E9 ajout\u00E9e. Un carnet contient 20 images au maximum.', notSaved: 'Vos derni\u00E8res notes ne sont pas encore enregistr\u00E9es. V\u00E9rifiez votre connexion.', loadErr: 'Cette page n\u2019a pas pu s\u2019ouvrir.', retry: 'R\u00E9essayer', netErr: 'Un probl\u00E8me est survenu. R\u00E9essayez.' },
    // Notes between the two authors (Notes.jsx).
    notes: { open: n => 'Petits mots avec ' + n, unread: n => n === 1 ? '1 non lu' : n + ' non lus', slip: n => '+ Glisser un mot \u00E0 ' + n, add: n => '+ Nouveau mot pour ' + n, field: n => 'Un mot pour ' + n, placeholder: '\u00C9crivez votre mot ici\u2026', remove: 'Retirer le mot', send: 'Envoyer', cancel: 'Annuler', edit: 'Modifier', save: 'Enregistrer', delete: 'Supprimer', deleteAsk: 'Supprimer ce mot\u00A0?', keep: 'Non', tooLate: n => n + ' vient de lire ce mot\u00A0: il ne peut plus \u00EAtre modifi\u00E9.', netErr: 'Un probl\u00E8me est survenu. R\u00E9essayez.', close: 'Fermer', prev: 'Mot pr\u00E9c\u00E9dent', next: 'Mot suivant', pos: (i, n) => i + ' sur ' + n, fresh: 'Nouveau', left: n => 'Encore ' + n + (n === 1 ? ' caract\u00E8re' : ' caract\u00E8res'), full: 'Maximum atteint', sent: n => 'Mot envoy\u00E9 \u00E0 ' + n + '.', failed: 'Votre mot n\u2019est pas parti. R\u00E9essayez.', tip: n => 'Un petit mot \u00E0 dire \u00E0 ' + n + ', en dehors de l\u2019histoire\u00A0? C\u2019est ici.', gotIt: 'Compris', now: '\u00E0 l\u2019instant', today: 'aujourd\u2019hui', yesterday: 'hier', daysAgo: n => 'il y a ' + n + ' jours' },
    commitTitle: 'Valider votre tour ?', commitOpens: (n, nm) => 'Ce tour ouvrira le chapitre ' + n + (nm ? ' : « ' + nm + ' ».' : ', sans titre pour l\u2019instant.'), commitOpensPlain: n => 'Ce tour ouvrira le chapitre ' + n + '.', commitBody: (n, per) => cap(n) + ' accédera à votre texte immédiatement et aura ' + per + ' pour y répondre.', commitBodyAwait: (n, per) => cap(n) + ' n\u2019a pas encore accepté l\u2019invitation, son décompte démarrera à partir de ce moment-là.', retouchTip: 'Retoucher\u00A0?', retouchTitle: 'Retoucher votre passage', toastRetouched: 'Passage retouché.', commitBodyRandom: () => 'Le jumelage est en cours, le décompte de votre coauteur démarrera dès qu\u2019il vous aura rejoint.', toastCommittedAwait: (n, g) => 'Validé. ' + cap(n) + ' le découvrira en acceptant l\u2019invitation, pas de décompte d\u2019ici là.',
    swatchTaken: n => 'à ' + n, inkTheirs: n => 'Couleur de ' + n + ', indisponible', swatchTitle: (n, c) => n + ' écrit déjà en ' + c,
    colors: { rose: 'Rouge', terracotta: 'Orange', amber: 'Indigo', sage: 'Vert', teal: 'Turquoise', sky: 'Bleu', blurple: 'Violet', plum: 'Rose' }, shadeNames: ['', 'foncé'], inkPreview: 'Il était une fois…',
  },
};
(() => {
  const un = u => (u === 'semaine' ? 'une ' : 'un ') + u;
  const fx = s => s
    .replace(/\bde 1 (semaine|jour|mois)\b(?! par)/g, (m, u) => 'd\u2019' + un(u))
    .replace(/(^|[.!?]\s+)1 (semaine|jour|mois)\b(?! par)/g, (m, pre, u) => pre + un(u).replace(/^u/, 'U'))
    .replace(/(^|[^\d,.])1 (semaine|jour|mois)\b(?! par)/g, (m, pre, u) => pre + un(u));
  const F = STR.fr;
  for (const k of Object.keys(F)) if (typeof F[k] === 'function') { const f = F[k]; F[k] = (...a) => { const r = f(...a); return typeof r === 'string' ? fx(r) : r; }; }
})();
const T = () => STR[LANG];
const fdTrack = () => {};
const FD = {
  fr: { headLocked: 'Votre histoire est prête', headWith: 'Avec qui voulez-vous écrire\u00A0?', headIntro: 'Écrivez ici le début de votre histoire', introName: 'Vous \u00E9crirez chacun \u00E0 votre tour la suite de l\u2019histoire. Qui sait o\u00F9 cela vous m\u00E8nera\u00A0?', introNamePh: 'Julie', introStart: 'Le début de votre histoire', introStartPh: 'À vous de jouer\u00A0!', introGo: 'Continuer', lead: 'Il ne manque plus que votre coauteur. Ouvrez l\u2019histoire pour obtenir votre lien d\u2019invitation.', locked: 'Verrouillé', priceNote: '1,99\u00A0\u20AC, une seule fois, pour toute l\u2019histoire.', pay: 'Ouvrir mon histoire pour', price: '1,99\u00A0\u20AC',
    headSorry: 'Merci d\u2019être là si tôt\u00A0!', headKeep: 'Votre début d\u2019histoire', keepBody: 'Si vous souhaitez garder votre début d\u2019histoire, vous pouvez le copier ici et le conserver en attendant le lancement\u00A0!', copy: 'Copier le texte', copied: 'Copié\u00A0!', sorryBody: 'Twist My Story n\u2019est pas encore ouvert, et rien ne vous a été débité.', offer: 'Pour vous remercier, nous vous offrons votre première histoire. Indiquez-nous votre e-mail, on vous envoie le lien au lancement\u00A0!', emailPh: 'votre@email.fr', noSpam: 'Un seul e-mail, à l\u2019ouverture. Jamais de spam.', submit: 'Réserver mon histoire offerte', noThanks: 'Non merci', errEmpty: 'Indiquez votre e-mail.', errBad: 'Cet e-mail semble incomplet.',
    headDone: 'C\u2019est noté.', donePre: 'On vous écrit à ', donePost: ' dès le lancement. Vous trouverez dans ce mail le lien pour commencer votre histoire gratuitement\u00A0!', close: 'Fermer' },
  en: { headLocked: 'Your story is ready', headWith: 'Who would you like to write with?', headIntro: 'Write the beginning of your story here', introName: 'You\u2019ll take turns writing what happens next. Who knows where it will take you?', introNamePh: 'Julie', introStart: 'The beginning of your story', introStartPh: 'Your move!', introGo: 'Continue', lead: 'All it needs now is your co-author. Open the story to get your invitation link.', locked: 'Locked', priceNote: '\u20AC1.99, once, for the whole story.', pay: 'Open my story for', price: '\u20AC1.99',
    headSorry: 'Thanks for being here so early!', headKeep: 'Your story opening', keepBody: 'If you\u2019d like to keep your story opening, you can copy it here and save it until launch!', copy: 'Copy text', copied: 'Copied!', sorryBody: 'Twist My Story isn\u2019t open yet, and you haven\u2019t been charged anything.', offer: 'To thank you, your first story is on us. Just give us your e-mail, and we\u2019ll send you the link at launch!', emailPh: 'you@email.com', noSpam: 'One e-mail, when we open. Never any spam.', submit: 'Save my free story', noThanks: 'No thanks', errEmpty: 'Enter your e-mail.', errBad: 'This e-mail doesn\u2019t look right.',
    headDone: 'Noted.', donePre: 'We\u2019ll write to ', donePost: ' at launch. Inside, you\u2019ll find the link to start your story for free!', close: 'Close' }
};
const inkName = (L, p) => { const n = L.colors[p.hue] || p.name, s = (L.shadeNames || [])[p.shade]; return s ? (LANG === 'fr' ? n + ' ' + s : cap(s) + ' ' + n.toLowerCase()) : n; };
const NEUTRAL = 'var(--color-neutral-500)';
const css = id => (PALETTE.find(p => p.id === id) || PALETTE[0]).css;
const ink = id => (PALETTE.find(p => p.id === id) || PALETTE[0]).ink;
const fmtDateY = ts => new Date(ts).toLocaleDateString(T().locale, { month: 'short', day: 'numeric', year: 'numeric' });
const fmtDate = ts => new Date(ts).toLocaleDateString(T().locale, { month: 'short', day: 'numeric' });
// "14 janvier", "1er janvier" / "January 14".
const fmtDay = ts => new Date(ts).toLocaleDateString(T().locale, { month: 'long', day: 'numeric' }).replace(/^1 /, '1er ');
const fmtLeft = ms => {
  const U = T().units;
  if (ms <= 0) return '0' + U.m;
  const d = Math.floor(ms / DAY), h = Math.floor(ms % DAY / HOUR), m = Math.floor(ms % HOUR / MIN), s = Math.floor(ms % MIN / 1000);
  if (d) return d + U.d + ' ' + h + U.h;
  if (h) return h + U.h + ' ' + String(m).padStart(2, '0') + U.m;
  return m + U.m + ' ' + String(s).padStart(2, '0') + U.s;
};
const words = t => (String(t || '').match(/\S+/g) || []).length;
const numWord = n => T().numWord(n);
const plural = (n, u) => numWord(n) + ' ' + T()[u] + (n === 1 ? '' : T().pluralS);
const leftWords = ms => {
  if (ms <= 0) return T().outOfTime;
  const d = Math.floor(ms / DAY), h = Math.floor(ms % DAY / HOUR), m = Math.floor(ms % HOUR / MIN);
  if (d) return plural(d, 'day') + (h ? ', ' + plural(h, 'hour') : '');
  if (h) return plural(h, 'hour') + (m ? ', ' + plural(m, 'minute') : '');
  return plural(Math.max(m, 1), 'minute');
};
const durLeft = ms => {
  const L = T(), U = L.units;
  if (ms <= 0) return L.outOfTime;
  const d = Math.floor(ms / DAY), hh = Math.floor(ms % DAY / HOUR), m = Math.floor(ms % HOUR / MIN);
  if (d) return d + U.d + ' ' + hh + U.h;
  if (hh) return hh + U.h + ' ' + m + U.m;
  return Math.max(m, 1) + U.m;
};
const leftDigits = ms => {
  const L = T(), U = L.units;
  if (ms <= 0) return L.outOfTime;
  const d = Math.floor(ms / DAY), hh = Math.floor(ms % DAY / HOUR), m = Math.floor(ms % HOUR / MIN);
  const dayWord = n => n + ' ' + L.day + (n === 1 ? '' : L.pluralS);
  if (d) return L.leftPrefix + ' ' + dayWord(d) + ' ' + hh + U.h;
  if (hh) return L.leftPrefix + ' ' + hh + U.h + ' ' + m + U.m;
  return L.leftPrefix + ' ' + Math.max(m, 1) + U.m;
};
const roman = n => { const R = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, c] of R) while (n >= v) { s += c; n -= v; } return s + '.'; };
const vfDe = n => /^[aeiouyh\u00E0\u00E2\u00E4\u00E9\u00E8\u00EA\u00EB\u00EE\u00EF\u00F4\u00F6\u00F9\u00FB\u00FC\u0153\u00E6]/i.test(n) ? 'd\u2019' + n : 'de ' + n;
const vfQue = n => /^[aeiouy\u00E0\u00E2\u00E4\u00E9\u00E8\u00EA\u00EB\u00EE\u00EF\u00F4\u00F6\u00F9\u00FB\u00FC\u0153\u00E6]/i.test(n) ? 'qu\u2019' + n : 'que ' + n;
// "mardi à 18 h" / "Tuesday at 6 pm": a time in the next days, on this person's clock.
const fmtSoon = ms => {
  const d = new Date(ms), fr = LANG !== 'en';
  const day = d.toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { weekday: 'long' });
  return fr ? day + ' à ' + d.getHours() + '\u00A0h' + (d.getMinutes() ? '\u00A0' + String(d.getMinutes()).padStart(2, '0') : '') : day + ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '').toLowerCase();
};
const hoursLeft = ms => { const m = Math.max(1, Math.ceil(ms / MIN)); return m > 60 ? Math.ceil(m / 60) + '\u00A0h' : m + '\u00A0min'; };
// Something is really written in this draft (same rule as has_draft in supabase/pen.sql).
const written = html => !!String(html || '').replace(/<[^>]*>|&nbsp;|[\s\u00a0]/g, '');
// The other author asked for the pen while the late one had a draft: it is theirs at `until`. Same rule in lib/schedule.ts.
const penClaim = s => s.penClaim && s.status === 'active' && !s.leftBy && s.penClaim.by !== s.turn && s.penClaim.for === s.deadline ? s.penClaim : null;
const PEN_CLEAR = s => ({ ...(s.penClaim ? { penClaim: null } : {}), ...(s.lateOk ? { lateOk: null } : {}), ...(s.penWonAt ? { penWonAt: null } : {}) });
// This turn was won after the late author's 48 hours: they may still commit whenever the new holder's page is empty (lateOk).
const lateWindow = s => s.status === 'active' && !s.leftBy && !!s.penWonAt && !(s.penTakenAt > s.penWonAt) && !(s.chapters || []).some(c => c.at > s.penWonAt);
const FORGOTTEN = 30 * DAY; // nobody moved for a month after the deadline (same as the last e-mail, lib/schedule.ts)
// A turn starts: the length agreed by both authors (nextPeriod) takes effect now. The turn already running never changes,
// so its deadline and reminders stay right. nextPeriod is only written when it was set, to not erase an agreement saved at the same moment.
const turnDays = s => s.nextPeriod || s.period;
const startTurn = s => ({ deadline: Date.now() + turnDays(s) * DAY, ...(s.pause ? { pause: null } : {}), ...(s.nextPeriod ? { period: s.nextPeriod, nextPeriod: null } : {}) });
// Pause (Settings, on one's own turn): `pause` = { by, at, until }. The deadline is moved at once to what it will be after
// the pause, so the story resumes by itself on time, with nothing to save. Same rule in lib/schedule.ts (isPaused).
const PAUSES = [7, 14, 30], PAUSE_MIN_LEFT = 2 * DAY;
const isPaused = (s, now) => !!s.pause && !s.pause.resumedAt && s.status === 'active' && !s.leftBy && s.pause.by === s.turn && now < s.pause.until && s.pause.until < s.deadline;
const startPause = (s, days) => { const at = Date.now(), until = at + days * DAY; return { pause: { by: s.turn, at, until }, deadline: until + Math.max(s.deadline - at, PAUSE_MIN_LEFT) }; };
const endPause = s => { const at = Date.now(); return { pause: { ...s.pause, resumedAt: at }, deadline: at + s.deadline - s.pause.until }; };
// Someone else is being invited: whatever was suggested to the previous co-author no longer counts.
const dropPeriodTalk = s => (s.partner && (s.partner.pending || s.partner.invited) && (s.periodProposal || s.periodAnswer || s.nextPeriod || s.pause)) ? { ...s, periodProposal: null, periodAnswer: null, nextPeriod: null, pause: null } : s;
// Everything the "send a link" buttons need (invitation and story sharing): the phone's share menu,
// or (on a computer) e-mail, WhatsApp and copy-paste. Only the link is filled in: the words are the sender's own.
// What the link is about shows in its preview card (lib/preview.ts).
const sendVals = ({ link, cta, note, qrNote, copied, copy }) => ({
  mobile: typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches,
  cta, note, qrNote, link, copy, copyLabel: copied ? T().shareDone : T().copyLink,
  mailHref: 'mailto:?body=' + encodeURIComponent('https://' + link),
  // Gmail's web page always opens in a new tab; "Other e-mail" (mailto) depends on the computer's settings.
  gmailHref: 'https://mail.google.com/mail/?view=cm&fs=1&body=' + encodeURIComponent('https://' + link),
  waHref: 'https://wa.me/?text=' + encodeURIComponent('https://' + link),
  share: () => { navigator.share({ url: 'https://' + link }).catch(e => { if (!e || e.name !== 'AbortError') copy(); }); },
});
const periodLabel = d => T().periods[d] || T().periodFallback(d);

const labelPeople = stories => {
  const people = new Map();
  stories.forEach(s => { const p = s.partner; if (p && p.name && p.last) people.set(p.name + '|' + p.last, { first: p.name, last: p.last }); });
  const label = new Map();
  [...people.values()].forEach(a => {
    const same = [...people.values()].filter(b => b.first === a.first && b.last !== a.last);
    if (!same.length) return label.set(a.first + '|' + a.last, a.first);
    const clash = same.some(b => b.last[0].toLowerCase() === a.last[0].toLowerCase());
    label.set(a.first + '|' + a.last, a.first + ' ' + (clash ? a.last : a.last[0] + '.'));
  });
  return stories.map(s => { const p = s.partner; const l = p && p.last && label.get(p.name + '|' + p.last); return l ? { ...s, partner: { ...p, first: p.name, name: l } } : s; });
};
const KEEP = ['lighthouse', 'ferryman', 'umbrellas', 'telegraph', 'pigeons', 'nightjar', 'nightjar-v2'];
const PLAIN = { clockmaker: 2 * DAY + 5 * HOUR, ferryman: 5 * DAY + 3 * HOUR, telegraph: 4 * DAY + 7 * HOUR };
const plain = (s, now) => { if (!(s.id in PLAIN)) return s; const { leaves, claimedBy, ...r } = s; return { ...r, endProposal: null, deadline: now + PLAIN[s.id] }; };
const demoRetouch = s => { if (s.id !== 'lighthouse') return s; let done = false; return { ...s, chapters: s.chapters.map(c => { if (done || c.author !== 'me') return c; const w = c.text.split(' '); if (w.length < 12) return c; done = true; const o = w.slice(); o.splice(6, 1, o[6] + ' very'); o.splice(10, 0, 'quite'); o[3] = o[3] === 'the' ? 'a' : 'the'; return { ...c, edited: true, original: o.join(' ') }; }) }; };
const seed = now => labelPeople(seedRaw(now).filter(s => KEEP.includes(s.id)).map(s => s.chapters && s.chapters[0] && s.chapters[0].author && s.chapters[0].author !== 'me' ? { ...s, colors: { me: 'sky', partner: 'amber-1' } } : s).map(s => demoRetouch(plain(s, now))));
const seedRaw = now => {
  const lh = now + 4 * DAY + 6 * HOUR + 12 * MIN, sw = now + 11 * HOUR + 42 * MIN, um = now - 3 * DAY, pg = now - 8 * DAY, sg = now - 12 * DAY, tg = now - 2 * DAY - 5 * HOUR, sc = now - 2 * DAY;
  return [
    { id: 'lastcall', graceDemo: true, title: 'The Beekeeper\u2019s Second Wife', partner: { name: 'Margot', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'me', deadline: now - 5 * HOUR, endProposal: null, chapters: [
      { author: 'partner', at: now - 15 * DAY, text: 'The village said the beekeeper had married again, though nobody had seen the wedding, and nobody had seen the wife, only her washing on the line every Tuesday: three white dresses, always three.' },
      { author: 'me', at: now - 12 * DAY, text: 'Agathe from the bakery swore the dresses were never the same size. Small, medium, and one so large it could have clothed the church bell. She kept a notebook about it, hidden under the flour sacks.' },
      { author: 'partner', at: now - 7 * DAY - 5 * HOUR, text: 'On the first warm morning of May, the hives went silent. Not one bee left them. And on the line, for the first time, there were four dresses.' },
    ] },
    { id: 'declined', title: 'The Last Train to Ostend', partner: { name: 'Priya', last: 'Shah', g: 'f', declined: true }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'partner', deadline: now + 7 * DAY, endProposal: null, chapters: [
      { author: 'me', at: now - 1 * DAY, text: 'The last train to Ostend left at 11:52, and Margit had been on the platform since ten, holding a ticket she had no intention of using and a suitcase that was not hers.' },
    ] },
    { id: 'rematch', title: '', partner: { name: 'Hugo', g: 'm' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'partner', deadline: now - 2 * HOUR, endProposal: null, chapters: [
      { author: 'me', at: now - 7 * DAY - 2 * HOUR, text: 'Nobody in the village could say when the bell had last rung, only that it rang now, every night at 2:14, from a tower that had no bell in it.' },
    ] },
    { id: 'acceptedafter', title: 'The Glass Orchard', acceptedNew: true, partner: { name: 'Maya', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'partner', deadline: now + 7 * DAY - 3 * HOUR, endProposal: null, chapters: [
      { author: 'me', at: now - 2 * DAY, text: 'The orchard had been planted in glass by a man who hated fruit, and every autumn the trees rang instead of dropping anything.' },
    ] },
    { id: 'matchedafter', title: '', acceptedNew: true, partner: { name: 'Inès', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'partner', deadline: now + 7 * DAY - 1 * HOUR, endProposal: null, chapters: [
      { author: 'me', at: now - 1 * DAY, text: 'The last ferry of the season left without its captain, who stood on the pier waving it off as though that had been the plan all along.' },
    ] },
    { id: 'accepted', title: '', acceptedNew: true, partner: { name: 'Tomás', g: 'm' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'me', deadline: now + 7 * DAY, endProposal: null, chapters: [] },
    { id: 'declined3', title: '', partner: { name: 'Léa', last: 'Martin', g: 'f', declined: true }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'me', deadline: null, endProposal: null, chapters: [] },
    { id: 'declined2', title: 'A Hotel With No Ground Floor', partner: { name: 'Nadim', g: 'm', declined: true }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'partner', deadline: now + 7 * DAY, endProposal: null, chapters: [
      { author: 'me', at: now - 3 * HOUR, text: 'The Hotel Aubade had forty rooms, a lift, a very good breakfast, and no ground floor. Guests arrived by stepping off the tram at the second floor, and nobody had ever asked what was underneath.' },
    ] },
    { id: 'blankinvite', inbound: true, title: '', partner: { name: 'Clara', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'partner', deadline: now + 7 * DAY, endProposal: null, chapters: [] },
    { id: 'tailor', inbound: true, title: 'The Tailor of Small Hours', partner: { name: 'Jonah', g: 'm' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'me', deadline: now + 7 * DAY, endProposal: null, chapters: [
      { author: 'partner', at: now - 6 * HOUR, text: 'The tailor on Marrow Street only worked between two and four in the morning, and only on clothes for people who had not been born yet. Nobody knew how he got the measurements. His waiting list was eleven years long, and the first name on it, in faded ink, was yours.' }
    ] },
    { id: 'lighthouse', title: 'The Lighthouse That Blinked Twice', partner: { name: 'Jonah', g: 'm' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'me', deadline: lh, endProposal: null, chapters: [
      { author: 'partner', at: lh - 92 * DAY, chapter: 'One — The Shoebox', text: 'The lighthouse at Gull Point had one job, and for two hundred years it did that job with the smug reliability of a grandfather clock. Then, on a Tuesday in October, it blinked twice. Nobody would have noticed, except that Odette Marsh was on the beach at three in the morning, burying a very specific shoebox.' },
      { author: 'me', at: lh - 88 * DAY, text: 'Odette did not, at first, connect the blink with the shoebox. She connected it with her ex-husband, because she connected most things with her ex-husband. But the second blink came exactly as the shovel touched the lid, and lighthouses, as a rule, do not have opinions about shoeboxes.' },
      { author: 'partner', at: lh - 82 * DAY, text: 'Up in the gallery, the keeper watched her through a telescope older than the lighthouse and slightly older than him. His name was Pell. He had blinked the lamp on purpose. Once for hello. Twice for: I know what’s in the box.\n\nHe did not, in fact, know what was in the box. But he had kept a lighthouse for forty-one years, and in that time he had learned that people who bury things at three in the morning want, more than anything, to be asked about it.' },
      { author: 'me', at: lh - 77 * DAY, chapter: 'Two — Blinking Back', text: 'What Pell did not expect was for her to blink back. Odette raised her flashlight, clicked it twice, then once, then held the beam steady on his window. He did not know what that meant. Neither, honestly, did she. It felt to both of them like the start of a much worse idea.' },
      { author: 'partner', at: lh - 71 * DAY, text: 'The next night she came back with a bigger flashlight and a folding chair. She sat at the tideline facing the tower, and at exactly three she clicked twice. The lamp answered. Twice.\n\nThey did this for a week. It was, Odette reflected, the longest conversation she had had with anyone since the divorce, and nobody had said a single word.' },
      { author: 'me', at: lh - 66 * DAY, text: 'On the eighth night the lamp did something new. Three long, three short, three long. Odette had to look it up on her phone, squinting against the glare, salt drying on the screen. It was not, as she had feared, an SOS. Pell was simply spelling, very slowly, the word TEA.' },
      { author: 'partner', at: lh - 60 * DAY, text: 'The stairs to the gallery numbered one hundred and eighty-six. Odette counted them because counting was better than thinking about what she was doing, which was climbing a lighthouse at three in the morning to have tea with a stranger who had watched her bury a box.\n\nPell had two mugs out. Neither matched. He gestured at the second one as if she had been expected for years.' },
      { author: 'me', at: lh - 55 * DAY, chapter: 'Three — One Hundred and Eighty-Six Steps', text: '“I should tell you,” Pell said, pouring, “that I didn’t see what was in the box.”\n\n“Then why did you blink twice?”\n\n“Because you looked like someone who needed to be seen doing it.” He handed her the mug. “Also, I was bored. Forty-one years is a lot of horizon.”' },
      { author: 'partner', at: lh - 49 * DAY, text: 'Odette told him. Not everything, but the shape of it: the letters, twelve years of them, written to a man who had never once written back and who had, in the end, left with the good saucepans and the dog. She had burned nothing. Burning felt like a decision. Burying felt like a place to put it until she had one.' },
      { author: 'me', at: lh - 44 * DAY, text: 'Pell listened the way the sea listens, which is to say completely and without offering advice. When she finished he set his mug down on the brass rail, looked out at the black water, and said the only thing he had been thinking the whole time.\n\n“The tide comes up over that spot in November.”' },
      { author: 'partner', at: lh - 38 * DAY, text: 'They dug it up together on a night with no moon. The shoebox was already soft at the corners. Odette carried it up the one hundred and eighty-six steps and set it on the table between the two mugs, and neither of them opened it, and both of them were relieved.\n\n“It can live here,” Pell said. “Things keep, up high.”' },
      { author: 'me', at: lh - 33 * DAY, chapter: 'Four — Things Keep', text: 'Winter came in sideways. Odette began arriving at nine instead of three, then at seven, then with groceries. She learned the lamp’s rhythm, the four-second turn, the way the whole tower hummed faintly in a north wind. She learned that Pell had a daughter in Halifax he called on Sundays and a wife in the churchyard he visited on Thursdays, and that he had not, until October, told anyone about either.' },
      { author: 'partner', at: lh - 27 * DAY, text: 'The letter from the Coast Guard arrived in January. Automation, it said. Efficiency. A light that did not need a keeper, installed by spring. Pell read it twice, folded it into a neat square, and placed it on top of the shoebox, where it looked entirely at home.\n\n“Well,” he said. “Now we both have one.”' },
      { author: 'me', at: lh - 21 * DAY, text: 'Odette did what she did best, which was write letters that nobody answered. To the Coast Guard. To the county. To a newspaper that ran it under the headline LOCAL WOMAN LOVES LIGHTHOUSE, which was not untrue but was not, she felt, the point.\n\nPell did what he did best, which was keep the light on and say nothing, and the two approaches turned out to be equally useless.' },
      { author: 'partner', at: lh - 16 * DAY, chapter: 'Five — The Last Night', text: 'On the last night before the engineers came, they carried the shoebox down to the beach. The tide was out. The sand was hard and cold and remembered nothing.\n\n“We could open it,” Pell said.\n\n“We could,” Odette agreed, and they stood there a while, and then she put the Coast Guard letter inside with the others and closed the lid.' },
      { author: 'me', at: lh - 10 * DAY, text: 'They did not bury it. Odette tucked it under her arm and Pell climbed the one hundred and eighty-six steps one final time to switch the lamp to its new automatic brain. At the top he paused, thumb on the old brass lever, and looked back down at the beach.\n\nHe blinked the lamp twice. She clicked her flashlight twice. Then once. Then held it steady.' },
      { author: 'partner', at: lh - 4 * DAY, text: 'The new light at Gull Point turns every four seconds, exactly as it should, and has never once blinked out of turn. Ships find the harbor. Nobody watches from the gallery.\n\nBut on some nights, very late, a beam moves along the beach below it, small and stubborn, and pauses at a particular spot, and clicks twice at the dark.' },
    ] },
    { id: 'clockmaker', title: 'The Clockmaker\u2019s Last Appointment', partner: { name: 'Th\u00E9o', g: 'm' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'me', deadline: now + 5 * DAY + 3 * HOUR, endProposal: 'partner', chapters: [
      { author: 'me', at: now - 30 * DAY, text: 'Every clock in Anselm Vey\u2019s shop ran four minutes fast, on purpose, so that nobody who bought one would ever be late for anything that mattered. He kept one appointment himself, every year, on the first of March, and he never said with whom.' },
      { author: 'partner', at: now - 23 * DAY, text: 'The apprentice followed him the year she turned seventeen. He walked to the old station, bought a ticket to nowhere in particular, and sat on the bench under the broken clock until the last train had gone.' },
      { author: 'me', at: now - 16 * DAY, text: 'She asked him, on the walk home, who he had been waiting for. He said he had not been waiting. He had been keeping the bench warm, for someone who was running four minutes late, and had been for thirty years.' },
      { author: 'partner', at: now - 2 * DAY, text: 'The next March he was too ill to go, so she went instead. She sat on the bench under the broken clock, and at four minutes past the hour an old woman sat down beside her, out of breath, and said: I\u2019m sorry. I got held up.' },
    ] },
    { id: 'orchard', title: 'The Orchard Nobody Owns', partner: { name: 'Th\u00E9o', g: 'm' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'ended', endedAt: now - 5 * HOUR, turn: 'me', deadline: now, endProposal: null, titleProposal: { by: 'partner', title: 'Apples for Whoever Asks' }, chapters: [
      { author: 'me', at: now - 20 * DAY, text: 'The orchard on Hollin Road had no fence, no sign and no owner anyone could name, and every autumn it gave more apples than the village could carry.' },
      { author: 'partner', at: now - 12 * DAY, text: 'People took what they needed and left something in the crook of the oldest tree: a coin, a ribbon, once a wedding ring. Nobody ever saw the things taken away, but they were always gone by spring.' },
      { author: 'me', at: now - 5 * HOUR, text: 'The year the old tree fell, they found everything in its roots, kept, every coin and ribbon, and the ring on top, as if someone had been saying thank you back.' },
    ] },
    { id: 'matchfirst', title: '', acceptedNew: true, partner: { name: 'Sam', g: 'm' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'me', deadline: now + 7 * DAY - 3 * HOUR, endProposal: null, chapters: [] },
    { id: 'matchmine', title: '', acceptedNew: true, partner: { name: 'Camille', g: 'x' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'me', deadline: now + 7 * DAY - 2 * HOUR, endProposal: null, chapters: [
      { author: 'partner', at: now - 2 * HOUR, text: 'Le phare s\u2019était rallumé une nuit de novembre, trente ans après sa fermeture. Personne n\u2019avait la clé. Au matin, sur la dernière marche, quelqu\u2019un avait laissé une tasse de café encore chaude.' },
    ] },
    { id: 'matchsecond', title: '', acceptedNew: true, partner: { name: 'Nora', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'partner', deadline: now + 7 * DAY - 5 * HOUR, endProposal: null, chapters: [] },
    { id: 'keeper', title: '', acceptedNew: true, partner: { name: 'Léa', last: 'Moreau', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'me', deadline: now + 7 * DAY - 2 * HOUR, endProposal: null, chapters: [
      { author: 'partner', at: now - 2 * DAY, text: 'The lighthouse keeper had not seen a ship in eleven years, which was why the knock at the door, at 3 a.m., in a storm, from the sea side, was so badly received.' },
    ] },
    { id: 'sandwiches', title: 'Sandwiches of the Late Empire', partner: { name: 'Priya', last: 'Sharma', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 3, status: 'active', turn: 'partner', deadline: now - 4 * HOUR, endProposal: null, chapters: [
      { author: 'me', at: sw - 8 * DAY, text: 'The Emperor\u2019s last decree concerned bread. Specifically, the ratio of bread to filling, which he declared, in a voice that had ordered three wars, to be \u201Ca matter of civilization.\u201D The court agreed. The court always agreed. The court was mostly made of ham.' },
      { author: 'partner', at: sw - 5 * DAY, text: 'Only the Minister of Mustard dared to object, and only in writing, and only in a letter she then ate. This was standard procedure. The Empire had run on eaten letters for a century, which explained both its stability and its digestion.' },
      { author: 'me', at: sw - 3 * DAY, text: 'The decree was carried to the provinces by relay of sandwich-bearers, each trained to run exactly one league without dropping a single crumb. The seventeenth bearer, a girl named Fenna, dropped the whole thing in a river. She decided not to mention it.' },
    ] },
    { id: 'telegraph', title: 'Nobody Answers the Telegraph Office', partner: { name: 'Nadim', g: 'm' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'partner', deadline: tg, endProposal: null, chapters: [
      { author: 'me', at: tg - 26 * DAY, chapter: 'One \u2014 The Wire', text: 'The telegraph office in Cadell shut in 1974 and nobody told the wire. Every Thursday at four it still clicked out eleven words, and every Thursday at four Marta Oyelaran unlocked the door, wrote them down, and put the slip in a shoebox with the other four hundred.' },
      { author: 'partner', at: tg - 19 * DAY, text: 'The eleven words were never the same and never quite made sense, which is what kept her coming. HARBOUR CLEAR. SEND THE SMALLER ONE. DO NOT WAIT FOR ME AGAIN. Marta had tried, once, to tap a reply. The wire had gone silent for a month, the way a cat does when insulted.' },
      { author: 'me', at: tg - 12 * DAY, text: 'So she stopped answering and started filing. Chronologically first, then by mood, then — in the second winter — alphabetically, which is how she discovered that the four hundred slips used only ninety-one distinct words and that one of them was her mother\u2019s name.' },
      { author: 'partner', at: tg - 9 * DAY, chapter: 'Two \u2014 Ninety-One Words', text: 'Her mother had been a switchboard operator for eleven years and a widow for thirty-one and had never, to Marta\u2019s knowledge, sent a telegram in her life. Marta laid the slip on the counter, went home, and did not come back for three Thursdays.' },
      { author: 'me', at: tg - 5 * DAY, text: 'When she did, the wire had kept going without her. Twelve slips\u2019 worth of clicking had gone into an empty room and out again, unrecorded, unanswered, gone the way weather is gone. She sat down on the stool and understood, with a small cold shock, that this was the first time in four years anything had happened in Cadell that she had missed.' },
    ] },
    { id: 'umbrellas', title: 'Quarante parapluies', partner: { name: 'Sam', g: 'm' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'partner', deadline: now + 3 * DAY + 5 * HOUR, endProposal: null, chapters: [
      { author: 'me', at: um - 18 * DAY, text: 'Il plut pendant quarante jours, ce qui est biblique, et Gérald possédait quarante parapluies, ce qui pose problème. Il avait exactement un parapluie par jour de pluie, et le quarante et unième jour, il lui faudrait prendre une décision.' },
      { author: 'partner', at: um - 12 * DAY, text: 'Les parapluies le savaient. Les parapluies savent toujours. Ils en discutaient depuis des semaines dans le placard de l\u2019entrée, dans la langue sèche et cliquetante des baleines et des embouts, et ils étaient parvenus à un consensus qui n\u2019allait pas plaire à Gérald.' },
      { author: 'me', at: um - 7 * DAY, text: 'Le quarante et unième jour, la pluie cessa. Gérald resta sur le seuil, le parapluie numéro quarante à la main, un écossais, et ressentit le chagrin très particulier d\u2019un homme dont le système a parfaitement fonctionné et qui vient de prendre fin.' },
    ] },
    { id: 'porchlight', title: 'Porch Light (a duet)', partner: { name: 'Ruth', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 3, status: 'asleep', turn: 'me', deadline: sg, endProposal: null, chapters: [
      { author: 'me', at: sg - 20 * DAY, text: 'I left the porch light on for you\nthe way my mother used to do,\nand moths came in, and so did rain,\nand neither one of them was you.' },
      { author: 'partner', at: sg - 17 * DAY, text: 'You kept the kettle on the stove,\nyou kept the key beneath the mat,\nyou kept the year we drove all night\nand never once talked after that.' },
      { author: 'me', at: sg - 14 * DAY, text: 'So come home slow, come home late,\ncome home with nothing to explain.\nThe light’s still on, the door’s unlocked,\nand I still know your name.' },
      { author: 'partner', at: sg - 11 * DAY, text: 'I’m three states down a two-lane road\nwith a radio that only hums,\nand every town I pass at dusk\nhas someone waiting when it comes.' },
      { author: 'me', at: sg - 8 * DAY, text: 'The moths have gone, the rain has too,\nthe bulb burned out in late July.\nI didn’t change it. Thought I’d wait\nand let you find your way by sky.' },
      { author: 'partner', at: sg - 5 * DAY, text: 'So come home slow, come home late,\ncome home with nothing to explain.\nThe light’s gone dark, the door’s unlocked,\nand you still know my name.' },
    ] },
    { id: 'nightporter', title: 'The Night Porter\u2019s Ledger', partner: { name: 'Iris', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 3, status: 'active', turn: 'me', deadline: now - 4 * HOUR, endProposal: null, chapters: [
      { author: 'me', at: now - 9 * DAY, text: 'The night porter kept a ledger of everyone who came in after two. Not their names \u2014 he never asked \u2014 but what they were carrying. A cello. A birthday cake, badly held. Nothing, twice, which he underlined.' },
      { author: 'partner', at: now - 6 * DAY, text: 'The woman with the cello came back eleven nights running and never once with the same key. On the twelfth she asked him what he wrote in the book, and he turned it around and let her read.' },
      { author: 'me', at: now - 3 * DAY, text: 'She read her own entries in order, all eleven, and at the bottom of the last one, in a smaller hand: still carrying it. She closed the ledger, handed it back, and said nothing at all.' },
    ] },
    { id: 'lanterns', title: 'Nine Lanterns for a Bad Winter', partner: { name: 'Th\u00E9a', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 3, status: 'active', turn: 'partner', leaves: 1, deadline: sc, endProposal: null, chapters: [
      { author: 'me', at: sc - 24 * DAY, chapter: 'One \u2014 The Lending Shelf', text: 'The village kept nine lanterns on a shelf by the chapel door, and the rule was that you took one only if you meant to bring it back lit. In eleven winters nobody had broken the rule, which the priest called faith and the blacksmith called luck.' },
      { author: 'partner', at: sc - 17 * DAY, text: 'Then came the winter of the sixth lantern, which went out on the hill road and came back cold, carried by a boy who would not say whose hands had held it before his. The shelf was rearranged that night so the cold one sat at the end.' },
      { author: 'me', at: sc - 11 * DAY, text: 'A lantern that has gone out once goes out more easily after. Everyone knew it and nobody proved it. By February three of the nine stood cold at the end of the shelf, and the blacksmith had stopped saying the word luck at all.' },
      { author: 'partner', at: sc - 6 * DAY, chapter: 'Two \u2014 The Cold End', text: 'Th\u00E9a\u2019s grandmother had lit the seventh every Thursday for forty years, and when she died in the thaw the shelf was found with all nine burning, which was not possible, and which nobody in the village has ever agreed to discuss.' },
    ] },
    { id: 'greenhouse', title: 'The Greenhouse at the End of the Lane', partner: { name: 'Sam', last: 'Okafor', g: 'm' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 3, status: 'active', turn: 'me', leaves: 1, deadline: sc, endProposal: null, chapters: [
      { author: 'partner', at: sc - 22 * DAY, chapter: 'One \u2014 Glass and Rust', text: 'Nobody had watered the greenhouse at the end of Pellam Lane since the war, and yet every August it produced tomatoes. The neighbours had a theory each, and the theories did not get along.' },
      { author: 'me', at: sc - 16 * DAY, text: 'Mrs Aderinto believed in a burst pipe. Mr Voss believed in a burst pipe with intent. The child at number four believed in a woman who came at night with a watering can, and the child at number four was, as it happens, the only one who had ever gone to look.' },
      { author: 'partner', at: sc - 9 * DAY, text: 'She came on Wednesdays. She wore the same green coat as in the photograph on Mrs Aderinto\u2019s hallway wall, the one taken in 1946 at a wedding nobody in the lane could name. The child waved once. The woman waved back with the can.' },
    ] },
    { id: 'ferryman', title: 'Le passeur ne rend pas la monnaie', partner: { name: 'Yusra', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'me', leaves: 1, deadline: now + 2 * DAY + 3 * HOUR, endProposal: null, chapters: [
      { author: 'partner', at: now - 31 * DAY, chapter: 'Un \u2014 Le compte juste', text: 'Le passeur de Basse-Vase prenait une pièce par traversée et ne rendait jamais la monnaie, si bien que tout le monde dans le canton gardait en permanence une pièce exacte sur soi, et que personne ne traversait jamais sur un coup de tête.' },
      { author: 'me', at: now - 24 * DAY, text: 'Dorit traversa onze fois cet été-là, et chaque fois paya avec une pièce différente, aucune d\u2019ici, l\u2019une plus vieille que la rivière. Le passeur les prit toutes sans les regarder, ce qui lui apprit qu\u2019il comptait autre chose que de l\u2019argent.' },
      { author: 'partner', at: now - 16 * DAY, text: 'À la douzième traversée, elle n\u2019avait qu\u2019un bouton. Elle le tendit quand même. Il le regarda longuement, puis la regarda, elle, poussa la barque loin de la rive et dit doucement qu\u2019un bouton était une promesse, et qu\u2019il viendrait la réclamer à l\u2019automne.' },
    ] },
    { id: 'mapmaker', title: 'The Mapmaker Who Drew the Sea Wrong', partner: { name: 'Bram', g: 'm' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'active', turn: 'me', claimedBy: 'me', deadline: now + 5 * DAY + 2 * HOUR, endProposal: null, chapters: [
      { author: 'me', at: now - 40 * DAY, chapter: 'One \u2014 An Honest Error', text: 'Ilva Drenn drew the coast of Harrow Bight forty leagues too far west, and because hers was the only map anyone owned, the coast obligingly moved.' },
      { author: 'partner', at: now - 33 * DAY, text: 'The fishermen noticed first, as fishermen do. The bay was where the map said it was, which was not where it had been on Tuesday, and the water was the wrong colour for the depth it now claimed to have.' },
      { author: 'me', at: now - 26 * DAY, chapter: 'Two \u2014 Forty Leagues West', text: 'The guild sent an inspector. Ilva showed him the plate, the ink, the steady hand, and the error, which she had not corrected because correcting it would have moved a village into the sea. He wrote none of this down.' },
      { author: 'me', at: now - 2 * DAY, text: 'So she began drawing again, very slowly, one league a week, walking the coast east while the tide walked with her. Nobody in Harrow Bight has ever been told, and every summer the beach is a little wider than the year before.' },
    ] },
    { id: 'pigeons', title: 'Le grand casse des pigeons', partner: { name: 'Lena', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 3, status: 'ended', endedAt: pg, turn: 'me', deadline: pg, endProposal: null, chapters: [
      { author: 'me', at: pg - 10 * DAY, text: 'Le casse obéissait à trois règles. Un : personne n\u2019est blessé. Deux : personne ne parle directement aux pigeons. Trois : Marguerite ne conduit pas. À neuf heures, ils les avaient enfreintes toutes les trois.' },
      { author: 'partner', at: pg - 7 * DAY, text: 'Pour être juste envers Marguerite, la camionnette dérivait déjà toute seule vers la fontaine, et pour être juste envers les pigeons, ce sont eux qui avaient commencé.' },
      { author: 'me', at: pg - 5 * DAY, chapter: 'Le pigeonnier', text: 'La chambre forte, en fin de compte, n\u2019en était pas une. C\u2019était un pigeonnier doté d\u2019un excellent attaché de presse. À l\u2019intérieur, neuf cents pigeons et une petite clé en laiton, et les pigeons avaient leur avis sur lequel d\u2019entre eux était le trésor.' },
      { author: 'partner', at: pg - 3 * HOUR, text: 'Ils prirent la clé. Ils laissèrent les pigeons. Sur le chemin du retour, Marguerite ne dit rien, car la règle sur la conduite avait été rétablie, et celle sur les pigeons étendue, à l\u2019unanimité, à tout le monde.' },
    ] },
    { id: 'nightjar', title: 'The Unstamped Letter', series: 'The Unstamped Letter', baseTitle: 'The Unstamped Letter', volume: 1, partner: { name: 'Elif', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'ended', endedAt: now - 210 * DAY, turn: 'partner', deadline: now - 210 * DAY, endProposal: null, chapters: [
      { author: 'me', at: now - 260 * DAY, chapter: 'One \u2014 The First Envelope', text: 'The first letter arrived without a stamp, without a sender, and with a single nightjar feather folded into the crease. Sema read it twice, then a third time standing up, as if the posture would change the meaning.' },
      { author: 'partner', at: now - 244 * DAY, text: 'It did not. The letter still said the same six words, and the bird outside the kitchen window still refused to stop calling at exactly four in the morning.' },
      { author: 'me', at: now - 228 * DAY, chapter: 'Two \u2014 Four in the Morning', text: 'By the ninth letter she had stopped sleeping and started answering. She left her replies on the sill, weighted with a spoon, and every morning the spoon was there and the paper was not.' },
      { author: 'partner', at: now - 210 * DAY, text: 'On the last night the bird did not call. Sema took that as an answer, closed the window for the first time in a year, and slept until noon.' },
    ] },
    { id: 'nightjar-v2', title: 'The Spoon Comes Back', series: 'The Unstamped Letter', baseTitle: 'The Unstamped Letter', volume: 2, sequelOf: 'nightjar', partner: { name: 'Elif', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'ended', endedAt: now - 96 * DAY, turn: 'me', deadline: now - 96 * DAY, endProposal: null, chapters: [
      { author: 'partner', at: now - 150 * DAY, chapter: 'One \u2014 The Spoon Returns', text: 'Eleven months later the spoon came back, in a parcel, polished to a shine it had never had in Sema\u2019s kitchen. There was no letter with it, which was its own kind of letter.' },
      { author: 'me', at: now - 132 * DAY, text: 'She carried it around the house all afternoon like a small silver accusation, and by evening she had opened the window again, which she had promised herself she would never do.' },
      { author: 'partner', at: now - 114 * DAY, chapter: 'Two \u2014 What the Feather Meant', text: 'The feather, it turned out, had never been a signature. It was a date. Sema counted the barring on the vane, matched it against the calendar, and found she was four days late for something she had never agreed to.' },
      { author: 'me', at: now - 96 * DAY, text: 'She went anyway. The address was a field, the field was full of people holding envelopes, and every one of them looked as tired as she did.' },
    ] },
    { id: 'nightjar-v3', title: 'The Field of Envelopes', series: 'The Unstamped Letter', baseTitle: 'The Unstamped Letter', volume: 3, sequelOf: 'nightjar-v2', partner: { name: 'Elif', g: 'f' }, pair: 'invite', colors: { me: 'amber-1', partner: 'sky' }, period: 7, status: 'ended', endedAt: now - 12 * DAY, turn: 'partner', deadline: now - 12 * DAY, endProposal: null, chapters: [
      { author: 'me', at: now - 62 * DAY, chapter: 'One \u2014 The Field of Envelopes', text: 'Nobody in the field spoke first. They compared feathers instead, holding them up against the last of the light, and slowly the crowd sorted itself into years.' },
      { author: 'partner', at: now - 44 * DAY, text: 'The oldest feather belonged to a man who had been answering letters since 1961. He had kept every reply he ever wrote, and not one of them had ever been read aloud until that night.' },
      { author: 'me', at: now - 27 * DAY, chapter: 'Two \u2014 Everything Read Aloud', text: 'It took until dawn. Sema\u2019s six words came somewhere in the middle, and when the man read them back to her she finally understood they had never been a question.' },
      { author: 'partner', at: now - 12 * DAY, text: 'At first light the birds started up all at once, and the field emptied the way a room empties after a long argument has finally been settled. Sema left the spoon in the grass.' },
    ] },
  ];
};

const EMPTY = { chapters: [], hasChapters: false, noChapters: false, isWrite: false, isWait: false, isWaitInvite: false, isRespond: false, penCard: null, canCommit: false, isEnded: false, myProposal: false, invitePending: false, title: '', myColor: NEUTRAL, theirColor: NEUTRAL };

function richText(t) {
  const s = String(t);
  if (!/\*[^*\n]+\*/.test(s)) return s;
  const out = []; const re = /\*([^*\n]+)\*/g;
  let i = 0, k = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > i) out.push(s.slice(i, m.index));
    out.push(React.createElement('em', { key: 'i' + (k++) }, m[1]));
    i = m.index + m[0].length;
  }
  if (i < s.length) out.push(s.slice(i));
  return out;
}

// The composer is a contenteditable surface, so italics show as italics while typing.
// Drafts are stored as its HTML; committed chapters are serialised to text with *italic* marks.
function htmlToText(html) {
  const d = document.createElement('div');
  d.innerHTML = String(html || '');
  const ser = node => {
    let out = '';
    node.childNodes.forEach(n => {
      if (n.nodeType === 3) { out += n.nodeValue; return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName.toLowerCase();
      if (tag === 'br') { out += '\n'; return; }
      const inner = ser(n);
      if (tag === 'i' || tag === 'em') out += inner.trim() ? '*' + inner + '*' : inner;
      else if (tag === 'div' || tag === 'p') out += (out && !/\n$/.test(out) ? '\n' : '') + inner + '\n';
      else out += inner;
    });
    return out;
  };
  return ser(d).replace(/\u00A0/g, ' ');
}

// A paragraph is indented when it starts with a tab (Enter adds one; Backspace removes it). Texts with no tab at all are legacy: every paragraph indented.
function splitParas(text) {
  const s = String(text || ''), tabbed = s.includes('\t');
  return s.split(/\n+/).map(t => ({ text: t.trim(), ind: tabbed ? /^\s*\*?\t/.test(t) : true })).filter(p => p.text).map(p => ({ text: p.text, indent: p.ind ? '1.6em' : '0px' }));
}
const RANDOM_PERIOD = 7;
function joinCode(id) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; let s = ''; for (let i = 0; i < 6; i++) { s += A[h % A.length]; h = Math.floor(h / A.length) + i * 97; } return s.slice(0, 3) + '-' + s.slice(3); }
const secretNorm = s => ' ' + (s || '').toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
const isSecret = s => { const n = secretNorm(s); return n.includes(' emma ') && n.includes(' il savait ') && n.length < 400; };
const phPos = (s, foc) => { if (!s) return { indent: foc ? '0em' : '1.6em', top: '0px' }; const first = s.split('\n')[0], tabs = (first.match(/\t/g) || []).length; return { indent: (tabs * 1.6) + 'em', top: '0px' }; };
class Component extends DCLogic {
  copyText = text => {
    const fallback = () => { try { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none'; document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, text.length); document.execCommand('copy'); document.body.removeChild(ta); } catch (e) {} };
    try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).catch(fallback); return; } } catch (e) {}
    fallback();
  };
  mountEditor = el => {
    if (!el) { this.ed = null; this.edId = null; return; }
    if (el !== this.ed) this.edId = null;
    this.ed = el;
    if (el && !el._tmsAuto) {
      el._tmsAuto = true;
      el.addEventListener('beforeinput', e => { if (e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak') { e.preventDefault(); if (!el.textContent.replace(/[\t\n\r]/g, '')) return; this.insertPlain('\n\t'); this.syncDraft(); this.saveSel(); this.edCaretRoom(); } });
      el.addEventListener('focus', () => { if (el.textContent) return; el.textContent = '\t'; const r = document.createRange(); r.setStart(el.firstChild, 1); r.collapse(true); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); this.syncDraft(); this.saveSel(); });
      el.addEventListener('blur', () => { if (el.textContent === '\t') { el.innerHTML = ''; this.syncDraft(); } });
    }
    const s = this.current(), id = s ? s.id : null;
    if (el && this.edId !== id) { this.edId = id; el.innerHTML = (this.state.drafts[id] || ''); }
  };

  italPos = () => {
    const b = document.querySelector('[data-tms-ital]'), ed = this.ed;
    if (!b || !ed || !b.offsetParent) return;
    const toc = document.querySelector('[data-tms-toc]'), er = ed.getBoundingClientRect().right;
    const tl = toc ? toc.getBoundingClientRect().left : Math.min(window.innerWidth, er + 72);
    const x = Math.round((er + tl) / 2 - 14 - 6 - b.offsetParent.getBoundingClientRect().left);
    if (x !== this.state.italX) this.setState({ italX: x });
  };
  fbackCheck() { const el = document.querySelector('[data-tms-back]'), bar = document.querySelector('[data-tms-bar]'); const on = !!el && el.getBoundingClientRect().bottom < (bar ? bar.getBoundingClientRect().bottom : 0) + 4; if (on !== !!this.state.fbackOn) this.setState({ fbackOn: on }); }
  componentDidUpdate(pp, ps) {
    if (this.state.bookWant && ps.dialog === 'settings' && this.state.dialog !== 'settings') { const w = this.state.bookWant; this.bookApply(w.id, w.on).finally(() => { if (this.state.bookWant === w) this.setState({ bookWant: null }); }); }
    this.syncChanges(ps);
    if (this.state.view.name === 'read' && (ps.view.name !== 'read' || ps.view.id !== this.state.view.id)) { const rid = this.state.view.id; let ry = 0; try { ry = (JSON.parse(localStorage.getItem('tms-readpos') || '{}'))[rid] || 0; } catch (e) {} if (ry > 0) { this._rdRestoring = true; setTimeout(() => { window.scrollTo(0, ry); requestAnimationFrame(() => { window.scrollTo(0, ry); this._rdRestoring = false; }); }, 120); } }
    if (!this.fbackL) { this.fbackL = () => this.fbackCheck(); window.addEventListener('scroll', this.fbackL, { passive: true }); }
    if (ps && ps.view !== this.state.view) requestAnimationFrame(() => this.fbackCheck());
    if (pp && pp.subscribed !== this.props.subscribed) this.setState({ subscribed: !!this.props.subscribed, subCancelled: false, unsubAsk: false, subRenew: Date.now() + 30 * DAY });
    this.barCheck(); this.italPos();
    this.persistDrafts();
    if (this.edKeep && !(this.current() && this.current().id === this.edKeep)) this.edKeep = null;
    { const v = this.state.view || {}, k = v.name === 'story' ? v.id : null; if (k !== this.lastParaKey) { this.lastParaKey = k; const ks = k && this.state.stories.find(x => x.id === k); if (ks && ks.status === 'ended') { window.scrollTo(0, 0); } else if (k) requestAnimationFrame(() => requestAnimationFrame(() => { const th = document.querySelectorAll('[data-tms-row] > p[data-turn="theirs"]'), st = document.querySelectorAll('[data-tms-row] > p[data-turn]'); const el = th[th.length - 1] || st[st.length - 1]; if (!el) return; const bar = document.querySelector('[data-tms-bar]'); const pad = (bar ? bar.getBoundingClientRect().height : 0) + 24 + 2 * 17 * 1.58 + 12; window.scrollTo(0, Math.max(0, window.scrollY + el.getBoundingClientRect().top - pad)); })); } }
    { const c = this.current && this.current(), k = (this.state.view || '') + '|' + (c ? c.id : ''); if (this.chPageKey !== k) { this.chPageKey = k; if (this.state.chFold || this.state.chHover) this.setState({ chFold: false, chHover: false }); } }
    { const cs = this.current && this.current(), mk = this.keys().meKey; if (cs && cs.status === 'ended' && !cs.titleProposal && cs.celebrated && !cs.celebrated[mk] && !this.state.dialog) { this.patch(cs.id, x => ({ celebrated: { ...x.celebrated, [mk]: true } })); this.setState({ dialog: 'afterEnd' }); } }
    if (false) {
      const inv = seed(Date.now()).find(x => x.id === 'tailor');
      if (inv) { this.invN = (this.invN || 1) + 1; this.setState(st => ({ stories: [{ ...inv, id: 'tailor-' + this.invN }, ...st.stories] })); }
    }
    if (this.state.dialog === 'new' && ps.dialog !== 'new' && this.state.newStep !== 1) this.setState({ newStep: 1 });
    if (ps.invPop && !this.state.invPop && (this.state.vfArrAfter || this.state.vfInvMode)) { const go = this.state.vfArrAfter; this.setState({ vfArrAfter: false, vfInvMode: false, vfArrNote: false }); if (go) this.showArrival(); }
    if (this.state.dialog !== 'new' && this.state.nhSignup && this.state.fdUsed && !this.state.hasAccount) this.setState({ vfStep: 'signup' });
    if (this.state.dialog !== 'new' && (this.state.nhSignup || this.state.nhBackAnim || (this.state.nhFromSignup && !this.state.draftPending))) this.setState({ nhSignup: false, nhBackAnim: false, nhFromSignup: !!this.state.draftPending });
    if (this.state.dialog !== 'new' && this.state.fdOn) this.setState({ vfStep: this.state.fd === 'with' || this.state.fd === 'intro' ? this.state.fd : null, fdOn: false, fd: null, fdErr: false, nhShare: false, nhH: 0, freeSpent: false });
    else if (this.state.dialog !== 'new' && this.state.nhShare && !this.state.draftPending) this.nhShareGo();
    if (false) {
      const tpl = seed(Date.now()).find(x => x.id === 'clockmaker');
      if (tpl) { this.testN = (this.testN || 1) + 1; this.setState(st => ({ stories: [{ ...tpl, id: 'clockmaker-' + this.testN }, ...st.stories] })); }
    }
    const s = this.current(), id = s ? s.id : null;
    if (this.ed && this.edId !== id) { this.edId = id; this.ed.innerHTML = (this.state.drafts[id] || ''); }
    if (this.onScroll) this.onScroll();
  }

  insertPlain(str) {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return false;
    const r = sel.getRangeAt(0);
    r.deleteContents();
    const node = document.createTextNode(str);
    r.insertNode(node);
    r.setStartAfter(node); r.setEndAfter(node);
    sel.removeAllRanges(); sel.addRange(r);
    return true;
  }

  edLine() {
    const el = this.ed, sel = window.getSelection();
    if (!el || !sel || !sel.rangeCount || !el.contains(sel.getRangeAt(0).startContainer)) { if (this.state.edLine != null && document.activeElement !== el) this.setState({ edLine: null }); return; }
    const rg = sel.getRangeAt(0).cloneRange(); rg.collapse(true);
    let r = rg.getClientRects()[0];
    if (!r || (!r.top && !r.height)) { const n = rg.startContainer.nodeType === 1 ? rg.startContainer : rg.startContainer.parentElement; r = n && n !== el && n.getBoundingClientRect ? n.getBoundingClientRect() : null; }
    const w = el.parentElement.getBoundingClientRect();
    const lh = 17 * 1.58, top = r ? Math.round(r.top - w.top + (r.height - 28) / 2) : Math.round((lh - 28) / 2);
    if (top !== this.state.edLine) this.setState({ edLine: Math.max(0, top) });
  }
  saveSel() { const el = this.ed, sel = window.getSelection(); if (el && sel && sel.rangeCount && el.contains(sel.getRangeAt(0).startContainer)) this._sel = sel.getRangeAt(0).cloneRange(); }
  restoreSel() {
    const el = this.ed; if (!el) return;
    el.focus({ preventScroll: true });
    const sel = window.getSelection(); if (!sel) return;
    if (sel.rangeCount && el.contains(sel.getRangeAt(0).startContainer)) return;
    sel.removeAllRanges();
    if (this._sel && el.contains(this._sel.startContainer)) sel.addRange(this._sel);
    else { const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); sel.addRange(r); }
  }

  italicState() { try { return document.queryCommandState('italic'); } catch (e) { return false; } }

  barCheck = () => {
    const el = this.ed, vv = window.visualViewport, vh = vv ? vv.height : window.innerHeight;
    const on = !!el && el.getBoundingClientRect().top < vh - 140;
    if (on !== !!this.state.barOn) this.setState({ barOn: on });
  };

  persistDrafts() {
    const st = this.state || {};
    try {
      if (st.drafts !== this._pD) { const prev = this._pD; this._pD = st.drafts; localStorage.setItem('tms-drafts', JSON.stringify(st.drafts || {})); if (prev !== undefined) this.markDrafts(prev, st.drafts || {}); }
      if (st.wDraft !== this._pW) { this._pW = st.wDraft; localStorage.setItem('tms-wdraft', st.wDraft || ''); }
    } catch (e) {}
  }

  // Drafts are also saved in the account (Supabase "drafts" table, readable only by their writer),
  // so they follow the person on every device. The newest version wins.
  draftAt() { if (!this._dAt) { try { this._dAt = JSON.parse(localStorage.getItem('tms-drafts-at') || '{}') || {}; } catch (e) { this._dAt = {}; } } return this._dAt; }
  saveDraftAt() { try { localStorage.setItem('tms-drafts-at', JSON.stringify(this.draftAt())); } catch (e) {} }
  markDrafts(prev, next) {
    const blank = h => !h || !String(h).replace(/<br\s*\/?>|&nbsp;|[\t\n\r ]/g, '');
    const at = this.draftAt(), now = Date.now(); let any = false;
    this._dDirty = this._dDirty || new Set();
    new Set([...Object.keys(prev || {}), ...Object.keys(next)]).forEach(id => {
      const a = (prev || {})[id], b = next[id];
      if (a === b || (blank(a) && blank(b))) return;
      at[id] = now; this._dDirty.add(id); any = true;
    });
    if (!any) return;
    this.saveDraftAt();
    // Saved at the first short pause, and at least every 4 seconds while typing without stopping.
    const now0 = Date.now(); if (!this._dSince) this._dSince = now0;
    clearTimeout(this._dT); this._dT = setTimeout(() => this.flushDrafts(), Math.max(0, Math.min(800, this._dSince + 4000 - now0)));
  }
  // A newer version of the app is online: reload, but only when nothing can be lost (no dialog open,
  // no story or draft waiting to be saved). Called when the app comes back to the screen.
  async checkVersion() {
    const mine = process.env.NEXT_PUBLIC_BUILD_ID;
    if (!mine || mine === 'dev' || Date.now() - (this._verAt || 0) < 60000) return;
    this._verAt = Date.now();
    let v = null;
    try { const r = await fetch('/api/version', { cache: 'no-store' }); if (r.ok) v = (await r.json()).v; } catch (e) {}
    if (!v || v === 'dev' || v === mine) return;
    // Already reloaded once for this version and still on the old one (browser cache): don't loop.
    try { if (sessionStorage.getItem('tms-reloaded-for') === v) return; } catch (e) {}
    try { await this.flushDrafts(); } catch (e) {}
    const typing = this.state.notesOpen || this.state.bookOpen || bookUnsaved() || (this._nOut && this._nOut.size) || Object.values(this.state.noteDrafts || {}).some(x => (x || '').trim()) || this.state.acctEditing || this.state.acctPw || this.state.retouchEdit || Object.values(this.state.chapterDrafts || {}).some(x => x != null);
    if (typing || this.state.dialog || this.state.booting || (this.sync && this.sync.saving) || (this._dDirty && this._dDirty.size) || this._dBusy || this._busy) { this._verAt = 0; return; }
    const vw = this.state.view || {};
    try { sessionStorage.setItem('tms-resume', JSON.stringify(['story', 'account', 'archive'].includes(vw.name) ? { name: vw.name, id: vw.id } : null)); } catch (e) {}
    try { sessionStorage.setItem('tms-reloaded-for', v); } catch (e) {}
    window.location.reload();
  }

  async flushDrafts() {
    clearTimeout(this._dT); this._dSince = 0;
    if (!api.backendOn || !this.uid || !this._dDirty || !this._dDirty.size || this._dBusy) return;
    this._dBusy = true;
    const uid = this.uid, at = this.draftAt();
    let failed = false;
    try {
      for (const id of [...this._dDirty]) {
        this._dDirty.delete(id);
        if (this._deleted && this._deleted.has(id)) continue; // Story deleted: its draft is gone too.
        const ok = await api.saveDraft(uid, id, (this.state.drafts || {})[id] || '', at[id] || Date.now());
        if (!ok) { this._dDirty.add(id); failed = true; break; }
      }
    } catch (e) { failed = true; }
    this._dBusy = false;
    // Typed while saving: save again. A failed save is retried at the next check (every 15 s).
    if (!failed && this._dDirty.size) this._dT = setTimeout(() => this.flushDrafts(), 800);
  }
  async pullDrafts() {
    if (!api.backendOn || !this.uid) return;
    const rows = await api.loadDrafts();
    if (!rows || !this.uid) return;
    const blank = h => !h || !String(h).replace(/<br\s*\/?>|&nbsp;|[\t\n\r ]/g, '');
    const at = this.draftAt(), dirty = this._dDirty = this._dDirty || new Set(), drafts = { ...(this.state.drafts || {}) };
    const ed = this.ed, typing = ed && document.activeElement === ed && !blank(ed.innerHTML);
    const seen = new Set(); let changed = false, push = false;
    rows.forEach(r => {
      const id = r.story_id, ra = Number(r.saved_at) || 0; seen.add(id);
      if (dirty.has(id) || (typing && id === this.edId)) return;
      const local = drafts[id] || '';
      if (ra > (at[id] || 0)) { if ((r.html || '') !== local) { drafts[id] = r.html || ''; changed = true; } at[id] = ra; }
      else if ((at[id] || 0) > ra && local !== (r.html || '')) { dirty.add(id); push = true; }
    });
    Object.keys(drafts).forEach(id => { if (!seen.has(id) && !blank(drafts[id])) { if (!at[id]) at[id] = Date.now(); dirty.add(id); push = true; } });
    this.saveDraftAt();
    if (changed) {
      this._pD = drafts;
      try { localStorage.setItem('tms-drafts', JSON.stringify(drafts)); } catch (e) {}
      this.setState({ drafts }, () => { const e = this.ed; if (e && this.edId && (document.activeElement !== e || blank(e.innerHTML)) && e.innerHTML !== (drafts[this.edId] || '')) e.innerHTML = drafts[this.edId] || ''; });
    }
    if (push || dirty.size) this.flushDrafts();
  }

  useSuggestion(text) {
    const el = this.ed; if (!el || !text) return;
    el.innerHTML = '\t' + text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    this.setState({ suggestOpen: false, suggestKept: true });
    if (!this._sugKey) { this._sugKey = ev => { if (['Shift','Control','Alt','Meta','CapsLock','Tab'].includes(ev.key)) return; el.removeEventListener('keydown', this._sugKey); this._sugKey = null; this.setState({ suggestKept: false }); }; el.addEventListener('keydown', this._sugKey); }
    const touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (touch) {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      this.syncDraft(); this.chTyping && this.chTyping();
      requestAnimationFrame(() => requestAnimationFrame(() => { const b = el.getBoundingClientRect(), txt = el.lastChild; let bottom = b.top; if (txt) { const rg = document.createRange(); rg.selectNodeContents(el); const rs = rg.getClientRects(); bottom = rs.length ? rs[rs.length - 1].bottom : b.top; } const limit = window.innerHeight - 140; let dy = bottom - limit; const topMin = 90; if (b.top - dy < topMin) dy = b.top - topMin; if (dy > 0) window.scrollBy({ top: dy, behavior: 'smooth' }); }));
      return;
    }
    el.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    this.syncDraft(); this.saveSel && this.saveSel(); this.chTyping && this.chTyping();
    requestAnimationFrame(() => this.edCaretRoom && this.edCaretRoom());
  }
  syncDraft() {
    const el = this.ed, s = this.current();
    if (!el || !s) return;
    const id = s.id, html = el.innerHTML;
    this.lateToggle(id, html);
    this.setState(st => ({ drafts: { ...st.drafts, [id]: html }, saving: { ...st.saving, [id]: 'saving' }, italicOn: this.italicState() }), () => this.persistDrafts());
    clearTimeout(this.saveT);
    this.saveT = setTimeout(() => this.setState(st => ({ saving: { ...st.saving, [id]: 'saved' } })), 700);
  }

  state = { now: Date.now(), view: { name: 'welcome' }, booting: api.backendOn, stories: [], drafts: (() => { try { return JSON.parse(localStorage.getItem('tms-drafts') || '{}') || {}; } catch (e) { return {}; } })(), wDraft: (() => { try { return localStorage.getItem('tms-wdraft') || ''; } catch (e) { return ''; } })(), saving: {}, proposals: {}, chapterDrafts: {}, dialog: null, payFor: null, toast: null, freeSpent: false, form: { title: '', later: false, period: 7, pair: 'invite' } };

  fmtCheck = () => {
    clearTimeout(this._fmtT);
    const sel0 = window.getSelection();
    if (sel0 && !sel0.isCollapsed) { if (this.state.fmt) this.setState({ fmt: null }); this._fmtT = setTimeout(this.fmtShow, 80); return; }
    if (this.state.fmt) this.setState({ fmt: null });
  };
  fmtShow = () => {
    const el = this.ed, sel = window.getSelection();
    let fmt = null;
    if (el && sel && sel.rangeCount && !sel.isCollapsed && el.contains(sel.anchorNode) && el.contains(sel.focusNode)) {
      const r = sel.getRangeAt(0).getBoundingClientRect();
      if (r.width || r.height) { const touch = window.matchMedia('(pointer:coarse)').matches; fmt = { top: Math.round(touch ? r.bottom + 12 : Math.max(8, r.top - 44)), left: Math.round(Math.min(window.innerWidth - 60, Math.max(60, r.left + r.width / 2))) }; }
    }
    const cur = this.state.fmt;
    if (!fmt !== !cur || (fmt && (fmt.top !== cur.top || fmt.left !== cur.left))) this.setState({ fmt });
  };

  componentDidMount() {
    this.boot();
    // Back on the screen: reload if a newer version of the app is online (see checkVersion).
    this._verCheck = () => { if (document.visibilityState !== 'hidden') this.checkVersion(); };
    window.addEventListener('focus', this._verCheck);
    document.addEventListener('visibilitychange', this._verCheck);
    this._rdScroll = () => { if (this.state.view.name !== 'read' || this._rdRestoring) return; clearTimeout(this._rdT); const rid = this.state.view.id, y = window.scrollY; this._rdT = setTimeout(() => { try { const k = 'tms-readpos', d = JSON.parse(localStorage.getItem(k) || '{}'); d[rid] = y; localStorage.setItem(k, JSON.stringify(d)); } catch (e) {} }, 250); };
    window.addEventListener('scroll', this._rdScroll, { passive: true });
    this._invOut = e => { if (this.state.invPop && this._invPopRef && this._invPopRef.current && !this._invPopRef.current.contains(e.target)) this.vfCloseInv(); };
    document.addEventListener('pointerdown', this._invOut);
    document.addEventListener('selectionchange', this.fmtCheck);
    window.addEventListener('scroll', this.fmtCheck, { passive: true });
    window.addEventListener('scroll', this.barCheck, { passive: true });
    window.addEventListener('resize', this.barCheck);
    window.addEventListener('resize', this.italPos);
    this.timer = setInterval(() => { this.setState({ now: Date.now() }); this.autoRematch(); if (Date.now() - (this._penAt || 0) > 5000 && this.state.stories.some(s => { const c = penClaim(s), t = Date.now(); return c ? t >= c.until : s.status === 'active' && s.turn !== this.keys().meKey && s.deadline && t >= s.deadline && !(this.state.lateAt >= s.deadline); })) this.penCheck(); }, 1000);
    this.autoRematch();
    this.onDocDown = e => {
      if (!this.state.accountOpen) return;
      if (this.accountEl && this.accountEl.contains(e.target)) return;
      this.setState({ accountOpen: false });
    };
    this.onScroll = () => {
      if (this.rafId) return;
      this.rafId = requestAnimationFrame(() => {
        this.rafId = 0;
        const marks = Array.from(document.querySelectorAll('[id^="tms-ch-"]'));
        if (!marks.length) { if (this.state.activeCh) this.setState({ activeCh: null }); return; }
        let active = marks[0].id;
        marks.forEach(m => { if (m.getBoundingClientRect().top <= 140) active = m.id; });
        if (active !== this.state.activeCh) this.setState({ activeCh: active });
      });
    };
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.onResize = () => { const wide = window.innerWidth >= 900; if (wide !== this.state.wide) this.setState({ wide }); };
    window.addEventListener('resize', this.onResize);
    this.onResize();
    this.onScroll();
    document.addEventListener('pointerdown', this.onDocDown, true);
    document.addEventListener('selectionchange', this.onSelChange = () => this.saveSel());
    document.addEventListener('keydown', this.onEsc = e => { if (e.key === 'Escape' && this.state.accountOpen) this.setState({ accountOpen: false }); if (e.key === 'Escape' && this.state.colorsFor) this.setState({ colorsFor: null }); });
  }
  chTyping() {
    const c = this.current();
    if (c && this.state.chapterDrafts[c.id] != null) return;
    if (!this.state.chFold) this.setState({ chFold: true });
  }
  componentWillUnmount() {
    clearInterval(this.pullT); clearInterval(this.writeT); if (this._onFocus) window.removeEventListener('focus', this._onFocus); if (this._onAcct) window.removeEventListener('storage', this._onAcct);
    if (this._onHide) document.removeEventListener('visibilitychange', this._onHide); clearTimeout(this._dT);
    if (this._verCheck) { window.removeEventListener('focus', this._verCheck); document.removeEventListener('visibilitychange', this._verCheck); }
    if (this._rdScroll) window.removeEventListener('scroll', this._rdScroll);
    clearTimeout(this.chFoldT); clearInterval(this.timer); clearTimeout(this.toastT); clearTimeout(this.saveT);
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onResize);
    if (this.rafId) cancelAnimationFrame(this.rafId);
    document.removeEventListener('pointerdown', this.onDocDown, true);
    document.removeEventListener('selectionchange', this.onSelChange);
    document.removeEventListener('keydown', this.onEsc);
  }

  rtTip = React.createRef();
  mountRetouch = el => {
    this.rtEl = el;
    if (!el) { if (this.rtFollow) this.rtFollow(); this.rtFollow = null; return; }
    if (el._tmsRt) return;
    el._tmsRt = true;
    const re = this.state.retouchEdit || {}, src = String(re.text || ''), tabbed = src.includes('\t');
    const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\*([^*\n]+)\*/g, '<i>$1</i>');
    el.innerHTML = src.split(/\n+/).filter(p => p.trim()).map(p => esc(tabbed ? p.replace(/^\s+(?=\t)/, '') : '\t' + p.trim())).join('\n');
    el.addEventListener('beforeinput', e => { if (e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak') { e.preventDefault(); if (!el.textContent.replace(/[\t\n\r]/g, '')) return; this.insertPlain('\n\t'); } });
    el.focus({ preventScroll: true });
    // The cursor goes where the passage was tapped, otherwise at the end.
    let r = null;
    if (re.x !== undefined) {
      if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(re.x, re.y); if (p && p.offsetNode) { r = document.createRange(); r.setStart(p.offsetNode, p.offset); } }
      else if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(re.x, re.y);
    }
    if (!r || !el.contains(r.startContainer)) { r = document.createRange(); r.selectNodeContents(el); r.collapse(false); }
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    this.rtFollow = followCaret(el, el.nextElementSibling);
  };
  flip() { return this.props.viewAs === 'Partner'; }
  keys() { const f = this.flip(); return { meKey: f ? 'partner' : 'me', themKey: f ? 'me' : 'partner' }; }
  freeAvailable() { return true; }
  ownActive(except) { return this.state.stories.filter(s => s.id !== except && !s._public && !s._invite && s.status !== 'ended' && !s.inbound && !s.leftBy && !(s.partner && (s.partner.declined || s.partner.cancelled))); }
  isSubbed() { return !!this.state.subscribed && !(this.state.subCancelled && Date.now() > (this.state.subRenew || 0)); }
  wakeStory(id) { const ws = this.state.stories.find(x => x.id === id); if (ws && ws.leftBy && ws.leftBy === this.keys().themKey) { this.patch(id, () => ({ status: 'active' })); return; } this.rescue(id); }
  gateNew(intent) {
    if (this._vfPaid) { this._vfPaid = false; return false; }
    if (!this.state.hasAccount) return false;
    this.setState({ dialog: 'vfbuy', vfBuyStep: 1, vfBuyIntent: intent || null, vfWho: 'new', vfWhoName: '' }); return true;
    if (this.state.freshUser || (!this.state.hasAccount && ['welcome', 'read', 'join', 'wsignup', 'wlogin'].includes(this.state.view.name)) || (this.state.subscribed && !(this.state.subCancelled && Date.now() > (this.state.subRenew || 0))) || !this.ownActive().length) return false;
    try { const k = 'tms-paywall', d = JSON.parse(localStorage.getItem(k) || '{}'); d.views = (d.views || 0) + 1; localStorage.setItem(k, JSON.stringify(d)); } catch (e) {}
    this.setState({ dialog: 'sub', subFrom: null, subIntent: intent || null }); return true;
  }
  startCheckout() {
    clearTimeout(this.coT); this.setState({ dialog: 'subpay' });
    this.coT = setTimeout(() => { if (this.state.dialog !== 'subpay') return; const P = (this.lastL || {}).subPage || {}; try { const k = 'tms-paywall', d = JSON.parse(localStorage.getItem(k) || '{}'); d.subs = (d.subs || 0) + 1; localStorage.setItem(k, JSON.stringify(d)); } catch (e) {} const fromAcct = this.state.subFrom === 'account', wk = this.state.subIntent && this.state.subIntent.kind === 'wake' ? this.state.subIntent.id : null, sq = this.state.subIntent && this.state.subIntent.kind === 'sequel' ? this.state.stories.find(x => x.id === this.state.subIntent.id) : null; if (sq) { this.setState({ subscribed: true, subCancelled: false, subRenew: Date.now() + 30 * DAY, subFrom: null, subIntent: null, dialog: 'sequel', sequelForm: { sid: sq.id, title: '', later: false, period: sq.period } }, () => P.welcome && this.toast(P.welcome)); return; } if (wk) { this.setState({ subscribed: true, subCancelled: false, subRenew: Date.now() + 30 * DAY, subFrom: null, subIntent: null, dialog: null }, () => { this.rescue(wk); }); return; } this.setState(st => ({ subscribed: true, subCancelled: false, subRenew: Date.now() + 30 * DAY, subFrom: null, subIntent: null, dialog: fromAcct ? null : 'new', newStep: 1, form: { ...st.form, title: '', later: false, period: 7, pair: 'invite', with: null } }), () => P.welcome && this.toast(P.welcome)); }, 2200);
  }
  subVals(L) {
    this.lastL = L;
    const P = L.subPage, cur = this.ownActive()[0], back = () => this.setState({ dialog: null });
    const card = this.state.card || { num: '', exp: '', cvc: '', name: '' }, cardOk = card.num.replace(/\s/g, '').length === 16 && /^\d\d \/ \d\d$/.test(card.exp) && card.cvc.length >= 3 && card.name.trim().length > 1;
    const renew = new Date(this.state.subRenew || Date.now() + 30 * DAY).toLocaleDateString(P.loc, { day: 'numeric', month: 'long', year: 'numeric' });
    return {
      isSub: this.state.dialog === 'sub',
      subBody: P.body(cur && cur.title ? cur.title : ''),
      subBack: back,
      subGo: () => { try { const k = 'tms-paywall', d = JSON.parse(localStorage.getItem(k) || '{}'); d.subClicks = (d.subClicks || 0) + 1; localStorage.setItem(k, JSON.stringify(d)); } catch (e) {} this.setState({ dialog: 'subconfirm' }); },
      isSubConfirm: this.state.dialog === 'subconfirm', isSubSoon: this.state.dialog === 'subsoon',
      subConfirmCancel: () => this.setState({ dialog: 'sub' }),
      subConfirmGo: () => { try { const k = 'tms-paywall', d = JSON.parse(localStorage.getItem(k) || '{}'); d.confirms = (d.confirms || 0) + 1; localStorage.setItem(k, JSON.stringify(d)); } catch (e) {} this.setState({ dialog: 'subsoon', soonNotify: false }); },
      soonNotify: !!this.state.soonNotify, onSoonNotify: e => this.setState({ soonNotify: e.target.checked }),
      subSoonClose: () => { const on = !!this.state.soonNotify; if (on) { try { const k = 'tms-paywall', d = JSON.parse(localStorage.getItem(k) || '{}'); d.notify = (d.notify || 0) + 1; localStorage.setItem(k, JSON.stringify(d)); } catch (e) {} } this.setState({ dialog: null, soonNotify: false, subFrom: null, subIntent: null }); if (on) this.notice(P.soonToast); },
      isSubPay: this.state.dialog === 'subpay',
      subPayBack: () => { clearTimeout(this.coT); this.setState({ dialog: 'sub' }); },
      card: card,
      onCardNum: e => { const v = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})(?=.)/g, '$1 '); this.setState(st => ({ card: { ...st.card, num: v } })); },
      onCardExp: e => { let v = e.target.value.replace(/\D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + ' / ' + v.slice(2); this.setState(st => ({ card: { ...st.card, exp: v } })); },
      onCardCvc: e => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); this.setState(st => ({ card: { ...st.card, cvc: v } })); },
      onCardName: e => { const v = e.target.value; this.setState(st => ({ card: { ...st.card, name: v } })); },
      payOff: !!this.state.paying, payOp: 1, payErr: !!this.state.payErr && !cardOk,
      payLabel: this.state.paying ? P.paying : P.payCta,
      subPay: () => { if (this.state.paying) return; if (!cardOk) { this.setState({ payErr: true }); return; } this.setState({ paying: true }); setTimeout(() => { try { const k = 'tms-paywall', d = JSON.parse(localStorage.getItem(k) || '{}'); d.subs = (d.subs || 0) + 1; localStorage.setItem(k, JSON.stringify(d)); } catch (e) {} const fromAcct = this.state.subFrom === 'account'; this.setState(st => ({ paying: false, subscribed: true, subCancelled: false, subRenew: Date.now() + 30 * DAY, subFrom: null, dialog: fromAcct ? null : 'new', newStep: 1, form: { ...st.form, title: '', later: false, period: 7, pair: 'invite', with: null } }), () => this.toast(P.welcome)); }, 900); },
      acSubOn: !!this.state.subscribed, acSubOff: !this.state.subscribed,
      acSubActive: !!this.state.subscribed && !this.state.subCancelled && !this.state.unsubAsk,
      acSubAsk: !!this.state.subscribed && !this.state.subCancelled && !!this.state.unsubAsk,
      acSubCancelled: !!this.state.subscribed && !!this.state.subCancelled,
      acSubActiveDesc: P.activeDesc(renew), acSubQ: P.unsubQ(renew), acSubEnds: P.endsDesc(renew),
      acUpgrade: () => {},
      acUnsub: () => this.setState({ unsubAsk: true }),
      acUnsubNo: () => this.setState({ unsubAsk: false }),
      acUnsubYes: () => { this.setState({ unsubAsk: false, subCancelled: true }); this.toast(P.unsubDone); },
      acResume: () => { this.setState({ subCancelled: false }); this.toast(P.resumed); },
    };
  }
  current() { const v = this.state.view; return v.name === 'story' ? this.state.stories.find(s => s.id === v.id) : null; }

  toast() {}
  notice(m) { clearTimeout(this._ntT); this.setState({ toast: m }); this._ntT = setTimeout(() => this.setState({ toast: null }), 2800); }
  showArrival(info) {
    clearTimeout(this._arT1); clearTimeout(this._arT2);
    this.setState({ arrivalInfo: info || null });
    this._arT1 = setTimeout(() => this.setState({ arrival: 'in' }), 200);
  }
  patch(id, fn) { this.setState(st => ({ stories: st.stories.map(s => s.id === id ? dropPeriodTalk({ ...s, ...fn(s, st) }) : s) })); }

  silentStranger(s, now) { return s.status === 'active' && s.pair === 'random' && s.partner && !s.partner.pending && !s.partner.declined && s.turn === 'partner' && s.deadline && now >= s.deadline && !s.chapters.some(c => c.author === 'partner'); }
  autoRematch() {
    const now = Date.now(); if (!this.state.stories.some(s => this.silentStranger(s, now))) return;
    this.setState(st => ({ stories: st.stories.map(s => this.silentStranger(s, now) ? { ...s, periodProposal: null, periodAnswer: null, nextPeriod: null, pause: null, rematchFrom: s.partner.name, rematchG: s.partner.g, partner: { name: '', pending: true }, deadline: null, matchedNew: false, invitedAt: now } : s) }));
  }


  // ───────── After the deadline ─────────
  // The late author can still write and commit until the other one takes the pen back (supabase/pen.sql).

  // Ends the 48 hours that are over, and asks which late co-authors have started a draft.
  // Who is typing right now, for My stories and the story page ("Mimi is writing…"). Asked every 5 s, only while the page is on screen.
  async writingCheck() {
    if (!api.backendOn || !this.sync || !this.uid || document.visibilityState === 'hidden') return;
    const { meKey } = this.keys(), was = this.state.writing || [];
    const ids = this.state.stories.some(s => s.status === 'active' && s.turn !== meKey && this.sync.known(s.id)) ? (await api.writingNow().catch(() => null)) || [] : [];
    if (ids.join() !== was.join()) this.setState({ writing: ids });
  }

  async penCheck() {
    if (!api.backendOn || !this.sync || !this.uid || this._penBusy) return;
    this.writingCheck();
    this._penBusy = true; this._penAt = Date.now();
    try {
      const { meKey } = this.keys(), now = Date.now(), mine = this.state.stories.filter(s => this.sync.known(s.id));
      let moved = false;
      for (const s of mine) { const c = penClaim(s); if (c && now >= c.until && await api.settlePen(s.id)) { moved = true; api.notify(s.id); } else if (c && now >= c.until) moved = true; }
      if (moved) await this.sync.pull();
      if (mine.some(s => s.status === 'active' && s.turn !== meKey && s.deadline && now >= s.deadline)) {
        const ids = await api.lateDrafts();
        this.setState({ lateDrafts: ids, lateAt: now });
      }
    } catch (e) {} finally { this._penBusy = false; }
  }

  async takePen(s) {
    const { meKey } = this.keys();
    if (!api.backendOn) { this.patch(s.id, st => ({ turn: meKey, ...startTurn(st), ...PEN_CLEAR(st), penTakenAt: Date.now() })); return; }
    if (this._penTaking) return; this._penTaking = true;
    try {
      const r = await api.takePen(s.id);
      if (!r) { this.notice(T().netErr); return; }
      await this.sync.pull();
      if (r.ok) api.notify(s.id);
      this.penCheck();
    } catch (e) { this.notice(T().netErr); } finally { this._penTaking = false; }
  }

  // Committing after the deadline: first make sure the other author hasn't just started writing.
  async commitLate(id) {
    if (this._late) return; this._late = true;
    try { await this.sync.pull(); } catch (e) {}
    this._late = false;
    this.setState({ dialog: null }, () => { const s = this.current(); if (!s || s.id !== id || !this.view(s).canCommit) return; this._lateOk = true; try { this._commit(); } finally { this._lateOk = false; } });
  }

  // While the holder has something written, the late author can't commit; when they erase it all, they can again.
  // Only follows what is typed here, so another device with an older draft changes nothing.
  lateToggle(id, html) {
    const { meKey, themKey } = this.keys(), s = this.state.stories.find(x => x.id === id);
    if (!s || s._public || s._invite || s.turn !== meKey) return;
    if (written(html)) { if (s.lateOk === themKey) this.patch(id, () => ({ lateOk: null })); }
    else if (!s.lateOk && written(this.state.drafts[id]) && lateWindow(s)) this.patch(id, () => ({ lateOk: themKey }));
  }

  // The passage reached the server too late: the text goes back to the draft.
  commitRefused(id) {
    const k = this._sent && this._sent.id === id ? this._sent : null;
    if (!k) return;
    this._sent = null; clearTimeout(this.sealT);
    this.setState(st => ({ sealed: null, drafts: written((st.drafts || {})[id]) ? st.drafts : { ...st.drafts, [id]: k.html }, chapterDrafts: { ...st.chapterDrafts, [id]: k.chapter } }), () => { if (this.ed && this.edId === id) this.ed.innerHTML = this.state.drafts[id] || ''; });
  }

  // Everything the card above the writing area says once a deadline has passed (null: no card).
  penCard(s, x) {
    const L = T().pen, n = x.theirName, c = x.claim, { now } = this.state, wait = c ? c.until - now : 0;
    if (!x.live || x.awaiting) return null;
    // The passage on hold proposes the end: what is awaited is an answer, not a text.
    if (x.myTurn && x.theirProposal && (c || x.open)) return { kicker: T().graceExpired, title: c ? L.askedEnd(hoursLeft(wait)) : L.lateEnd(n), line: c ? L.askedEndLine(fmtSoon(c.until), n) : L.lateEndLine(n) };
    if (x.myTurn) {
      if (c) return { kicker: T().graceExpired, title: L.asked(hoursLeft(wait)), line: L.askedLine(fmtSoon(c.until), n) };
      if (x.open) return { kicker: T().graceExpired, title: L.late, line: L.lateLine(n) };
      return s.lateOk === x.themKey ? { title: L.won, line: L.wonLine(n), kicker: T().yourTurn } : null;
    }
    if (c) return { kicker: x.writing ? T().isWriting(n) : L.turnOf(n), title: L.soon(hoursLeft(wait)), line: (x.sentEnd ? L.soonEndLine : L.soonLine)(n, fmtSoon(c.until)) };
    if (x.open) {
      const known = !api.backendOn || (Array.isArray(this.state.lateDrafts) && this.state.lateAt >= s.deadline); // the answer must date from after the deadline
      const has = (this.state.lateDrafts || []).includes(s.id);
      if (x.sentEnd) return { kicker: x.writing ? T().isWriting(n) : T().graceExpired, title: L.offer(n), line: known ? L.offerEnd(n) : '', take: known, confirm: has ? L.confirmDraftEnd(n) : L.confirmNoneEnd(n) };
      return { kicker: x.writing ? T().isWriting(n) : T().graceExpired, title: L.offer(n), line: !known ? '' : has ? L.offerDraft(n) : L.offerNone(n), take: known, confirm: has ? L.confirmDraft(n) : L.confirmNone(n) };
    }
    if (s.lateOk === x.meKey) return { kicker: T().graceExpired, title: L.over, line: L.overLine(n) };
    return x.keepsDraft && !x.paused ? { kicker: L.draft, title: L.lost(n), line: L.lostLine(n) } : null;
  }


  view(s) {
    const { now } = this.state, { meKey, themKey } = this.keys();
    const me = this.flip() ? s.partner : ME, them = this.flip() ? ME : s.partner;
    const L = T(); const pending = !!them.pending, theirName = pending ? L.coauthorLower : them.name, awaiting = pending || !!them.invited || !!them.declined || !!s.inbound;
    const myColor = css(s.colors[meKey]), theirColor = pending ? NEUTRAL : css(s.colors[themKey]);
    const past = awaiting ? -1 : now - s.deadline;
    const iLeft = !!s.leftBy && s.leftBy === meKey, themLeft = !!s.leftBy && s.leftBy === themKey && s.status !== 'ended';
    const eff = (iLeft || s.status === 'ended') ? 'ended' : past < 0 ? 'active' : 'open';
    const live = !s.inbound && !themLeft && eff !== 'ended';
    const myTurn = s.turn === meKey, theirProposal = s.endProposal === themKey, myProposal = s.endProposal === meKey || !!this.state.proposals[s.id];
    const n = s.chapters.length, next = n + 1, left = awaiting ? s.period * DAY : s.deadline - now, per = periodLabel(s.period), perNext = periodLabel(turnDays(s));
    const total = s.chapters.reduce((a, c) => a + words(c.text), 0);
    const paused = live && eff === 'active' && !awaiting && isPaused(s, now);
    // After a missed deadline (see penCard). One's own draft stays on screen during the other author's turn: it can be edited, not committed.
    const claim = live && !awaiting ? penClaim(s) : null, canCommit = live && ((myTurn && !theirProposal) || (!awaiting && s.lateOk === meKey));
    const keepsDraft = live && !awaiting && !canCommit && (written((this.state.drafts || {})[s.id]) || (!myTurn && this.edKeep === s.id));
    const writing = !myTurn && (this.state.writing || []).includes(s.id);
    const penCard = this.penCard(s, { writing, live, awaiting, myTurn, meKey, themKey, theirName, claim, paused, keepsDraft, theirProposal, sentEnd: s.endProposal === meKey, open: eff === 'open' });
    const whoTurn = myTurn ? 'you' : theirName;
    return {
      id: s.id, title: s.title || (!them.name && them.declined ? (them.cancelled ? L.untitled : L.untitledWith(L.yourFriend)) : null) || L.untitledWith(pending ? (s.pair === 'random' ? L.anonPen : (them.name && them.name !== L.coauthorLower ? them.name : L.yourFriend)) : them.name, me.name), myColor, theirColor, myInk: ink(s.colors[meKey]), theirInk: pending ? NEUTRAL : ink(s.colors[themKey]), theirName, myName: me.name, per, perNext, next, eff, myTurn, theirProposal, myProposal, left, pending,
      withLine: pending ? (s.pair === 'random' ? L.withStranger : L.withLink) : them.invited ? L.withInvited(them.name) : them.cancelled ? L.withCancelled : them.declined ? L.withDeclined(them.name || L.yourFriend) : L.withName(them.name), awaiting,
      inviteSent: !!them.invited && !this.flip(), isRandomPending: pending && s.pair === 'random', matchedTop: !!(s.matchedNew || s.acceptedNew) && !this.flip() && (!s.chapters.some(c => c.author === meKey) || (!myTurn && !s.chapters.some(c => c.author === themKey))), matchedHint: !!s.acceptedNew && !this.flip() && myTurn && (!s.chapters.some(c => c.author === meKey)), matchedPrivate: !!s.matchedNew && !s.acceptedNew && !this.flip() && myTurn && s.chapters.length === 0, searchPrivate: s.chapters.length === 0 && !this.flip(), privateLineText: L.privateLine(L.coauthorLower), joinedTop: !!(s.joinedNew || (s.acceptedNew && this.flip())) && myTurn && s.chapters.length > 0 && !s.chapters.some(c => c.author === meKey), joinedTitle: L.joinedTitle(them.name), matchedKicker: s.acceptedNew ? L.acceptedKicker : L.matchedKicker, declinedKicker: them.cancelled ? L.cancelledKicker : L.declinedKicker, canCancel: !this.flip() && !s.inbound && awaiting && !them.declined, cancelLabel: pending && s.pair === 'random' ? L.cancelMatch : L.cancelInvite, matchedTitle: L.matchedTitle(them.name), matchedLine: !myTurn && s.chapters.some(c => c.author === meKey) ? L.matchedLineAfter(them.name, them.g, per) : !myTurn ? L.matchedLineSecond(them.name, them.g, per) : n === 0 ? L.matchedLineFirst(them.name, them.g, per) : L.matchedLine(them.name, them.g, per), randomSearchTop: pending && s.pair === 'random' && !this.flip(), inviteSentTop: !!them.invited && !this.flip() && (myTurn || pending), topBefore: !!myTurn, topAfter: !myTurn, inviteDeclined: !!them.declined && !this.flip(), inviteSentLine: L.inviteSentLine(them.name, them.g), inviteDeclinedLine: L.inviteDeclinedLine(them.name), declinedTitle: them.cancelled ? L.cancelledTitle : L.declinedTitle(them.name || cap(L.yourFriend)), hasRematch: !!s.rematchFrom && !this.flip(), rematchNote: s.rematchFrom ? L.rematchNote(s.rematchFrom, s.rematchG) : '', declinedBody: n > 0 ? L.declinedBodyText(them.g) : L.declinedBodyBlank, seeInviteOf: L.seeInviteOf(them.name),
      periodLine: L.perTurn(per),
      chaptersLabel: L.wordsCount(total),
      invitePending: pending && s.pair === 'invite',
      inviteLink: HOST() + '/j/' + s.id, showSettings: !s.inbound && eff !== 'ended', inviteCode: joinCode(s.id),
      hasChapters: n > 0, noChapters: n === 0,
      hasChapterTitles: s.chapters.some(c => c.chapter),
      blocks: s.chapters.flatMap((c, i) => {
        const opens = i === 0 || !!c.chapter;
        const anyCh = s.chapters.some(x => x.chapter) || (myTurn && this.state.chapterDrafts && this.state.chapterDrafts[s.id] != null);
        const mark = i === 0 && anyCh && !c.chapter ? true : c.chapter;
        const unnamed = mark === true;
        const chNum = s.chapters.slice(0, i + 1).filter((x, k) => x.chapter || (k === 0 && anyCh)).length;
        const noNames = s.nameChapters === false;
        const rows = mark ? [{ isHeading: true, isText: false, anchor: 'tms-ch-' + i, num: L.chapterN(chNum), title: unnamed || noNames ? '' : mark, hasTitle: !unnamed && !noNames, bigNum: noNames || unnamed, smallNum: !noNames && !unnamed, canEdit: !noNames && s.status !== 'ended', edit: () => this.setState({ dialog: 'chapter', chapterEdit: { idx: i, num: L.chapterN(chNum), text: unnamed ? '' : mark, blank: !!unnamed } }) }] : [];
        const paras = splitParas(c.text);
        const mineC = this.flip() ? c.author === 'partner' : c.author === 'me';
        const rte = this.state.retouchEdit;
        if (rte && rte.sid === s.id && rte.idx === i) {
          const rtSave = () => { const el = this.rtEl; const t = el ? htmlToText(el.innerHTML).replace(/\s+$/, '') : ''; if (!t.trim()) return; if (t !== c.text) { this.patch(s.id, st => ({ chapters: st.chapters.map((x, k) => k === i ? { ...x, text: t, edited: true, original: x.original != null ? x.original : x.text } : x) })); this.toast(L.toastRetouched); } this.setState({ retouchEdit: null }); };
          rows.push({ isEditing: true, isText: false, isHeading: false, date: fmtDate(c.at), color: ink(s.colors[c.author]),
            cancel: () => this.setState({ retouchEdit: null }), save: rtSave,
            onKey: e => {
              const mod = e.ctrlKey || e.metaKey;
              if (e.key === 'Escape') { e.preventDefault(); this.setState({ retouchEdit: null }); return; }
              if (mod && e.key === 'Enter') { e.preventDefault(); rtSave(); return; }
              if (mod && (e.key === 'i' || e.key === 'I')) { e.preventDefault(); try { document.execCommand('italic'); } catch (err) {} return; }
              if (e.key === 'Tab' && !e.shiftKey && !mod && !e.altKey) { e.preventDefault(); this.insertPlain('\t'); }
            } });
          return rows;
        }
        const tip = this.rtTip;
        const tipPos = ev => { if (tip.current) tip.current.style.transform = 'translate(' + (ev.clientX + 14) + 'px,' + (ev.clientY + 16) + 'px)'; };
        const tipShow = ev => { if (!mineC || rte || !tip.current) return; tipPos(ev); if (this.rtTipKey === s.id + ':' + i) return; this.rtTipKey = s.id + ':' + i; clearTimeout(this.rtTipT); tip.current.style.opacity = '1'; this.rtTipT = setTimeout(() => { if (tip.current) tip.current.style.opacity = '0'; }, 1400); };
        const tipMove = ev => { if (mineC && !rte) tipPos(ev); };
        const tipHide = () => { clearTimeout(this.rtTipT); this.rtTipKey = null; if (tip.current) tip.current.style.opacity = '0'; };
        const hl = 'transparent';
        paras.forEach((p, j) => rows.push({ isText: true, isHeading: false, isBreak: false, hl, edited: j === 0 && !!c.edited, hoverIn: tipShow, hoverMove: tipMove, hoverOut: tipHide, cursor: mineC && !rte ? 'pointer' : 'auto', tap: ev => { if (!mineC || rte) return; const sel = window.getSelection && String(window.getSelection()); if (sel) return; tipHide(); this.setState({ retouchEdit: { sid: s.id, idx: i, text: c.text, x: ev.clientX, y: ev.clientY + 4 } }); }, turn: j === 0 ? (mineC ? 'mine' : 'theirs') : '', date: j === 0 ? fmtDate(c.at) : '', text: p.text, rich: richText(p.text), indent: p.indent, gap: '0px', color: ink(s.colors[c.author]) }));
        return rows;
      }),
      titleAsk: eff === 'ended' && !!s.titleProposal && s.titleProposal.by === themKey,
      titleWait: eff === 'ended' && !!s.titleProposal && s.titleProposal.by === meKey,
      titleAskKicker: s.titleProposal ? T().titleAskKicker(them.name) : '',
      titleAskTitle: s.titleProposal ? (s.titleProposal.counter ? T().titleAskCounter(them.name, s.titleProposal.title) : T().titleAskTitle(them.name, s.titleProposal.title)) : '',
      titleAskBody: T().titleAskBody,
      titleAskAccept: T().titleAskAccept,
      titleAskKeep: s.titleProposal ? T().titleAskKeep(s.title) : '',
      titleWaitNote: s.titleProposal ? T().titleWaitNote(them.name, s.titleProposal.title) : '',
      isEnded: eff === 'ended' && !s.titleProposal, claim, penCard, canCommit, lateCommit: canCommit && (eff === 'open' || s.lateOk === meKey),
      isRespond: live && myTurn && theirProposal,
      isWrite: canCommit || keepsDraft,
      isPaused: paused, canPause: live && eff === 'active' && myTurn && !awaiting && !paused,
      pausedUntil: paused ? L.pausedUntil(fmtDay(s.pause.until)) : '', pausedDay: paused ? L.untilDay(fmtDay(s.pause.until)) : '', pausedLine: paused ? L.pausedTheirs(theirName) : '',
      resumedEarly: !myTurn && s.pause && s.pause.resumedAt && s.pause.by === s.turn ? L.resumedEarly(theirName) : '',
      isWait: !paused && !s.inbound && eff === 'active' && !myTurn && !awaiting && !penCard,
      isWaitInvite: !s.inbound && !myTurn && awaiting && !them.declined, waitInviteKicker: pending && s.pair === 'random' ? L.randomKicker : L.waitInviteKicker, waitInviteTitle: pending ? (s.pair === 'random' ? L.randomTitle : L.waitInviteTitleLink) : L.waitInviteTitle(them.name), waitInviteLine: pending ? (s.pair === 'random' ? L.waitRandomLine(per) : L.waitInviteLineLink(per)) : L.waitInviteLine(them.name, per, them.g),
      isInbound: !!s.inbound, notInbound: !s.inbound, inboundLine: L.inboundLine(them.name, them.g), inboundSub: L.inboundSub(per),
      canLeaveStory: !s.inbound && !s.leftBy && s.status === 'active' && !awaiting,
      nextLabel: myTurn ? L.yourTurn : keepsDraft || canCommit ? L.pen.draft : L.theirTurn(theirName), writingLine: writing ? L.isWriting(theirName) : '', writeKicker: n === 0 ? L.writeBeginning : L.yourTurn,
      leftLine: (this.state && this.state.vfGuest) ? '' : paused ? L.pausedUntil(fmtDay(s.pause.until)) : awaiting ? (pending && s.pair === 'random' ? L.clockOnMatch : pending ? L.clockOnJoin : L.clockOnJoinG(them.g)) : !canCommit ? (myTurn && theirProposal ? L.pen.answerFirst(theirName) : L.pen.turnOf(theirName)) : eff === 'active' ? (myTurn ? L.toCommit(fmtLeft(left)) : L.graceExpired) : claim ? L.toCommit(hoursLeft(claim.until - now)) : L.graceExpired,
      leftColor: awaiting ? 'var(--color-neutral-500)' : canCommit && (left < DAY || !myTurn) ? 'var(--color-accent-300)' : 'var(--color-neutral-400)',
      leftBig: awaiting ? (pending && s.pair === 'random' ? L.clockOnMatch : pending ? L.clockOnJoin : L.clockOnJoinG(them.g)) : L.leftBig(fmtLeft(left)),
      waitLine: pending ? L.waitPending : L.waitLine(them.name),
      waitProposalNote: L.waitProposalNote(theirName),
      proposeLabel: myProposal ? L.withdrawProposal : L.proposeEnd,
      canPropose: live && myTurn && !theirProposal && s.chapters.some(c => c.author === themKey),
      proposalShort: L.proposalShort(theirName), proposalNote: L.proposalNote(theirName, L.pron[this.flip() ? 'f' : ((s.partner && s.partner.g) || 'x')]),
      commitLabel: this.state.vfGuest ? L.vfCommit(this.state.vfGuestName) : L.commitLabel,
      placeholder: n === 0 ? L.placeholderFirst : L.placeholderNext(them.name),
      isFirst: myTurn && (n === 0 || s.chapters.every(c => c.author === themKey)), firstHint: L.privateLine(theirName),
      respondKicker: L.respondKicker(them.name),
      respondTitle: L.respondTitle(them.name, s.title || L.untitledWith(pending ? (s.pair === 'random' ? L.anonPen : (them.name && them.name !== L.coauthorLower ? them.name : L.yourFriend)) : them.name, me.name)),
      periodName: per,
      themLeft, themLeftTitle: L.themLeftTitle(them.name), themLeftBody: L.themLeftBody, canUnshelve: !!s.shelved && !iLeft, endedKicker: s.shelved && !iLeft ? L.shelvedOn(fmtDateY(s.endedAt || Date.now())) : iLeft ? L.leftOn(fmtDateY(s.leftAt || Date.now())) : L.endedKicker(fmtDateY(s.endedAt || s.deadline)), iLeft,
      sequelTitle: L.sequelTitle, sequelLine: L.sequelLine(theirName),
      sequelCta: L.sequelCta(L.volume((s.volume || 1) + 1)),
      sequelOpenCta: L.sequelOpenCta(L.volume((s.volume || 1) + 1)),
      prevOpenCta: L.prevOpenCta(L.volume(Math.max(1, (s.volume || 1) - 1))),
      inSeries: !!s.series, seriesName: s.series || '', seriesKicker: s.series ? T().seriesOf(s.series, T().volume(s.volume || 1)) : '',
      isSequel: !!s.sequelOf && !s.series && s.status !== 'ended', sequelOfLine: L.sequelOfLine((this.state.stories.find(x => x.id === s.sequelOf) || {}).title || ''),
      endedLine: L.endedLine(n, total),
      whoTurn,
    };
  }

  card(s) {
    const L = T(), v = this.view(s), tn = cap(v.theirName), withPart = v.withLine;
    let sub, clock, group;
    const iLeft = !!s.leftBy && s.leftBy === this.keys().meKey;
    const themLeft = !!s.leftBy && s.leftBy === this.keys().themKey && s.status !== 'ended';
    if (themLeft) { sub = L.withLeft(tn) + ' \u00B7 ' + L.declinedNext; clock = ''; group = 'mine'; }
    else if (iLeft) { sub = withPart + ' \u00B7 ' + L.wordsCount(s.chapters.reduce((a, c) => a + words(c.text), 0)); clock = L.leftOn(fmtDateY(s.leftAt || Date.now())); group = 'ended'; }
    else if (v.eff === 'ended' && s.shelved) { sub = withPart + ' \u00B7 ' + L.wordsCount(s.chapters.reduce((a, c) => a + words(c.text), 0)); clock = L.shelvedOn(fmtDateY(s.endedAt || Date.now())); group = 'ended'; }
    else if (v.eff === 'ended' && s.titleProposal) { const mineAsk = s.titleProposal.by !== this.keys().meKey; sub = withPart + ' \u00B7 ' + (mineAsk ? L.titlePendingMine(tn) : L.titlePendingTheirs(tn)); clock = ''; group = mineAsk ? 'mine' : 'theirs'; }
    else if (v.eff === 'ended') { sub = withPart + ' \u00B7 ' + L.wordsCount(s.chapters.reduce((a, c) => a + words(c.text), 0)); clock = L.theEnd(fmtDateY(s.endedAt || s.deadline)); group = 'ended'; }
    else if (v.claim) { const h = hoursLeft(v.claim.until - this.state.now); sub = withPart + ' \u00B7 ' + (!v.myTurn ? L.pen.cardSoon(h) : v.theirProposal ? L.proposesEnd(tn) : L.pen.cardLate); clock = v.myTurn ? L.toCommit(h) : ''; group = v.myTurn ? 'mine' : 'theirs'; }
    else if (v.eff === 'open') { sub = withPart + ' \u00B7 ' + (v.myTurn ? (v.theirProposal ? L.proposesEnd(tn) : L.pen.cardLate) : L.wordsCount(s.chapters.reduce((a, c) => a + words(c.text), 0))); clock = v.myTurn ? L.graceExpired : ''; group = 'mine'; }
    else if (!v.myTurn && v.canCommit) { sub = withPart + ' \u00B7 ' + L.pen.cardLate; clock = L.graceExpired; group = 'mine'; }
    else if (v.isPaused) { sub = v.myTurn ? withPart : withPart + ' \u00B7 ' + L.paused.toLowerCase(); clock = v.myTurn ? v.pausedUntil : v.pausedDay; group = v.myTurn ? 'mine' : 'theirs'; }
    else if (v.myTurn && v.theirProposal) { sub = withPart + ' \u00B7 ' + L.proposesEnd(tn); clock = leftDigits(v.left); group = 'mine'; }
    else if (v.myTurn) { const tot = s.chapters.reduce((a, c) => a + words(c.text), 0); sub = withPart + ' \u00B7 ' + L.wordsCount(tot); clock = v.awaiting ? L.noClock : leftDigits(v.left); group = 'mine'; }
    else if (s.partner.invited && !this.flip() && !v.myTurn) { sub = L.withInvitedWait(s.partner.name); clock = L.noClock; group = 'theirs'; }
    else if (s.partner.declined && !this.flip()) { sub = L.withDeclined(s.partner.name) + ' \u00B7 ' + L.declinedNext; clock = ''; group = 'mine'; }
    else { sub = (v.pending ? withPart : (this.state.writing || []).includes(s.id) ? L.isWriting(tn) : L.theirTurnLow(tn)) + (v.myProposal ? ' \u00B7 ' + L.youProposed : ''); clock = v.awaiting ? L.noClock : leftDigits(v.left); group = 'theirs'; }
    const open = () => { const pv = this.state.view; this.setState({ view: { name: 'story', id: s.id, from: pv.name, fromKey: pv.key }, activeCh: null }); window.scrollTo(0, 0); };
    const isClaim = v.eff === 'open' && !v.myTurn && !v.claim && !themLeft;
    const cta = themLeft ? L.inviteSomeoneCta : iLeft ? L.readCta : s.partner.declined && !this.flip() ? L.inviteSomeoneCta : s.partner.invited && !this.flip() && !v.myTurn ? L.openCta2 : isClaim ? L.takePenCta : v.claim && !v.myTurn ? L.openCta2 : v.eff === 'ended' ? (s.titleProposal && s.titleProposal.by !== this.keys().meKey ? L.answerCta : L.readCta) : v.isPaused && !v.myTurn ? L.openCta2 : v.theirProposal ? L.answerCta : L.writeCta;
    const forgotten = v.eff === 'open' && !v.claim && group === 'mine' && this.state.now - s.deadline > FORGOTTEN;
    const urgent = (v.eff === 'open' && !forgotten) || (!v.myTurn && v.canCommit) || (v.eff === 'active' && v.left > 0 && v.left < DAY);
    const detail = sub.indexOf(withPart + ' \u00B7 ') === 0 ? ' \u00B7 ' + sub.slice(withPart.length + 3) : (sub === withPart ? '' : ' \u00B7 ' + sub);
    const named = !v.pending;
    const editTitle = e => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ dialog: 'title', titleEdit: { id: s.id, text: s.title } }); };
    return { id: s.id, title: v.title, sub, clock, group, series: s.series || '', volume: s.volume || 1, volLabel: L.volume(s.volume || 1), isEndedCard: iLeft || v.eff === 'ended', notEndedCard: !iLeft && v.eff !== 'ended', canEditTitle: !iLeft && v.eff !== 'ended' && !s.endProposal && !this.state.proposals[s.id], canShare: s.chapters.length > 0, showPencil: !(s.chapters.length > 0) && !iLeft && v.eff !== 'ended' && !s.endProposal && !this.state.proposals[s.id], share: e => { e.stopPropagation(); this.setState({ dialog: 'libShare', libShareId: s.id, shareCopied: false }); }, shareKey: e => e.stopPropagation(), left: v.left, forgotten, claimBorder: forgotten ? '#d9d2c5' : 'var(--color-accent)', claimShadow: forgotten ? '#e6e0d4' : 'var(--color-accent-800)',
      isClaim, notClaim: !isClaim, withLine: withPart,
      words: L.wordsCount(s.chapters.reduce((acc, c2) => acc + words(c2.text), 0)), claimTitle: L.claimTitle(tn), endedAt: iLeft ? (s.leftAt || 0) : (s.endedAt || s.deadline || 0), theirColor: v.theirColor, open, editTitle, cta, urgent, titleDeco: this.state.hoverCard === s.id ? 'underline' : 'none', subPre: named ? L.withPre : withPart, subName: named ? v.theirName : '', subDetail: detail, inkColor: v.theirInk, clockColor: urgent ? 'var(--color-accent)' : '#3a3632', ctaOpacity: this.state.hoverCard === s.id ? 1 : 0, hover: () => { if (this.state.hoverCard !== s.id) this.setState({ hoverCard: s.id }); }, unhover: () => { if (this.state.hoverCard === s.id) this.setState({ hoverCard: null }); }, editKey: e => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); }, key: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } } };
  }

  isVisitor() { const n = this.state.view.name; return n === 'read' || n === 'welcome' || n === 'wsignup'; }
  nhPast() { if (this.isVisitor()) return []; return this.pastPartners(); }
  pastPartners() {
    const seen = new Map();
    this.state.stories.forEach(s => {
      const p = s.partner; if (!p || p.pending || !p.name || s.inbound || s._public || s._invite) return;
      const both = s.chapters.some(c => c.author === 'me') && s.chapters.some(c => c.author === 'partner'); if (!both) return;
      const last = Math.max(...s.chapters.map(c => c.at || 0));
      const key = p.uid || p.name + '|' + (p.last || ''), prev = seen.get(key);
      if (!prev || last > prev.lastAt) seen.set(key, { ...p, invited: undefined, declined: undefined, color: s.colors && s.colors.partner, lastAt: last, realName: p.name, story: s.title || '' });
    });
    const list = [...seen.values()], count = {};
    list.forEach(p => { count[p.realName] = (count[p.realName] || 0) + 1; });
    list.forEach(p => { if (count[p.realName] > 1) p.name = p.last ? p.realName + ' ' + p.last[0] + '.' : p.story ? p.realName + ' \u00B7 ' + p.story : p.realName; });
    return list.sort((a, b) => b.lastAt - a.lastAt);
  }
  readVals(L) {
    const v = this.state.view, s = v.name === 'read' ? this.state.stories.find(x => x.id === v.id) : null;
    if (!s) return { isRead: false };
    const meN = s._public && s.owner ? s.owner.name : ME.name, vw = this.view(s), n = s.chapters.length, w = s.chapters.reduce((a, c) => a + String(c.text).split(/\s+/).filter(Boolean).length, 0);
    const vols = s.series ? this.state.stories.filter(x => x.series === s.series).sort((a, b) => (a.volume || 1) - (b.volume || 1)) : [];
    const go = id => { this.setState({ view: { ...v, id } }); window.scrollTo(0, 0); };
    return {
      isRead: true, readIsAuthor: !s._public, readTitle: s.title || vw.title,
      readInSeries: !!s.series, readSeriesKicker: s.series ? L.seriesOf(s.series, L.volume(s.volume || 1)) : '',
      readNameA: meN, readColorA: css(s.colors.me), readNameB: s.partner.name, readColorB: css(s.colors.partner),
      readMeta: L.readMeta(n, w) + (s.status === 'ended' ? '' : ' \u00B7 ' + L.readInProgress),
      readBlocks: (vw.blocks || []).map(b => ({ ...b, canEdit: false })), readEnded: s.status === 'ended' && !s.titleProposal, readOngoing: s.status !== 'ended', readOngoingText: (s.turn === 'me' ? meN : (s.partner && !s.partner.pending && s.partner.name)) ? L.readTurnLine(s.turn === 'me' ? meN : s.partner.name) + ' ' + L.readComeBack : L.readToBeContSub, readTurnOn: s.status !== 'ended' && !!(s.turn === 'me' ? meN : (s.partner && !s.partner.pending && s.partner.name)), readTurnText: L.readTurnLine(s.turn === 'me' ? meN : ((s.partner && s.partner.name) || '')), readTurnColor: css(s.turn === 'me' ? s.colors.me : s.colors.partner),
      readHasVols: vols.length > 1, readSeriesHead: L.readSeriesHead,
      readVols: vols.map(x => ({ label: L.volume(x.volume || 1), title: x.title || this.view(x).title, current: x.id === s.id, color: x.id === s.id ? 'var(--color-neutral-500)' : 'var(--color-text)', open: () => go(x.id) })),
      readBack: () => { this.setState({ view: v.back || (this.uid ? { name: 'dash' } : { name: 'welcome' }) }); window.scrollTo(0, 0); },
      readCtaLabel: (this.state.draftPending || this.state.vfStep || this.state.vfGuest) ? L.readCtaResume : L.readCtaBtn, readStartOwn: () => this.state.vfStep ? this.vfResume() : this.state.draftPending ? this.setState({ dialog: 'new', nhResume: true }) : this.gateNew() || this.vfOpenGuest(),
    };
  }

  wInsert(text) {
    const el = this.wTa; if (!el) return;
    const s = el.selectionStart, e = el.selectionEnd, v = el.value, nv = v.slice(0, s) + text + v.slice(e), c = s + text.length;
    this.setState({ wDraft: nv }, () => { el.focus(); el.setSelectionRange(c, c); this.wGrow(true); this.persistDrafts(); });
  }
  caretRoom(bottom) {
    const vv = window.visualViewport, vh = vv ? vv.height : window.innerHeight, top = vv ? vv.offsetTop : 0;
    const limit = top + vh - 120;
    if (bottom > limit) window.scrollBy({ top: bottom - limit, behavior: 'auto' });
  }
  edCaretRoom() {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const sel = window.getSelection(); if (!sel || !sel.rangeCount || !this.ed || !this.ed.contains(sel.anchorNode)) return;
      const r = sel.getRangeAt(0).cloneRange(); r.collapse(false);
      let rect = r.getClientRects()[0];
      if (!rect) { const m = document.createElement('span'); m.textContent = '\u200b'; r.insertNode(m); rect = m.getBoundingClientRect(); m.remove(); }
      if (rect) this.caretRoom(rect.bottom);
    }));
  }
  wGrow(scroll) { const el = this.wTa; if (!el) return; requestAnimationFrame(() => { const y = window.scrollY; el.style.height = 'auto'; el.style.height = Math.max(110, el.scrollHeight) + 'px'; if (window.scrollY !== y) window.scrollTo(0, y); if (scroll && document.activeElement === el && el.selectionEnd >= el.value.length - 1) this.caretRoom(el.getBoundingClientRect().bottom); }); }
  welcomeVals(L) {
    const W = L.welcome, vn = this.state.view.name, d = this.state.wDraft || '', n = d.trim() ? d.trim().split(/\s+/).length : 0;
    const to = view => { this.setState({ view }); window.scrollTo(0, 0); };
    return {
      W, wStartLabel: (this.state.draftPending || this.state.vfStep || this.state.vfGuest) ? L.readCtaResume : W.start, wCloseLabel: (this.state.draftPending || this.state.vfStep) ? L.readCtaResume : W.closeCta, isWelcome: vn === 'welcome', isWSignup: vn === 'wsignup', isWLogin: vn === 'wlogin', isWName: vn === 'wname', notWelcome: vn !== 'welcome' && vn !== 'wsignup' && vn !== 'wlogin' && vn !== 'wname' && !this.joinIsVisitor(),
      wSocialG: () => { this.setState(st => ({ acctVia: 'google', acct: { ...(st.acct || ACCT0), email: 'emie.laurent@gmail.com' } })); this.finishSignup(L); },
      wSocialA: () => { if (this.state.nhSignup) { this.setState({ acctVia: 'apple', wNameVal: '', nhApple: true }); return; } this.setState({ acctVia: 'apple', wNameVal: '', nameFrom: this.state.view }); to({ name: 'wname' }); },
      nhAppleOn: !!this.state.nhApple, nhAppleOff: !this.state.nhApple, nhAppleBack: () => this.setState({ nhApple: false }),
      wNameVal: this.state.wNameVal || '', onWName: e => this.setState({ wNameVal: e.target.value }),
      wNameOp: (this.state.wNameVal || '').trim() ? 1 : 0.45,
      wNameGo: () => { const n = (this.state.wNameVal || '').trim(); if (!n) return; ME.name = n; this.setState(st => ({ nhApple: false, acct: { ...(st.acct || ACCT0), first: n, last: '', email: 'k7x2q9@privaterelay.appleid.com' } })); this.finishSignup(L); },
      wNameEnter: e => { if (e.key !== 'Enter') return; const n = (this.state.wNameVal || '').trim(); if (!n) return; ME.name = n; this.setState(st => ({ nhApple: false, acct: { ...(st.acct || ACCT0), first: n, last: '', email: 'k7x2q9@privaterelay.appleid.com' } })); this.finishSignup(L); },
      wNameBack: () => { this.setState({ view: this.state.nameFrom || { name: 'wsignup' }, acctVia: null }); window.scrollTo(0, 0); },
      wLoginG: () => { this.setState({ acctVia: 'google', loginPw: '', loginErr: false, hasAccount: true, pendingNew: false }); to({ name: 'dash' }); },
      wLoginA: () => { this.setState({ acctVia: 'apple', loginPw: '', loginErr: false, hasAccount: true, pendingNew: false }); to({ name: 'dash' }); },
      wLoginAsk: !this.state.forgotSent, wForgotSent: !!this.state.forgotSent, wLoginEmail: this.state.loginEmail || '', wLoginEmailShown: (this.state.loginEmail || '').trim(),
      onWLoginEmail: e => this.setState({ loginEmail: e.target.value, loginErr: false }),
      wLoginPw: this.state.loginPw || '', onWLoginPw: e => this.setState({ loginPw: e.target.value, loginErr: false }),
      wLoginPwShow: !!this.state.loginPwShow, wLoginPwShowNot: !this.state.loginPwShow, wLoginPwShowType: this.state.loginPwShow ? 'text' : 'password', wLoginPwShowLabel: this.state.loginPwShow ? W.hidePw : W.showPw,
      wLoginPwToggle: () => this.setState(st => ({ loginPwShow: !st.loginPwShow })),
      wLoginErr: !!this.state.loginErr, wLoginErrText: ({ email: W.errEmail, emailBad: W.errEmailBad, pw: W.errPw, many: W.errTooMany })[this.state.loginErr] || W.errLogin,
      wLoginDone: () => this.signInNow(),
      wLoginEnter: e => { if (e.key === 'Enter') this.signInNow(); },
      wLoginSocial: () => { this.setState({ loginPw: '', loginErr: false, hasAccount: true, pendingNew: false }); to({ name: 'dash' }); },
      wForgot: () => { const em = (this.state.loginEmail || '').trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { this.setState({ loginErr: em ? 'emailBad' : 'email' }); return; } if (api.backendOn) api.sendReset(em); this.setState({ forgotSent: true, resent: false, loginErr: false }); window.scrollTo(0, 0); },
      wBackToLogin: () => this.setState({ forgotSent: false }),
      wResend: () => { const em = (this.state.loginEmail || '').trim(); if (api.backendOn && em) api.sendReset(em); this.setState({ resent: true }); }, wResendLabel: this.state.resent ? W.resent : W.resend,
      wPw: this.state.wPw || '', onWPw: e => { const v = e.target.value; this.setState(st => ({ wPw: v, wErr: st.wErr && { ...st.wErr, pw: false } })); },
      wPwShow: !!this.state.wPwShow, wPwShowNot: !this.state.wPwShow, wPwShowType: this.state.wPwShow ? 'text' : 'password', wPwShowLabel: this.state.wPwShow ? W.hidePw : W.showPw,
      wPwToggle: () => this.setState(st => ({ wPwShow: !st.wPwShow })),
      wPwHintColor: (this.state.wPw || '').length >= 8 ? '#5d5294' : this.state.wErr && this.state.wErr.pw ? '#9a3b2f' : '#5c5750',
      wLoginBack: () => { if (this.state.forgotSent) { this.setState({ forgotSent: false }); return; } this.setState({ view: this.state.loginBack || { name: 'welcome' } }); window.scrollTo(0, 0); },
      wLoginToNew: () => { this.setState(st => ({ view: { name: 'welcome' }, forgotSent: false, dialog: 'new', newStep: 1, form: { ...st.form, title: '', later: false, period: 7, pair: 'invite', with: null } })); window.scrollTo(0, 0); },
      wDraft: d, wEmpty: !d.trim(), wNoText: !d.replace(/\s/g, ''), wPhShow: !d.replace(/[\t\n\r]/g, ''), wPhIndent: phPos(d, !!this.wTa && document.activeElement === this.wTa).indent, wPhTop: phPos(d).top, wSent: !!this.state.wSent, wNotSent: !this.state.wSent, wCount: n ? n + ' ' + (n > 1 ? W.words : W.word) : '',
      onWDraft: e => { this.setState({ wDraft: e.target.value }, () => this.persistDrafts()); this.wGrow(true); },
      wFocus: e => { if (!e.target.value) this.wInsert('\t'); },
      wBlur: e => { if (e.target.value === '\t') this.setState({ wDraft: '' }); },
      secretOpen: !!this.state.secretOpen, closeSecret: () => this.setState(st => st.secretFromW ? { secretOpen: false, secretFromW: false, wSent: true, wSentAt: Date.now() } : { secretOpen: false }), secretWrite: e => { e.stopPropagation(); this.setState(st => ({ secretOpen: false, dialog: 'new', newStep: 1, form: { ...st.form, title: '', later: false, period: 7, pair: 'invite', with: null } })); },
      wSend: () => { if (isSecret(d)) { this.setState({ secretOpen: true, secretFromW: true }); return; } if (d.trim()) this.setState({ wSent: true, wSentAt: Date.now() }); },
      wClock: this.state.wSent ? L.leftPrefix + ' ' + durLeft(7 * DAY - Math.max(0, (this.state.now || Date.now()) - (this.state.wSentAt || Date.now()))) : '',
      wRewrite: () => this.setState({ wSent: false }),
      wParas: !this.state.wSent ? [] : splitParas(d).map((p, i) => ({ text: p.text, indent: p.indent, date: i ? '' : W.today })),
      wHasRecap: !!this.state.pendingNew,
      wRecap: (() => { const f = this.state.form || {}, rnd = !f.with && f.pair === 'random'; const who = f.with ? W.withR(f.with.partner.name) : rnd ? W.withStrangerR : f.pair === 'past' && f.pastName ? W.withR(f.pastName) : W.withFriendR; return who + ' \u00B7 ' + L.perTurn(periodLabel(rnd ? RANDOM_PERIOD : (f.period || 7))); })(),
      wTaRef: el => { if (el === this.wTa) return; this.wTa = el; this.wGrow(); },
      keepFocusW: e => e.preventDefault(),
      onWKey: e => { if (e.key === 'Enter' && !e.target.value.replace(/[\t\n\r]/g, '')) { e.preventDefault(); return; } if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !e.nativeEvent.isComposing) { e.preventDefault(); this.wInsert('\n\t'); return; } if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); this.wInsert('\t'); } },
      wIndent: () => { const el = this.wTa; if (!el) return; this.wInsert('\t'); },
      wOpenNew: () => this.state.vfGuest && this.state.vfGuestId ? (this.setState({ view: { name: 'story', id: this.state.vfGuestId } }), window.scrollTo(0, 0)) : this.state.vfStep ? this.vfResume() : this.state.draftPending ? this.setState({ dialog: 'new', nhResume: true }) : this.gateNew() || this.setState(st => ({ dialog: 'new', nhSignup: false, nhShare: true, nhResume: true, fdOn: true, fd: 'with', fdErr: false, form: { ...st.form, title: '', later: true, period: 7, pair: 'invite', with: null } })),
      wStart: () => { this.setState({ pendingNew: false }); to({ name: 'wsignup' }); },
      wBack: () => { if (this.state.pendingNew) { this.setState({ view: this.state.signupBack || { name: 'welcome' }, dialog: 'new', pendingNew: false }); window.scrollTo(0, 0); return; } to({ name: 'welcome' }); },
      wLogin: () => { this.setState(st => ({ loginBack: st.view, forgotSent: false, loginErr: false })); to({ name: 'wlogin' }); },
      wFinish: () => { const e = { first: !(this.state.wFirst || '').trim(), email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((this.state.wEmail || '').trim()), pw: (this.state.wPw || '').length < 8 }; if (e.first || e.email || e.pw) { this.setState({ wErr: e, wTaken: false }); return; } this.signupThen(this.state.wFirst.trim(), this.state.wEmail.trim(), this.state.wPw, () => this.finishSignup(L), () => this.setState({ wErr: { email: true }, wTaken: true })); },
      wFirst: this.state.wFirst || '', onWFirst: e => { const v = e.target.value; this.setState(st => ({ wFirst: v, wErr: st.wErr && { ...st.wErr, first: false } })); },
      wEmail: this.state.wEmail || '', onWEmail: e => { const v = e.target.value; this.setState(st => ({ wEmail: v, wTaken: false, wErr: st.wErr && { ...st.wErr, email: false } })); },
      wErrFirst: !!(this.state.wErr && this.state.wErr.first), wErrFirstText: W.errFirst,
      wErrEmail: !!(this.state.wErr && this.state.wErr.email), wErrEmailText: this.state.wTaken ? W.errEmailTaken : (this.state.wEmail || '').trim() ? W.errEmailBad : W.errEmail,
      wFirstLine: this.state.wErr && this.state.wErr.first ? '#9a3b2f' : 'rgba(28,30,42,.3)',
      wEmailLine: this.state.wErr && this.state.wErr.email ? '#9a3b2f' : 'rgba(28,30,42,.3)',
    };
  }
  vfOpenGuest() {
    if (this.state.vfGuest && this.state.vfGuestId) { this.setState({ view: { name: 'story', id: this.state.vfGuestId } }); window.scrollTo(0, 0); return; }
    this.setState(st => ({ dialog: 'new', nhSignup: false, nhShare: true, nhResume: true, fdOn: true, fd: 'with', fdErr: false, form: { ...st.form, title: '', later: true, period: 7, pair: 'invite', with: null } }));
  }
  vfAcctStart() {
    const w = this.state.vfWho, L = T();
    if (!w || (w === 'new' && !(this.state.vfWhoName || '').trim())) return;
    if (w === 'new') {
      const name = this.state.vfWhoName.trim();
      this.setState(st => ({ fdUsed: true, fdPartner: name, vfAcct: true, vfAcctInvite: true, vfGuestName: name, vfTitle: '', vfTitleLater: false, vfPer: 7, form: { ...st.form, title: L.vfWithTitle(name), later: false, period: 7, pair: 'invite', with: null } }), () => { this.createStory(); setTimeout(() => { const g = this.state.stories[0]; if (g) this.setState({ vfAcctId: g.id }); }, 0); });
    } else {
      const pn = w.slice(5), p = this.pastPartners().find(x => x.name === pn), shown = p ? (p.realName || p.name) : pn;
      this.setState(st => ({ vfAcct: true, vfAcctInvite: false, vfGuestName: shown, vfTitle: '', vfTitleLater: false, vfPer: 7, form: { ...st.form, title: L.vfWithTitle(shown), later: false, period: 7, pair: 'past', pastName: pn, with: null } }), () => { this.createStory(); setTimeout(() => { const g = this.state.stories[0]; if (g) this.setState({ vfAcctId: g.id }); }, 0); });
    }
  }
  vfStartGuest() {
    const name = (this.state.fdPartner || '').trim();
    this.setState(st => ({ stories: [], fdUsed: true, fdOn: false, fd: null, nhShare: false, nhSignup: false, vfGuest: true, vfGuestName: name, vfTitle: '', vfTitleLater: false, vfPer: 7, form: { ...st.form, title: name ? T().vfWithTitle(name) : '', later: !name, period: 7, pair: 'invite', with: null } }), () => { this.createStory(); setTimeout(() => { const g = this.state.stories[0]; if (g) this.setState({ vfGuestId: g.id, vfArrGuest: !hadAccount() }); if (!hadAccount()) this.showArrival(); }, 0); });
    window.scrollTo(0, 0);
  }
  vfCloseInv() {
    const go = !!this.state.vfArrAfter;
    this.setState({ invPop: false, vfInvMode: false, vfArrAfter: false, vfArrNote: false });
    if (go) this.showArrival();
  }
  vfResume() {
    const st = this.state.vfStep;
    if (st === 'signup') this.setState(s => ({ vfStep: null, dialog: 'new', nhShare: false, nhSignup: true, nhBackAnim: false, pendingNew: true, fdUsed: true, signupBack: s.view }));
    else this.setState({ vfStep: null, dialog: 'new', nhSignup: false, nhShare: true, nhResume: true, fdOn: true, fd: st });
  }
  nhShareGo() { const L = T(), fromSu = !!this.state.nhFromSignup; this.setState({ nhShare: false, dialog: 'new', view: { name: 'dash' } }, () => { this.createStory(); if (fromSu) this.showArrival(); }); window.scrollTo(0, 0); }
  finishSignup(L) {
        if (this.state.vfGuest) { this.setState({ dialog: null, nhSignup: false, nhShare: false, hasAccount: true, pendingNew: false, vfGuest: false, vfArrAfter: false, wSent: false, wDraft: '', freeSpent: true }, () => { setTimeout(() => { this._vfQuiet = true; try { if (this._commit) this._commit(); } finally { this._vfQuiet = false; } setTimeout(() => this.setState({ invPop: true, vfInvMode: true }), 250); }, 80); }); return; }
        if (this.state.pendingNew && this.state.fdUsed) { this.setState({ view: { name: 'dash' }, dialog: null, nhSignup: false, nhShare: false, hasAccount: true, pendingNew: false, wSent: false, wDraft: '', freeSpent: true, vfStep: null, vfArrAfter: true, vfPeriod: this.state.form.period || 7 }, () => { this.createStory(); setTimeout(() => this.setState({ invPop: true, vfInvMode: true }), 300); }); window.scrollTo(0, 0); return; }
        if (this.state.pendingNew && this.state.nhSignup && this.state.form.pair === 'invite' && !this.state.form.with) { const dl = document.querySelector('[data-tms-newdlg]'); this.setState({ nhH: dl ? dl.offsetHeight : 0, nhSignup: false, nhBackAnim: false, nhShare: true, nhFromSignup: true, hasAccount: true, freshUser: true, draftPending: true, pendingNew: false, wSent: false, wDraft: '', freeSpent: true }); return; }
        if (this.state.pendingNew) { this.setState({ view: { name: 'dash' }, dialog: null, nhSignup: false, hasAccount: true, pendingNew: false, wSent: false, wDraft: '', freeSpent: true }, () => { this.createStory(); this.toast(L.toastFree); this.showArrival(); }); window.scrollTo(0, 0); return; } this.setState(st => ({ view: { name: 'dash' }, hasAccount: true, wSent: false, wDraft: '', dialog: 'new', newStep: 1, form: { ...st.form, title: '', later: false, period: 7, pair: 'invite', with: null } })); window.scrollTo(0, 0);
  }
  accountVals(L) {
    const A = L.acct, W = L.welcome, a = this.state.acct || ACCT0, d = this.state.acctDraft || a, p = this.state.acctPw;
    const dirty = d.first !== a.first || d.last !== a.last || d.email !== a.email, valid = d.first.trim() && /.+@.+\..+/.test(d.email.trim());
    const set = k => e => { const v = e.target.value; this.setState(st => ({ acctDraft: { ...(st.acctDraft || st.acct || ACCT0), [k]: v }, acctErr: st.acctErr && { ...st.acctErr, [k]: false } })); };
    const setP = k => e => { const v = e.target.value; this.setState(st => ({ acctPw: { ...st.acctPw, [k]: v, err: null } })); };
    const pwOff = !p || !p.cur || (p.nw || '').length < 8;
    const eyeV = (pre, on) => ({ [pre + 'Show']: !!on, [pre + 'ShowNot']: !on, [pre + 'ShowType']: on ? 'text' : 'password', [pre + 'ShowLabel']: on ? W.hidePw : W.showPw });
    return {
      // Legal pages (app/mentions-legales, app/conditions, app/confidentialite), in the app's language.
      lgLegal: '/mentions-legales' + (LANG === 'en' ? '?lang=en' : ''), lgTerms: '/conditions' + (LANG === 'en' ? '?lang=en' : ''), lgPrivacy: '/confidentialite' + (LANG === 'en' ? '?lang=en' : ''),
      isAccount: this.state.view.name === 'account',
      dlgDelAcct: this.state.dialog === 'delAccount', delAcctOk: !!this.state.delAcctOk, delAcctBusy: !!this.state.delAcctBusy,
      delAcctOff: !this.state.delAcctOk || !!this.state.delAcctBusy, delAcctOp: (!this.state.delAcctOk || this.state.delAcctBusy) ? 0.45 : 1,
      delAcctCtaLabel: this.state.delAcctBusy ? T().acct.delBusy : T().acct.delCta,
      askDelAcct: () => this.setState({ dialog: 'delAccount', delAcctOk: false, delAcctBusy: false }),
      onDelAcctOk: e => this.setState({ delAcctOk: e.target.checked }),
      closeDelAcct: () => { if (!this.state.delAcctBusy) this.setState({ dialog: null, delAcctOk: false }); },
      confirmDelAcct: () => this.deleteAccountNow(),
      ntRemOn: this.state.remindersOn !== false, onNtRem: e => this.setReminders(e.target.checked),
      goAccount: () => { this.setState({ accountOpen: false, view: { name: 'account' }, acctDraft: null, acctPw: null, acctEditing: false }); window.scrollTo(0, 0); },
      acFirst: this.state.acctEditing ? d.first : a.first, acLast: this.state.acctEditing ? d.last : a.last, acEmail: this.state.acctEditing ? d.email : a.email, onAcFirst: set('first'), onAcLast: set('last'), onAcEmail: set('email'),
      acEmailChanged: d.email.trim() !== a.email, acDirty: dirty, acSaveOff: !dirty || !valid, acSaveOffOp: !dirty || !valid ? 0.45 : 1,
      acSave: () => { const er = { first: !d.first.trim(), email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()) }; if (er.first || er.email) { this.setState({ acctErr: er }); return; } if (!dirty) { this.setState({ acctEditing: false, acctDraft: null, acctErr: null }); return; } const n = { first: d.first.trim(), last: d.last.trim(), email: a.email }; const em = d.email.trim(); ME.name = n.first; this.setState({ acct: n, acctDraft: null, acctEditing: false, acctErr: null }); if (api.backendOn && this.uid) { api.saveProfile(this.uid, n.first, n.last); if (em !== a.email) api.setEmail(em); } if (em !== a.email) this.notice(A.toastEmail(em)); else this.toast(A.toastSaved); },
      acReset: () => this.setState({ acctDraft: null, acctEditing: false, acctErr: null }),
      acErrFirst: !!(this.state.acctErr && this.state.acctErr.first), acErrFirstText: W.errFirst,
      acErrEmail: !!(this.state.acctErr && this.state.acctErr.email), acErrEmailText: d.email.trim() ? W.errEmailBad : W.errEmail,
      acView: !this.state.acctEditing, acGuard: e => { if (!this.state.acctEditing) { e.preventDefault(); e.target.blur(); } }, acEditing: !!this.state.acctEditing, acTab: this.state.acctEditing ? 0 : -1, acPe: this.state.acctEditing ? 'auto' : 'none', acEdit: () => this.setState({ acctEditing: true, acctDraft: null, acctErr: null }), acSaveOffNo: false,
      acHasPw: !this.state.acctVia, acLastShown: a.last || '', acLastColor: a.last ? '#5d5294' : '#8a8478', acSocial: !!this.state.acctVia, acSocialText: this.state.acctVia ? A.viaText(this.state.acctVia === 'google' ? 'Google' : 'Apple') : '',
      acPwClosed: !p && !this.state.acctVia, acPwEditing: !!p && !this.state.acctVia, acPwOpen: () => this.setState({ acctPw: { cur: '', nw: '' } }), acPwCancel: () => this.setState({ acctPw: null }),
      acPwCur: (p && p.cur) || '', acPwNew: (p && p.nw) || '', onAcPwCur: setP('cur'), onAcPwNew: setP('nw'),
      ...eyeV('acPwCur', p && p.showCur), ...eyeV('acPwNew', p && p.showNew),
      acPwCurToggle: () => this.setState(st => ({ acctPw: { ...st.acctPw, showCur: !st.acctPw.showCur } })),
      acPwNewToggle: () => this.setState(st => ({ acctPw: { ...st.acctPw, showNew: !st.acctPw.showNew } })),
      acPwHintColor: p && (p.nw || '').length >= 8 ? '#5d5294' : '#5c5750',
      acPwErr: !!(p && p.err), acPwErrText: p && p.err === 'cur' ? A.errCur : A.errNew,
      acPwSaveOff: false, acPwSaveOffOp: pwOff ? 0.45 : 1,
      acPwSave: () => this.changePassword(p, a, A),
      acPwForgot: () => { if (api.backendOn) api.sendReset(a.email); this.setState({ acctPw: null }); this.notice(A.toastReset(a.email)); },
    };
  }
  joinVals(L) {
    const v = this.state.view, s = v.name === 'join' ? this.state.stories.find(x => x.id === v.id) : null;
    if (!s) return { isJoin: false };
    const mode = this.state.joinMode || 'open', c0 = s.chapters[0], words = s.chapters.reduce((a, c) => a + String(c.text).split(/\s+/).filter(Boolean).length, 0);
    const known = !!(s.partner.invited || s.inbound), who = this.inviterOf(s);
    const ex = c0 ? String(c0.text).trim() : '';
    const jd = this.state.joinErr, W = L.welcome, pw = this.state.joinPw || '';
    return {
      isJoin: true, joinOpen: mode === 'open' && !this.state.joinStep, joinSignup: mode === 'open' && this.state.joinStep === 'signup', joinTaken: mode === 'taken',
      joinSignupLead: L.signupLead(this.inviterOf(s).from), joinNoteText: known ? L.joinNoteKnown : L.joinNote, joinName: this.state.joinName ?? '', joinEmail: this.state.joinEmail ?? '',
      onJoinName: e => { const v = e.target.value; this.setState(st => ({ joinName: v, joinErr: st.joinErr && { ...st.joinErr, first: false } })); }, onJoinEmail: e => { const v = e.target.value; this.setState(st => ({ joinEmail: v, joinErr: st.joinErr && { ...st.joinErr, email: false } })); },
      joinCancelSignup: () => this.setState({ joinStep: null }),
      joinModes: (known ? [['open', L.joinModeOpen]] : [['open', L.joinModeOpen], ['taken', L.joinModeTaken]]).map(([k, label]) => ({ label, checked: mode === k, pick: () => this.setState({ joinMode: k, joinStep: null }) })),
      joinHeading: known ? (this.state.stories.some(x => x.id !== s.id && !x.inbound && x.partner && x.partner.name === who.from) ? L.joinHeadingKnown(who.to, who.from) : L.joinHeadingNew(who.to, who.from)) : L.joinHeading(who.from), joinShowModes: !known && !s._invite, // prototype switch, not for real invitations joinBackLabel: s.inbound ? L.backHome : L.joinBack, joinHasTitle: !!s.title, joinStoryTitle: s.title ? '\u00AB ' + s.title + ' \u00BB' : '',
      joinPer: L.perTurn(periodLabel(s.period)), joinWords: c0 ? L.wordsCount(words) : L.joinNoWords,
      joinHasExcerpt: !!c0, joinNoExcerpt: !c0, joinHasChapter: !!(c0 && c0.chapter), joinChapter: c0 && c0.chapter ? c0.chapter : '', joinChapterNum: L.chapterN(1),
      joinVisitor: !known, joinExMax: ex.length > 420 ? '15.75em' : 'none', joinExMask: ex.length > 420 ? 'linear-gradient(180deg,#000 62%,transparent)' : 'none', joinRecap: c0 ? L.perTurn(periodLabel(s.period)) + ' \u00B7 ' + L.wordsCount(words) : L.perTurn(periodLabel(s.period)),
      joinYourTurn: L.joinYourTurn(who.to || ''), joinCta: L.joinCtaAccept,
      joinReadyText: L.joinReady(who.from),
      joinHowText: L.joinHowShort(who.from, periodLabel(s.period)), joinExOpen: !!this.state.joinEx, joinExBtn: this.state.joinEx ? L.joinExHide : L.joinExShow, joinExToggle: () => this.setState(st => ({ joinEx: !st.joinEx })),
      joinSteps: L.joinHow(who.from, periodLabel(s.period), !!c0).map((r, i) => ({ n: String(i + 1), title: r[0], text: r[1] })),
      joinLogin: () => { this.setState({ pendingJoin: s.id, loginBack: this.state.view, forgotSent: false, loginErr: false, joinStep: null, view: { name: 'wlogin' } }); window.scrollTo(0, 0); },
      joinSocial: () => { this.setState({ hasAccount: true, joinErr: null }); { const jn = (this.state.joinName || '').trim() || 'L\u00E9a'; finish(jn, 'f'); this.showArrival({ name: jn.split(' ')[0], from: this.inviterOf(s).from, g: 'f' }); } },
      joinPw: pw, onJoinPw: e => { const v = e.target.value; this.setState(st => ({ joinPw: v, joinErr: st.joinErr && { ...st.joinErr, pw: false } })); },
      jPwShow: !!this.state.joinPwShow, jPwHide: !this.state.joinPwShow, jPwType: this.state.joinPwShow ? 'text' : 'password', jPwLabel: this.state.joinPwShow ? W.hidePw : W.showPw,
      jPwToggle: () => this.setState(st => ({ joinPwShow: !st.joinPwShow })),
      jPwHint: pw.length >= 8 ? '#5d5294' : jd && jd.pw ? '#9a3b2f' : '#5c5750',
      jErrFirst: !!(jd && jd.first), jErrFirstText: W.errFirst, jErrEmail: !!(jd && jd.email), jErrEmailText: this.state.joinTaken ? W.errEmailTaken : (this.state.joinEmail || '').trim() ? W.errEmailBad : W.errEmail,
      jFirstLine: jd && jd.first ? '#9a3b2f' : 'rgba(28,30,42,.3)', jEmailLine: jd && jd.email ? '#9a3b2f' : 'rgba(28,30,42,.3)', joinExcerptLbl: L.joinExcerptLbl(who.from), joinExcerpt: ex,
      joinInk: css(s.colors[who.key]), joinBlank: L.joinBlank(who.from),
      joinTakenBody: L.joinTakenBody(this.inviterOf(s).from),
      joinBack: () => { if (this.state.joinStep) { this.setState({ joinStep: null, joinErr: null }); window.scrollTo(0, 0); return; } if (s._invite) { this.leaveInvite(s); return; } this.setState({ view: s.inbound || this.flip() ? { name: 'dash' } : { name: 'story', id: s.id } }); },
      joinDecline: () => { if (s._invite) { this.leaveInvite(s); return; } if (known) { this.declineInvite(s); return; } this.patch(s.id, () => ({ partner: { name: '', g: 'm', declined: true } })); this.setState({ view: { name: 'story', id: s.id }, joinStep: null }); window.scrollTo(0, 0); },
      joinStartOwn: () => this.gateNew() || this.vfOpenGuest(),
      joinAccept: () => { if (s._invite && this.uid) { this.finishJoin(s.id, ME.name); return; } if (known) { this.acceptInvite(s); return; } this.setState({ joinStep: 'signup' }); window.scrollTo(0, 0); },
      joinFinish: () => { const er = { first: !(this.state.joinName || '').trim(), email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((this.state.joinEmail || '').trim()), pw: pw.length < 8 }; if (er.first || er.email || er.pw) { this.setState({ joinErr: er, joinTaken: false }); return; } const jn = this.state.joinName.trim(); this.signupThen(jn, this.state.joinEmail.trim(), pw, () => this.finishJoin(s.id, jn, true), () => this.setState({ joinErr: { email: true }, joinTaken: true }), true); }
    };
  }
  joinIsVisitor() { const v = this.state.view; if (v.name !== 'join') return false; const s = this.state.stories.find(x => x.id === v.id); return !!s && !(s.partner.invited || s.inbound); }
  inviterOf(s) { const inb = !!s.inbound; return { from: inb ? s.partner.name : s._invite && s.owner ? s.owner.name : ME.name, to: inb ? ME.name : s.partner.name, key: inb ? 'partner' : 'me' }; }
  inviteCard(s) {
    const L = T(), who = this.inviterOf(s), c0 = s.chapters[0], ex = c0 ? String(c0.text).replace(/\s+/g, ' ').trim() : '';
    return { id: s.id, title: s.title || L.untitledWith(who.from), fromLine: L.inviteFrom(who.from), readLabel: c0 ? L.inviteRead : L.inviteSee, hasExcerpt: !!c0, excerpt: ex, ink: ink(s.colors[who.key]),
      meta: L.perTurn(periodLabel(s.period)),
      read: () => { this.setState(s.inbound && c0 ? { view: { name: 'story', id: s.id } } : { view: { name: 'join', id: s.id }, joinMode: 'open', joinStep: null }); window.scrollTo(0, 0); },
      accept: () => s.inbound ? this.setState({ dialog: 'accept', acceptId: s.id }) : this.acceptInvite(s), decline: () => s.inbound ? this.setState({ dialog: 'decline', declineId: s.id }) : this.declineInvite(s) };
  }
  acceptInvite(s) {
    if (s.inbound) { this.patch(s.id, () => ({ inbound: false, joinedNew: true, deadline: Date.now() + s.period * DAY, turn: s.chapters.length ? 'me' : 'partner' })); this.setState({ view: { name: 'story', id: s.id }, joinStep: null }); window.scrollTo(0, 0); return; }
    this._joinFinishImpl(s, s.partner.name, s.partner.g);
  }
  declineInvite(s) {
    if (s.inbound && api.backendOn && this.uid) api.declineInvite(s.id);
    if (s.inbound) this.setState(st => ({ stories: st.stories.filter(x => x.id !== s.id), view: { name: 'dash' } }));
    else { this.patch(s.id, () => ({ partner: { name: s.partner.name, g: s.partner.g, declined: true } })); this.setState({ view: this.flip() ? { name: 'dash' } : { name: 'story', id: s.id }, joinStep: null }); }
    window.scrollTo(0, 0);
  }
  _joinFinishImpl(s, nm, g) {
        const taken = s.colors.me, col = PALETTE.map(p => p.id).find(id => id !== taken && id === 'sky') || PALETTE.map(p => p.id).find(id => id !== taken);
        this.patch(s.id, () => ({ acceptedNew: true, partner: { name: nm, g }, colors: { ...s.colors, partner: col }, deadline: Date.now() + s.period * DAY, turn: s.chapters.length ? 'partner' : s.turn }));
        this.setState({ view: { name: 'story', id: s.id }, joinStep: null, joinName: '', joinEmail: '' }); window.scrollTo(0, 0);
  }
  draftId() { if (!this._draftId) this._draftId = 's' + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join(''); return this._draftId; }
  createStory() {
    const { form } = this.state, id = this.draftId(); this._draftId = null; if (this.state.freshUser || this.state.draftPending) this.setState({ freshUser: false, draftPending: false });
    if (!form.with && form.pair === 'past') {
      const pp = this.pastPartners(), p = pp.find(x => x.name === form.pastName) || pp[0];
      if (!p) return;
      const s = { id, title: [STR.fr, STR.en].some(X => form.title.trim() === X.vfWithTitle(p.realName || p.name)) ? '' : form.title.trim(), partner: { name: p.realName || p.name, last: p.last, uid: p.uid, g: p.g, invited: true }, pair: 'invite', colors: { me: 'amber-1', partner: otherColor(p.color, 'amber-1') }, period: form.period, status: 'active', turn: 'me', deadline: Date.now() + form.period * DAY, endProposal: null, chapters: [] };
      this.setState(st => ({ stories: [s, ...st.stories], dialog: null, payFor: null, view: { name: 'story', id }, form: { title: '', later: false, period: 7, pair: 'invite', with: null } }));
      window.scrollTo(0, 0); return;
    }
    const invTo = '';
    if (!form.with && form.pair === 'random') form.period = RANDOM_PERIOD;
    const autoT = [STR.fr, STR.en].some(X => form.title.trim() === X.vfWithTitle((this.state.fdUsed && (this.state.fdPartner || '').trim()) || ''));
    const s = { id, title: autoT ? '' : form.title.trim(), partner: form.with ? { ...form.with.partner } : { name: (this.state.fdUsed && (this.state.fdPartner || '').trim()) || invTo || (form.pair === 'random' ? T().yourMatch : T().coauthorLower), pending: true }, pair: form.with ? form.with.pair : form.pair, colors: { me: 'amber-1', partner: 'sky' }, period: form.period, status: 'active', turn: 'me', deadline: Date.now() + form.period * DAY, endProposal: null, chapters: [] };
    if (this.state.fdUsed) { const op = (this.state.fdOpening || '').replace(/^[\n\r ]+|\s+$/g, ''); const html = op.replace(/\s/g, '') ? (op[0] === '\t' ? '' : '\t') + op.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : ''; this.setState(st => ({ fdUsed: false, fdPartner: '', fdOpening: '', drafts: html ? { ...st.drafts, [id]: html } : st.drafts })); }
    this.setState(st => ({ stories: [s, ...st.stories], dialog: null, payFor: null, view: { name: 'story', id }, form: { title: '', later: false, period: 7, pair: 'invite', with: null } }));
    window.scrollTo(0, 0);
  }

  rescue(id) {
    const s = this.state.stories.find(x => x.id === id), v = this.view(s);
    if (s.status === 'ended') {
      const last = s.chapters[s.chapters.length - 1], turn = last ? (last.author === 'me' ? 'partner' : 'me') : 'me';
      this.patch(id, () => ({ status: 'active', turn, ...startTurn(s), endProposal: null, endedAt: null }));
      const { meKey } = this.keys();
      this.toast(T().reopened(turn === meKey, v.theirName, v.perNext));
    }
    this.setState({ dialog: null, payFor: null });
  }

  startSequelFor(s) {
    if (!s) return;
    if (this.gateNew({ kind: 'sequel', id: s.id })) return;
    this.setState({ dialog: 'sequel', sequelForm: { sid: s.id, title: '', later: false, period: s.period } });
  }

  createSequel(s, title, period) {
    if (!s) return;
    const L = T(), { meKey } = this.keys(), t = Date.now(), vol = (s.volume || 1) + 1, nid = s.id + '-v' + vol;
    const base = s.baseTitle || s.title, label = (title || '').trim() || cap(L.volume(vol));
    const sname = s.series || base;
    const chain = {}; { let cur = s; while (cur) { chain[cur.id] = true; cur = this.state.stories.find(x => x.id === cur.sequelOf); } }
    this.setState(st => ({
      stories: [...st.stories.map(x => chain[x.id] ? { ...x, series: sname } : x), { id: nid, title: label, series: sname, baseTitle: base, volume: vol, sequelOf: s.id, partner: { name: s.partner.name, g: s.partner.g, invited: true }, pair: 'invite', colors: s.colors, period, status: 'active', turn: meKey, leaves: 0, deadline: t + period * DAY, endProposal: null, chapters: [] }],
      view: { name: 'story', id: nid, from: (st.view.name === 'dash' || st.view.name === 'archive') ? st.view.name : 'series', fromKey: st.view.key }, activeCh: null, dialog: null, sequelForm: null,
    }));
    window.scrollTo(0, 0);
    this.toast(L.toastSequel(label));
  }

  // ───────── Notes: short private words between the two authors (Notes.jsx, Supabase "notes" table) ─────────
  // `state.notes` stays null as long as the table can't be read: the feature is then hidden.

  async pullNotes() {
    if (!api.backendOn || !this.uid) return;
    const uid = this.uid, rows = await api.loadNotes();
    if (!rows || this.uid !== uid) return;
    const seen = this._nSeen = this._nSeen || new Set(), out = this._nOut = this._nOut || new Map();
    // A note read here, or still being sent, may not be known by the server yet.
    const gone = this._nGone || new Set();
    const list = rows.filter(r => !gone.has(r.id)).map(r => !r.read_at && seen.has(r.id) ? { ...r, read_at: r.created_at } : r);
    rows.forEach(r => out.delete(r.id));
    list.push(...out.values());
    if (JSON.stringify(list) !== JSON.stringify(this.state.notes)) this.setState({ notes: list });
  }

  async sendNote(id, text, quiet) {
    const body = String(text || '').trim().slice(0, NOTE_MAX);
    if (!body) return;
    const note = { id: crypto.randomUUID(), story_id: id, author_id: this.uid || 'me', body, created_at: new Date().toISOString(), read_at: null };
    this._nOut = this._nOut || new Map();
    if (api.backendOn) this._nOut.set(note.id, note);
    this.setState(st => ({ notes: [...(st.notes || []), note], noteDrafts: { ...st.noteDrafts, [id]: '' } }));
    if (!api.backendOn) return;
    let ok = await api.sendNote(note).catch(() => false);
    if (!ok) { await new Promise(r => setTimeout(r, 2000)); ok = await api.sendNote(note).catch(() => false); }
    if (ok) { this.pullNotes(); return; }
    // Not sent: the text goes back where it was written.
    this._nOut.delete(note.id);
    this.setState(st => ({ notes: (st.notes || []).filter(n => n.id !== note.id), noteDrafts: { ...st.noteDrafts, [id]: (st.noteDrafts || {})[id] || body } }));
    setTimeout(() => this.notice(T().notes.failed), quiet ? 1500 : 0);
  }

  // Changes (text) or deletes (text null) one's own note. The server refuses once the co-author has read it.
  // Returns true when the note can be closed, false to keep it open and try again.
  async changeNote(nid, text, name) {
    const N = T().notes, body = text === null ? null : String(text).trim().slice(0, NOTE_MAX);
    let ok = !api.backendOn;
    if (api.backendOn) {
      try { ok = body === null ? await api.deleteNote(nid) : await api.editNote(nid, body); } catch (e) { ok = null; }
      if (ok === null) { this.notice(N.netErr); return false; }
      if (!ok) { this.notice(N.tooLate(name)); await this.pullNotes(); return true; }
    }
    if (body === null) (this._nGone = this._nGone || new Set()).add(nid);
    this.setState(st => ({ notes: body === null ? (st.notes || []).filter(n => n.id !== nid) : (st.notes || []).map(n => n.id === nid ? { ...n, body } : n) }));
    return true;
  }

  seeNote(nid) {
    this._nSeen = this._nSeen || new Set();
    if (this._nSeen.has(nid)) return;
    this._nSeen.add(nid);
    this.setState(st => ({ notes: (st.notes || []).map(n => n.id === nid ? { ...n, read_at: new Date().toISOString() } : n) }));
    if (api.backendOn) api.markNoteRead(nid).then(ok => { if (!ok) this._nSeen.delete(nid); }).catch(() => this._nSeen.delete(nid));
  }

  // The explanation bubble is shown once per person, the first time they read a passage by their co-author.
  tipKey() { return 'tms-notes-tip:' + (this.uid || 'me'); }
  tipSeen() { if (this._tipSeen) return true; try { return !!localStorage.getItem(this.tipKey()); } catch (e) { return false; } }
  closeNotesTip() { this._tipSeen = true; try { localStorage.setItem(this.tipKey(), '1'); } catch (e) {} this.forceUpdate(); }

  noteDate(ts) {
    const N = T().notes, d = new Date(ts), now = new Date(), day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    if (now - d < MIN) return N.now;
    const days = Math.round((day(now) - day(d)) / DAY);
    return days <= 0 ? N.today : days === 1 ? N.yesterday : days < 7 ? N.daysAgo(days) : fmtDate(d);
  }

  notesVals(s, story) {
    const off = { notesOn: false, noteInCommit: false, notesOpen: false };
    if (!s || s._public || s._invite || (api.backendOn && !this.state.notes)) return off;
    const N = T().notes, id = s.id, uid = this.uid || 'me', { themKey } = this.keys();
    // Both authors must be in the story, and still there, to send a note.
    const canWrite = !story.awaiting && !s.leftBy;
    const mine = (this.state.notes || []).filter(n => n.story_id === id);
    if (!mine.length && (!canWrite || s.status === 'ended')) return off;
    const list = mine.map(n => {
      const me = n.author_id === uid, c = me ? story.myColor : story.theirColor;
      return { id: n.id, text: n.body, unread: !me && !n.read_at, editable: me && !n.read_at && !(this._nOut && this._nOut.has(n.id)), sign: (me ? story.myName : story.theirName) + ', ' + this.noteDate(n.created_at), ink: 'color-mix(in srgb, ' + c + ' 85%, #000)', paper: 'color-mix(in srgb, ' + c + ' 15%, #fff)' };
    });
    const unread = list.filter(n => n.unread).length, name = story.theirName, draft = (this.state.noteDrafts || {})[id] || '';
    const isOpen = this.state.notesOpen === id;
    const met = canWrite && s.status !== 'ended' && s.chapters.some(c => c.author === themKey);
    return {
      notesOn: true, notesOpen: isOpen, noteInCommit: canWrite,
      notes: {
        L: N, name, list, unread, canWrite, draft, top: this.state.notesTop || 12,
        label: N.open(name) + (unread ? ', ' + N.unread(unread) : ''),
        tip: met && !isOpen && !this.state.dialog && !this.state.arrival && !this.state.sealed && !this.state.invPop && !this.tipSeen() && !mine.some(n => n.author_id === uid),
        tipText: N.tip(name), tipClose: () => this.closeNotesTip(),
        open: top => { if (!this.tipSeen()) this.closeNotesTip(); this.setState({ notesOpen: id, notesTop: Math.max(12, Math.round(top)) }); },
        close: () => this.setState({ notesOpen: null }),
        setDraft: t => this.setState(st => ({ noteDrafts: { ...st.noteDrafts, [id]: t } })),
        send: () => this.sendNote(id, draft),
        seen: nid => this.seeNote(nid),
        edit: (nid, t) => this.changeNote(nid, t, name),
        remove: nid => this.changeNote(nid, null, name),
        inCommit: !!this.state.noteCommit,
        toggleCommit: () => this.setState(st => ({ noteCommit: !st.noteCommit, noteDrafts: st.noteCommit ? { ...st.noteDrafts, [id]: '' } : st.noteDrafts })),
      },
    };
  }

  // ───────── Notebook shared by the two authors (Notebook.jsx, supabase/notebook.sql) ─────────
  // `state.books` (one entry per opened notebook, without the text) stays null as long as it can't be read: the
  // feature is then hidden. The pages' text is loaded and saved by notebookEditor.js.

  async pullBooks(id) {
    if (!api.backendOn || !this.uid) return;
    const uid = this.uid, at = Date.now(), rows = await api.loadBooks(id).catch(() => null);
    if (!rows || this.uid !== uid || at < (this._bAt || 0)) return;
    const others = id ? (this.state.books || []).filter(b => b.story_id !== id) : [];
    // Changes made here that the server may not have received yet win over its answer.
    const over = this._bOver || new Map(), list = [...others, ...rows.map(b => {
      const mine = [...over.values()].filter(o => o.story === b.story_id && at < o.until), pages = b.pages.map(p => { const o = mine.find(x => x.id === p.id); const sn = (this._bSeen || {})[p.id] || 0, q = sn > (p.seen || 0) ? { ...p, seen: sn } : p; return o ? { ...q, ...o.fields } : q; });
      mine.forEach(o => { if (o.row && !pages.some(p => p.id === o.id)) pages.push({ ...o.row, ...o.fields }); });
      return { ...b, pages };
    })].sort((a, b) => a.story_id < b.story_id ? -1 : 1);
    if (JSON.stringify(list) !== JSON.stringify(this.state.books)) this.setState({ books: list });
  }

  // Shows a page's change at once, then saves it.
  async bookChange(story, pid, fields, { local = {}, row = null, save } = {}) {
    this._bOver = this._bOver || new Map();
    const had = this._bOver.get(pid), o = had && had.n ? had : { id: pid, story, fields: {}, n: 0 };
    o.fields = { ...o.fields, ...fields, ...local }; o.row = row || o.row; o.until = Infinity; o.n++;
    this._bOver.set(pid, o);
    this.setState(st => ({ books: (st.books || []).map(b => b.story_id !== story ? b : { ...b, pages: row ? [...b.pages, { ...row, ...local }] : b.pages.map(p => p.id === pid ? { ...p, ...fields, ...local } : p) }) }));
    let ok = null;
    for (let i = 0; i < 4 && ok === null; i++) { if (i) await new Promise(r => setTimeout(r, 1500 * i)); ok = await save().catch(() => null); }
    o.n--;
    // Once saved, the server's next answer is the right one (its earlier ones may still be on their way).
    if (!o.n) { if (ok) o.until = Date.now() + 1; else this._bOver.delete(pid); }
    if (!ok) { this.notice(T().book.netErr); this.pullBooks(story); }
    return !!ok;
  }

  // The switch shows or hides the button at once, but the choice is only sent once the window is closed (see
  // componentDidUpdate): switching it on by mistake, then off, opens nothing for the other author.
  async bookApply(id, on) {
    const b = (this.state.books || []).find(x => x.story_id === id);
    if (on === !!(b && b.on)) return;
    const ok = await api.setBook(id, on).catch(() => null);
    if (!ok) { this.notice(T().book.netErr); return; }
    this._bAt = Date.now();
    if (b) this.setState(st => ({ books: st.books.map(x => x.story_id === id ? { ...x, on } : x) }));
    await this.pullBooks(id);
  }

  bookTipKey(id) { return 'tms-book-tip:' + this.uid + ':' + id; }

  bookVals(s, story, nv) {
    const off = { bookOn: false, bookOpen: false, bookSet: false }, books = this.state.books;
    if (!s || s._public || s._invite || s.inbound || !books) return off;
    const L = T().book, id = s.id, b = books.find(x => x.story_id === id), name = story.theirName, uid = this.uid;
    const them = s.partner && s.partner.uid;
    // It takes two to open a notebook; once opened, it stays with the story.
    if (!b && (story.awaiting || s.leftBy || s.status === 'ended')) return off;
    const pages = b ? b.pages.map(p => ({ ...p, news: !p.deleted_at && Object.entries(p.added || {}).some(([k, v]) => k !== uid && v > (p.seen || 0)) })).sort((x, y) => x.pos - y.pos) : [];
    const w = this.state.bookWant, on = w && w.id === id ? w.on : !!(b && b.on), isOpen = on && this.state.bookOpen === id;
    let known = true;
    if (on && !pages.some(p => p.seen !== null && p.seen !== undefined)) { try { known = !!localStorage.getItem(this.bookTipKey(id)); } catch (e) { known = !!(this._bTip || {})[id]; } }
    const seen = () => { this._bTip = { ...this._bTip, [id]: 1 }; try { localStorage.setItem(this.bookTipKey(id), '1'); } catch (e) {} };
    const tip = !known && !(this._bTip || {})[id] && !isOpen && !this.state.dialog && !this.state.arrival && !this.state.sealed && !this.state.invPop && !this.state.notesOpen;
    return {
      bookOn: on, bookOpen: isOpen, bookSet: true,
      book: {
        L, id, name, myName: story.myName, me: uid, them, pages, first: !b, tip, alone: !nv.notesOn,
        myColor: story.myColor, theirColor: story.theirColor,
        news: pages.some(p => p.news), label: L.title + (pages.some(p => p.news) ? ', ' + L.fresh.toLowerCase() : ''),
        tipText: !b || b.opened_by === uid ? L.tipMine(name) : L.tipTheirs(name), tipClose: () => { seen(); this.forceUpdate(); },
        want: on,
        setWant: x => this.setState({ bookWant: { id, on: x } }),
        open: () => { seen(); this.setState({ bookOpen: id }); }, close: () => this.setState({ bookOpen: null }),
        notice: m => this.notice(m), noticeEnd: m => { if (this.state.toast === m) this.setState({ toast: null }); }, refresh: () => this.pullBooks(id),
        addPage: row => this.bookChange(id, row.id, {}, { row: { ...row, rev: 1, added: {}, deleted_at: null, blank: true, seen: 1 }, save: () => api.addPage(row) }),
        changePage: (pid, fields, local) => this.bookChange(id, pid, fields, { local, save: () => api.changePage(pid, fields) }),
        // The page is on screen, or was just left: no dot on its tab.
        seePage: (pid, rev) => { const p0 = pages.find(p => p.id === pid), sn = Math.max((this._bSeen || {})[pid] || 0, rev || (p0 && p0.rev) || 0); this._bSeen = { ...this._bSeen, [pid]: sn }; this.setState(st => ({ books: (st.books || []).map(x => x.story_id !== id ? x : { ...x, pages: x.pages.map(p => p.id === pid ? { ...p, seen: Math.max(p.seen || 0, sn) } : p) }) })); },
      },
    };
  }

  // ───────── Supabase: start-up, sessions, saving (see backend.js) ─────────

  async boot() {
    this.fromServer = new WeakSet();
    if (!api.backendOn) { this.setState({ booting: false }); return; }
    const path = window.location.pathname, q = new URLSearchParams(window.location.search);
    const route = path.match(/^\/(j|r)\/([A-Za-z0-9_-]{6,64})\/?$/);
    let user = null;
    try { user = await api.currentUser(); } catch (e) {}
    if (user) { try { await this.startSession(user); } catch (e) { this.notice(T().netErr); } }
    if (route || q.has('reset') || q.has('account')) window.history.replaceState(null, '', '/');
    if (route && route[1] === 'j') await this.openInvite(route[2], q.has('m'));
    else if (route) await this.openPublic(route[2]);
    else if (q.has('account') && user) this.openNotifications();
    else if (q.has('account')) this.setState({ pendingAcct: true, view: { name: 'wlogin' }, loginBack: { name: 'welcome' }, forgotSent: false, loginErr: false });
    else if (q.has('reset') && user) { this.setState({ view: { name: 'account' }, recovery: true, acctPw: { cur: '********', nw: '' } }); this.notice(T().resetDone); }
    // After an automatic reload (newer version): back to the screen the person was on.
    try {
      const r = JSON.parse(sessionStorage.getItem('tms-resume') || 'null'); sessionStorage.removeItem('tms-resume');
      if (r && user && !route && !q.toString() && (r.name !== 'story' || this.state.stories.some(s => s.id === r.id))) this.setState({ view: r.name === 'story' ? { name: 'story', id: r.id } : { name: r.name } });
    } catch (e) {}
    this.setState({ booting: false });
  }

  // "Manage notifications" link in the e-mails: My account, scrolled to the Notifications section.
  openNotifications() {
    this.setState({ accountOpen: false, view: { name: 'account' }, acctDraft: null, acctPw: null, acctEditing: false }, () => {
      requestAnimationFrame(() => { const el = document.getElementById('notifications'); if (el) el.scrollIntoView({ block: 'start' }); });
    });
  }

  // "Reminders before the deadline" switch: saved at once, put back if the save fails.
  async setReminders(on) {
    const A = T().acct;
    this.setState({ remindersOn: on });
    if (!api.backendOn || !this.uid) { this.notice(on ? A.ntOn : A.ntOff); return; }
    let ok = false;
    try { ok = await api.saveReminders(this.uid, on); } catch (e) {}
    if (ok) this.notice(on ? A.ntOn : A.ntOff);
    else { this.setState({ remindersOn: !on }); this.notice(T().netErr); }
  }

  async startSession(user, { keepLocal = false, stay = false } = {}) {
    this.uid = user.id;
    try { localStorage.setItem('tms-had-account', '1'); } catch (e) {}
    api.touchSeen(user.id).catch(() => {});
    const acct = await api.loadProfile(user);
    if (acct.first) ME.name = acct.first;
    this.sync = new api.StorySync(user.id, ME);
    this.sync.onRemote = views => this.applyRemote(views);
    this.sync.onRefused = id => this.commitRefused(id);
    const views = await this.sync.loadAll();
    views.forEach(v => this.fromServer.add(v));
    await new Promise(res => this.setState(st => {
      // Copies opened before signing in (reading page, invitation page) are dropped when the account has the real story.
      const local = st.stories.filter(s => !this.sync.known(s.id) && (s._public || s._invite || keepLocal));
      return { hasAccount: true, acct, remindersOn: acct.reminders !== false, acctVia: null, stories: [...local, ...views], ...(stay ? {} : { view: { name: 'dash' } }) };
    }, res));
    if (keepLocal) this.state.stories.forEach(s => { if (!this.sync.known(s.id) && !s._public && !s._invite) this.sync.schedule(s); });
    await this.pullDrafts();
    this.flushDrafts();
    this.penCheck();
    this.pullNotes();
    this.pullBooks();
    clearInterval(this.pullT);
    clearInterval(this.writeT); this.writeT = setInterval(() => this.writingCheck(), 5000);
    this.pullT = setInterval(() => { if (this.sync) { this.sync.pull().then(() => this.penCheck()); this.pullDrafts(); this.pullNotes(); if (!this.state.bookOpen) this.pullBooks(); } }, 15000);
    // One browser holds one account: when another tab signs in with a different account (or signs out), this page could no
    // longer save anything. It reloads to show the account really in use. "storage" events only come from other tabs.
    if (!this._onAcct) {
      this._onAcct = e => {
        if (!this.uid || !/^sb-.+-auth-token$/.test(e.key || '')) return;
        let id = null; try { id = (JSON.parse(e.newValue || 'null') || {}).user.id; } catch (x) {}
        if (id !== this.uid) window.location.reload();
      };
      window.addEventListener('storage', this._onAcct);
    }
    if (!this._onFocus) { this._onFocus = () => { if (this.sync) { this.sync.pull().then(() => this.penCheck()); this.pullDrafts(); this.pullNotes(); this.pullBooks(); } }; window.addEventListener('focus', this._onFocus); }
    if (!this._onHide) { this._onHide = () => { if (document.visibilityState === 'hidden') this.flushDrafts(); else if (this.sync) { this.sync.pull().then(() => this.penCheck()); this.pullDrafts(); this.pullNotes(); this.pullBooks(); } }; document.addEventListener('visibilitychange', this._onHide); }
  }

  // Changes saved by the co-author (or on another device) arrive here.
  applyRemote(views) {
    views.forEach(v => this.fromServer.add(v));
    this.setState(st => {
      const byId = new Map(views.map(v => [v.id, v]));
      const kept = st.stories.map(s => byId.has(s.id) ? byId.get(s.id) : s);
      const added = views.filter(v => !st.stories.some(s => s.id === v.id));
      return { stories: [...added, ...kept] };
    });
  }

  // Every story that changed on this device is saved (a moment later, grouped).
  syncChanges(ps) {
    if (!this.sync || !ps || ps.stories === this.state.stories) return;
    const prev = new Map(ps.stories.map(s => [s.id, s]));
    this.state.stories.forEach(s => {
      if (s._public || s._invite || prev.get(s.id) === s || this.fromServer.has(s)) return;
      this.sync.schedule(s);
    });
  }

  // Creates the account, then runs `done` (or `taken` if the e-mail already has an account).
  async signupThen(first, email, pw, done, taken, stay) {
    if (!api.backendOn) { ME.name = first; this.setState({ acct: { first, last: '', email } }); done(); return; }
    if (this._busy) return; this._busy = true;
    try {
      const r = await api.signUp(first, email, pw, LANG);
      if (r.error === 'taken') { taken(); return; }
      if (r.error) { this.notice(T().netErr); return; }
      if (!r.session) { this.notice(T().checkEmail(email)); return; }
      api.welcome();
      ME.name = first;
      await this.startSession(r.user, { keepLocal: true, stay: true });
      this.setState({ acct: { first, last: '', email } });
      done();
    } catch (e) { this.notice(T().netErr); }
    finally { this._busy = false; }
  }

  async signInNow() {
    const em = (this.state.loginEmail || '').trim(), pw = this.state.loginPw || '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { this.setState({ loginErr: em ? 'emailBad' : 'email' }); return; }
    if (!pw) { this.setState({ loginErr: 'pw' }); return; }
    if (pw.length < 8) { this.setState({ loginErr: 'bad' }); return; }
    if (!api.backendOn) { this.setState({ loginPw: '', loginErr: false, hasAccount: true, pendingNew: false, view: { name: 'dash' } }); return; }
    if (this._busy) return; this._busy = true;
    try {
      const r = await api.signIn(em, pw);
      if (r.error) { this.setState({ loginErr: r.error.status === 429 ? 'many' : 'bad' }); return; }
      const join = this.state.pendingJoin, acctLink = this.state.pendingAcct && !join;
      await this.startSession(r.user, { stay: !!join });
      // A story started as a guest before signing in is not kept: leave guest mode, or the story's
      // back button would still say "Home" and lead to the welcome page.
      this.setState({ loginPw: '', loginErr: false, pendingNew: false, pendingAcct: false, vfGuest: false, vfGuestId: null, vfGuestName: null, vfArrGuest: false });
      window.scrollTo(0, 0);
      if (acctLink) this.openNotifications();
      if (join) await this.finishJoin(join, ME.name);
    } catch (e) { this.notice(T().netErr); }
    finally { this._busy = false; }
  }

  // "Delete my account": the server erases the account (see deleteAccount in lib/server.ts), then this device forgets it.
  async deleteAccountNow() {
    if (!this.state.delAcctOk || this.state.delAcctBusy) return;
    this.setState({ delAcctBusy: true });
    if (api.backendOn) {
      const ok = await api.deleteAccount().catch(() => false);
      if (!ok) { this.setState({ delAcctBusy: false }); this.notice(T().netErr); return; }
    }
    clearInterval(this.pullT); clearInterval(this.writeT);
    this._dDirty = new Set(); this._pD = {}; this._dAt = {}; this.saveDraftAt();
    try { localStorage.setItem('tms-drafts', '{}'); } catch (e) {}
    this.sync = null; this.uid = null; this._nOut = this._nSeen = null; this._tipSeen = false; this._bOver = this._bSeen = this._bTip = null; forgetNotebooks();
    try { await api.signOut(); } catch (e) {}
    this.setState({ dialog: null, delAcctOk: false, delAcctBusy: false, drafts: {}, notes: null, noteDrafts: {}, notesOpen: null, books: null, bookOpen: null, bookWant: null, accountOpen: false, hasAccount: false, acctVia: null, acct: null, stories: [], view: { name: 'welcome' } });
    window.scrollTo(0, 0);
    this.notice(T().acct.delDone);
  }

  // "Delete this story": erased on the server first (otherwise it would come back at the next sign-in), then here.
  async deleteStoryNow(did) {
    if (!did || this._delBusy) return;
    if (api.backendOn && this.sync && this.sync.known(did)) {
      this._delBusy = true;
      const ok = await api.deleteStory(did).catch(() => false);
      this._delBusy = false;
      if (!ok) { this.setState({ dialog: null, delId: null }); this.notice(T().netErr); return; }
    }
    if (this.sync) this.sync.forget(did);
    (this._deleted = this._deleted || new Set()).add(did);
    this.setState(st => { const drafts = { ...(st.drafts || {}) }; delete drafts[did]; return { stories: st.stories.filter(x => x.id !== did), drafts, dialog: null, delId: null, view: st.view && st.view.id === did ? { name: 'dash' } : st.view }; });
    window.scrollTo(0, 0);
  }

  async signOutNow() {
    await bookSettled();
    clearInterval(this.pullT); clearInterval(this.writeT);
    try { await this.flushDrafts(); } catch (e) {}
    if (api.backendOn && !(this._dDirty && this._dDirty.size)) {
      // Drafts are safe in the account: don't leave them on this device for the next person.
      this._pD = {}; this._dAt = {}; this.saveDraftAt();
      try { localStorage.setItem('tms-drafts', '{}'); } catch (e) {}
      this.setState({ drafts: {} });
    }
    this.sync = null; this.uid = null; this._nOut = this._nSeen = null; this._tipSeen = false; this._bOver = this._bSeen = this._bTip = null; forgetNotebooks();
    try { await api.signOut(); } catch (e) {}
    this.setState({ notes: null, noteDrafts: {}, notesOpen: null, books: null, bookOpen: null, bookWant: null, accountOpen: false, hasAccount: false, acctVia: null, acct: null, stories: [], view: { name: 'welcome' }, vfGuest: false, vfGuestId: null, vfGuestName: null, vfArrGuest: false });
    window.scrollTo(0, 0);
  }

  async changePassword(p, a, A) {
    if (!p.cur) { this.setState(st => ({ acctPw: { ...st.acctPw, err: 'cur' } })); return; }
    if ((p.nw || '').length < 8) { this.setState(st => ({ acctPw: { ...st.acctPw, err: 'nw' } })); return; }
    if (api.backendOn) {
      if (!this.state.recovery && !(await api.checkPassword(a.email, p.cur))) { this.setState(st => ({ acctPw: { ...st.acctPw, err: 'cur' } })); return; }
      const { error } = await api.setPassword(p.nw);
      if (error) { this.setState(st => ({ acctPw: { ...st.acctPw, err: 'nw' } })); return; }
    }
    this.setState({ acctPw: null, recovery: false });
    this.notice(A.toastPw);
  }

  // Invitation link: /j/<story id>
  // /j/<story id>: an invitation link, or (with ?m=1) a link from an e-mail sent to one of the story's authors.
  async openInvite(id, member = false) {
    const inv = await api.getInvite(id);
    if (!inv || !inv.data) { this.notice(T().inviteMissing); return; }
    // Not signed in: the server can't tell who this is, so a story that already has a co-author looks "taken".
    // It may well be theirs: sign in first, then open the story (or the "taken" page if it really isn't theirs).
    if (!this.uid && (member || inv.taken)) { this.setState({ pendingJoin: id, view: { name: 'wlogin' }, loginBack: { name: 'welcome' } }); return; }
    if (inv.mine || inv.joined) { if (this.uid) { this.setState({ view: { name: 'story', id } }); return; } this.setState({ pendingJoin: id, view: { name: 'wlogin' }, loginBack: { name: 'welcome' } }); return; }
    const s = { ...inv.data, id, _invite: true }; if (api.isAutoTitle(s.title, inv.data)) s.title = '';
    this.setState(st => ({ stories: [...st.stories.filter(x => x.id !== id), s], view: { name: 'join', id }, joinMode: inv.taken ? 'taken' : 'open', joinStep: null }));
  }

  // `fresh`: the account was just created to accept this invitation (the only case with the welcome bubble).
  async finishJoin(id, name, fresh = false) {
    // Already one of its authors (signed in from an e-mail link): just open the story.
    const own = this.state.stories.find(x => x.id === id && !x._invite);
    if (own) { this.setState({ view: { name: 'story', id }, joinStep: null, pendingJoin: null }); window.scrollTo(0, 0); return; }
    const r = await api.acceptInvite(id, name);
    if (!r || !r.ok) { if (r && r.reason === 'taken') this.setState({ view: { name: 'join', id }, joinMode: 'taken', joinStep: null }); else this.notice(T().inviteMissing); return; }
    api.notify(id);
    const inv = this.state.stories.find(x => x.id === id), from = inv && inv.owner ? inv.owner.name : '';
    const views = await this.sync.loadAll();
    views.forEach(v => this.fromServer.add(v));
    this.setState({ stories: views, view: { name: 'story', id }, joinStep: null, pendingJoin: null, hasAccount: true });
    window.scrollTo(0, 0);
    if (fresh) this.showArrival({ name: (name || '').split(' ')[0], from, g: 'f' });
  }

  leaveInvite(s) {
    this.setState(st => ({ stories: st.stories.filter(x => x.id !== s.id), view: this.uid ? { name: 'dash' } : { name: 'welcome' }, joinStep: null }));
    window.scrollTo(0, 0);
  }

  // Public reading page: /r/<story id>
  async openPublic(id) {
    const data = await api.getPublicStory(id);
    if (!data) { this.notice(T().storyMissing); return; }
    const own = this.state.stories.find(x => x.id === id);
    if (own) { this.setState({ view: { name: 'read', id } }); return; }
    const s = { ...data, id, _public: true }; if (api.isAutoTitle(s.title, data)) s.title = '';
    this.setState(st => ({ stories: [...st.stories, s], view: { name: 'read', id, back: this.uid ? { name: 'dash' } : { name: 'welcome' } } }));
  }

  renderVals() {
    const { view, dialog, form, drafts, saving, toast, payFor } = this.state;
    const s = this.current(), story = s ? this.view(s) : EMPTY, id = s ? s.id : null;
    const firstCh = !!(id && story && !(s && s.chapters && s.chapters.length) && !(s && s.nameChapters === false));
    const chDraftNull = !(id && this.state.chapterDrafts[id] != null);
    const chNoNames = !!(s && s.nameChapters === false);
    const chEditing = !!(id && (this.state.chTitleEdit || {})[id]) || !!(id && this.state.chapterDrafts[id]);
    const chPencilMode = !!id && (firstCh || !chDraftNull) && !chNoNames && !chEditing;
    const chFolded = !!this.state.chFold && !this.state.chHover && !!(s && s.chapters && s.chapters.length);
    const flip = this.flip(), freeAvail = this.freeAvailable();
    // Reading-page and invitation-page copies are someone else's view of a story: never on one's own shelves.
    const own = this.state.stories.filter(c => !c._public && !c._invite);
    const isInv = c => this.flip() ? !!(c.partner && c.partner.invited) : !!c.inbound;
    const invites = own.filter(isInv).map(c => this.inviteCard(c));
    const isDecl = c => !this.flip() && !!(c.partner && c.partner.declined) && c.status !== 'ended';
    const declines = own.filter(isDecl).map(c => ({ title: c.title || this.view(c).title, line: c.partner.cancelled ? T().cancelledLine : T().declinedLine(c.partner.name || cap(T().yourFriend)), kicker: c.partner.cancelled ? T().cancelledKicker : T().declinedKicker, kept: c.chapters.length ? T().declinedKept : T().perTurn(periodLabel(c.period)), open: () => { this.setState({ view: { name: 'story', id: c.id, from: 'dash' } }); window.scrollTo(0, 0); }, key: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.setState({ view: { name: 'story', id: c.id, from: 'dash' } }); window.scrollTo(0, 0); } } }));
    const cards = own.filter(c => !isInv(c) && !isDecl(c) && !(this.flip() && c.partner && (c.partner.declined || (c.rematchFrom && c.partner.pending)))).map(c => this.card(c));
    const byLeft = (a, b) => a.left - b.left;
    const mine = cards.filter(c => c.group === 'mine').sort((a, b) => a.forgotten - b.forgotten || byLeft(a, b)), theirs = cards.filter(c => c.group === 'theirs').sort(byLeft);
    const ended = cards.filter(c => c.group === 'ended').sort((a, b) => b.endedAt - a.endedAt), rest = ended;
    const LS = T();
    const libItems = [], seenSeries = {};
    ended.forEach(c => {
      const k = c.series;
      if (!k) { libItems.push(Object.assign({}, c, { isSeries: false, notSeries: true, share: e => { e.stopPropagation(); this.setState({ dialog: 'libShare', libShareId: c.id, shareCopied: false }); }, shareKey: e => e.stopPropagation() })); return; }
      if (seenSeries[k]) return;
      const vols = ended.filter(x => x.series === k);
      if (vols.length < 2) { libItems.push(Object.assign({}, c, { isSeries: false, notSeries: true, share: e => { e.stopPropagation(); this.setState({ dialog: 'libShare', libShareId: c.id, shareCopied: false }); }, shareKey: e => e.stopPropagation() })); return; }
      seenSeries[k] = true;
      const hid = 'series:' + k, last = vols.reduce((a, b) => (a.endedAt > b.endedAt ? a : b));
      const openSeries = () => { this.setState({ view: { name: 'series', key: k } }); window.scrollTo(0, 0); };
      libItems.push({ isSeries: true, notSeries: false, title: k, seriesTag: LS.seriesTag, sub: LS.seriesSub(vols.length, c.withLine), clock: LS.seriesLast(fmtDateY(last.endedAt)), cta: LS.seriesCta,
        open: openSeries, key: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSeries(); } },
        ctaOpacity: this.state.hoverCard === hid ? 1 : 0,
        hover: () => { if (this.state.hoverCard !== hid) this.setState({ hoverCard: hid }); },
        unhover: () => { if (this.state.hoverCard === hid) this.setState({ hoverCard: null }); } });
    });
    const sKey = view.name === 'series' ? view.key : null;
    const seriesVols = sKey ? cards.filter(c => c.series === sKey).sort((a, b) => a.volume - b.volume) : [];
    const seriesStories = sKey ? this.state.stories.filter(x => x.series === sKey).sort((a, b) => (a.volume || 1) - (b.volume || 1)) : [];
    const seriesLast = seriesStories.length ? seriesStories[seriesStories.length - 1] : null;
    const seriesOpen = !!(seriesLast && seriesLast.status === 'ended' && !seriesLast.titleProposal);
    [...mine, ...theirs, ...rest].forEach((c, i) => { c.numeral = roman(i + 1); });
    const waiting = theirs.filter(c => !c.sub.startsWith('with whoever') && !c.sub.startsWith('with a stranger'));
    const draft = (id && drafts[id]) || '', draftText = htmlToText(draft), w = words(draftText), sv = id && saving[id];
    const close = () => this.setState({ dialog: null, payFor: null, shareCopied: false });
    const nv = this.notesVals(s, story), bv = this.bookVals(s, story, nv);
    if (bv.bookOn && bv.book.tip && nv.notesOn) nv.notes.tip = false; // one bubble at a time
    const { themKey, meKey } = this.keys();
    const L = T();
    const nextCh = (story.blocks || []).filter(b => b.isHeading).length + 1;
    const bxB = on => on ? 'var(--color-accent)' : 'var(--color-neutral-500)', bxG = on => on ? 'var(--color-accent)' : 'transparent';
    const vChapterLater = !!(id && (this.state.chapterLater || {})[id]), vChapterTicked = !!(id && this.state.chapterDrafts[id] != null);
    const vTitleLater = !!form.later, vChapterEditBlank = !!(this.state.chapterEdit || {}).blank;
    const vTitleEditDefault = !((this.state.titleEdit || {}).text || '').length, vNameChapters = s ? s.nameChapters !== false : true;
    const vProposalOn = !!(id && this.state.proposals[id]);
    return {
      hasAccount: !!this.state.hasAccount || !api.backendOn, // signed out: "Se connecter" instead of the account menu
      socialOn: false, // Google / Apple sign-in: not set up in Supabase yet
      L, langLabel: L.langLabel,
      chapterLaterB: bxB(vChapterLater), chapterLaterG: bxG(vChapterLater),
      chapterTickedB: bxB(vChapterTicked), chapterTickedG: bxG(vChapterTicked),
      titleLaterB: bxB(vTitleLater), titleLaterG: bxG(vTitleLater),
      chapterEditBlankB: bxB(vChapterEditBlank), chapterEditBlankG: bxG(vChapterEditBlank),
      titleEditDefaultB: bxB(vTitleEditDefault), titleEditDefaultG: bxG(vTitleEditDefault),
      nameChaptersB: bxB(vNameChapters), nameChaptersG: bxG(vNameChapters),
      proposalOnB: bxB(vProposalOn), proposalOnG: bxG(vProposalOn),
      toggleLang: () => { LANG = LANG === 'en' ? 'fr' : 'en'; try { localStorage.setItem('tms-lang', LANG); } catch (e) {} if (api.backendOn && this.uid) api.saveLang(this.uid, LANG); this.forceUpdate(); },
      libItems, seriesVols, isSeriesView: view.name === 'series', seriesTitle: sKey || '', seriesCanContinue: seriesOpen, seriesNextCta: seriesLast ? LS.sequelCta(LS.volume((seriesLast.volume || 1) + 1)) : '', seriesNextLabel: seriesLast ? LS.volume((seriesLast.volume || 1) + 1) : '', startSeriesNext: () => this.startSequelFor(seriesLast), seriesWriting: LS.seriesWriting,
      ...this.welcomeVals(L), ...this.joinVals(L), ...this.readVals(L), invites, hasInvites: invites.length + declines.length > 0, declines, hasDeclines: declines.length > 0, declinesHead: declines.length > 1 ? L.declinesHeadN : L.declinesHead1, invitesHead: L.invitesHead(invites.length + declines.length),
      isDash: view.name === 'dash', emptyCtaLabel: (this.state.draftPending || this.state.vfStep) ? L.readCtaResume : L.emptyCta, dashEmpty: !!this.props.emptyLibrary || this.state.stories.length === 0, dashFull: !(this.props.emptyLibrary || this.state.stories.length === 0), isArchive: view.name === 'archive', ...this.accountVals(L), ...this.subVals(L), isStory: !!s, isPartnerView: flip,
      backLabel: (this.state.vfGuest && !this.state.hasAccount) ? L.vfBackWelcome : (s && s.series) ? '\u2190 ' + s.series : (s && view.from === 'dash') ? L.backHome : (s && view.from === 'archive') ? L.backLibrary : (s && s.status === 'ended') ? L.backLibrary : L.backHome,
      navName: s ? story.myName : (flip ? L.partner : ME.name),
      navColor: s ? story.myColor : (flip ? NEUTRAL : css('amber-1')),
      myPenColor: '#2b241c',
      navInitial: (s ? story.myName : (flip ? L.partner : ME.name)).trim().charAt(0).toUpperCase(),
      accountOpen: !!this.state.accountOpen,
      accountRef: el => { this.accountEl = el; },
      toggleAccount: () => this.setState(st => ({ accountOpen: !st.accountOpen })),
      acctEmail: (this.state.acct || ACCT0).email,
      signOut: () => this.signOutNow(),
      goHome: () => { this.setState({ view: { name: 'dash' }, accountOpen: false }); window.scrollTo(0, 0); },
      showBack: !!s && !!((s.series) || view.from === 'archive' || (view.from !== 'dash' && s.status === 'ended')),
      goBack: () => { if (this.state.vfGuest && !this.state.hasAccount) { this.setState({ view: { name: 'welcome' } }); window.scrollTo(0, 0); return; } this.setState({ view: (s && s.series) ? { name: 'series', key: s.series } : (s && (view.from === 'dash' || view.from === 'archive')) ? { name: view.from } : { name: (s && s.status === 'ended') ? 'archive' : 'dash' } }); window.scrollTo(0, 0); requestAnimationFrame(() => window.scrollTo(0, 0)); },
      fbackOp: this.state.fbackOn ? 1 : 0, fbackPe: this.state.fbackOn ? 'auto' : 'none',
      goArchive: () => { this.setState({ view: { name: 'archive' } }); window.scrollTo(0, 0); requestAnimationFrame(() => window.scrollTo(0, 0)); },
      priceLine: freeAvail ? L.priceFree : L.pricePaid,
      mine, theirs, rest, ended, noMine: mine.length === 0, hasMineSec: mine.length > 0, hasTheirsSec: theirs.length > 0,
      hasEnded: ended.length > 0, libraryLabel: L.libraryLabel(ended.length),
      theirsNote: theirs.length === 0 ? L.allPens : waiting.length ? '' : L.waitPending,
      hasRest: rest.length > 0,
      restLabel: L.restLabel(rest.length),
      story, draft,
      hasToc: (story.blocks || []).filter(b => b.isHeading).length + (story.isWrite && id && this.state.chapterDrafts[id] != null ? 1 : 0) > 1 && (this.state.wide !== false),
      toc: (story.blocks || []).filter(b => b.isHeading).concat(story.isWrite && id && this.state.chapterDrafts[id] != null ? [{ anchor: 'tms-ch-new', num: L.chapterMark, hasTitle: !!this.state.chapterDrafts[id], title: this.state.chapterDrafts[id] }] : []).map((b, i) => ({
        label: String(i + 1).padStart(2, '0'),
        tip: b.num + (b.hasTitle ? ' \u00B7 ' + b.title : ''),
        href: '#' + b.anchor,
        color: this.state.activeCh === b.anchor ? 'var(--color-accent)' : 'var(--color-neutral-600)',
        tick: this.state.activeCh === b.anchor ? '18px' : '8px',
        go: e => {
          e.preventDefault();
          const el = document.getElementById(b.anchor);
          const bar = document.querySelector('[data-tms-bar]');
          const pad = (bar ? bar.getBoundingClientRect().height : 0) + 20;
          if (el) window.scrollTo(0, Math.max(0, window.scrollY + el.getBoundingClientRect().top - pad));
        },
      })),
      editable: true,
      mountEditor: this.mountEditor,
      barOpacity: this.state.barOn ? 1 : 0, barShift: this.state.barOn ? 'none' : 'translateY(12px)', barVis: this.state.barOn ? 'visible' : 'hidden', barPE: this.state.barOn ? 'auto' : 'none',
      draftEmpty: !draftText.replace(/\s/g, ''), phShow: !draftText.replace(/[\t\n\r]/g, ''), phIndent: phPos(draftText.replace(/\n$/, ''), !!this.ed && document.activeElement === this.ed).indent, phTop: phPos(draftText.replace(/\n$/, '')).top,
      exploreHint: !!(story && story.isFirst && s && !s.inbound && s.chapters.length === 0 && this.state.stories.filter(x => !x.inbound).length <= 1),
      navLinkActive: view.name === 'dash', navLinkIdle: view.name !== 'dash',
      firstUnderKicker: false,
      chapterAddText: story && !(s && s.chapters && s.chapters.length) ? L.chapterFirstLbl : L.chapterAddLbl, chapterAddShort: story && !(s && s.chapters && s.chapters.length) ? L.chapterFirstLbl : L.chapterAddShort, privateText: story ? L.privateLine(story.theirName || L.coauthorLower) : '',
      sealOn: !!this.state.sealed, sealKicker: L.sealKicker, sealTitle: this.state.sealed ? L.sealTitle(this.state.sealed.name) : '', sealSub: this.state.sealed ? (this.state.sealed.wait ? L.sealSubWait : L.sealSub(this.state.sealed.name, this.state.sealed.per)) : '',
      sealClose: () => { clearTimeout(this.sealT); this.setState({ sealed: null }); },
      chapterInKicker: chDraftNull && !firstCh,
      chapterUnderHint: false,
      italTopRow: true, hintRows: draftText.replace(/\s/g, '') ? '0fr' : '1fr', hintOp: draftText.replace(/\s/g, '') ? 0 : 1, hintMt: draftText.replace(/\s/g, '') ? '-10px' : '-4px',
      italicOn: !!this.state.italicOn, italicBd: this.state.italicOn ? 'var(--color-accent)' : 'var(--color-neutral-700)',
      italicBg: this.state.italicOn ? 'color-mix(in oklab, var(--color-accent) 20%, transparent)' : 'transparent',
      italicFg: this.state.italicOn ? 'var(--color-accent-200)' : 'var(--color-text)',
      italicUnderline: this.state.italicOn ? 'var(--color-accent)' : 'transparent',
      italicFontStyle: this.state.italicOn ? 'italic' : 'normal',
      italicOff: !this.state.fmt && !this.state.italicOn,
      italLeft: this.state.italX != null ? this.state.italX + 'px' : 'calc(var(--gutter) + var(--measure) + 36px)',
      italicBgSolid: this.state.italicOn ? 'color-mix(in srgb, var(--color-text) 5%, var(--color-bg))' : 'var(--color-bg)',
      edLineOn: this.state.edLine != null, edLineTop: (this.state.edLine || 0) + 'px',
      italicBarBd: this.state.italicOn ? 'color-mix(in srgb, var(--color-text) 30%, transparent)' : 'color-mix(in srgb, var(--color-text) 22%, transparent)',
      italicOp: this.state.fmt || this.state.italicOn ? 1 : 0.4,
      italicBarFg: this.state.italicOn ? 'var(--color-text)' : 'color-mix(in srgb, var(--color-text) 75%, transparent)',
      italicCursor: this.state.fmt || this.state.italicOn ? 'pointer' : 'default',
      keepFocus: e => e.preventDefault(),
      toggleItalic: () => {
        const el = this.ed; if (!el) return;
        this.restoreSel();
        try { document.execCommand('italic'); } catch (e) {}
        this.syncDraft();
      },
      insertIndent: () => {
        const el = this.ed; if (!el) return;
        this.restoreSel();
        this.insertPlain('\t');
        this.syncDraft(); this.saveSel();
      },
      onEditInput: () => { if (!story.myTurn) this.edKeep = id; this.syncDraft(); this.saveSel(); this.edCaretRoom(); if (this.ed && !this.ed.textContent.replace(/\s/g, '')) { if (this.state.chFold) this.setState({ chFold: false }); } else this.chTyping(); },
      onEditSelect: () => { const on = this.italicState(); if (on !== !!this.state.italicOn) this.setState({ italicOn: on }); },
      draftStatus: L.draftStatus(w, sv),
      stIdle: !sv, stBusy: !!sv, stSaving: L.draftStatus(w, 'saving'), stSaved: L.draftStatus(w, 'saved'), stIdleText: L.draftStatus(w, null), stEmpty: !sv, stHas: !!sv, stSavingVis: sv === 'saving' ? 'visible' : 'hidden', stSavedVis: sv === 'saving' ? 'hidden' : 'visible',
      commitDisabled: !draftText.trim() || !story.canCommit,
      onEditKey: e => {
        const mod = e.ctrlKey || e.metaKey;
        if (mod && e.key === 'Enter' && !e.nativeEvent.isComposing) {
          e.preventDefault();
          this.syncDraft();
          if (draftText.trim() && story.canCommit) this.setState({ dialog: (this.state.vfGuest || (this.state.vfAcct && this.state.vfAcctId === id)) ? 'vfval' : 'commit' });
          return;
        }
        if (mod && (e.key === 'i' || e.key === 'I')) {
          e.preventDefault();
          try { document.execCommand('italic'); } catch (err) {}
          this.syncDraft();
          return;
        }
        if (e.key === 'Tab' && !e.shiftKey && !mod && !e.altKey) {
          e.preventDefault();
          this.insertPlain('\t');
          this.syncDraft();
          return;
        }
        if (e.key === '-' && !mod && !e.altKey) {
          const sel = window.getSelection();
          if (!sel || !sel.rangeCount || !sel.isCollapsed) return;
          const r = sel.getRangeAt(0);
          const before = r.startContainer.nodeType === 3 ? r.startContainer.nodeValue.slice(0, r.startOffset) : '';
          const prev = before.slice(-1);
          if (!prev || prev === ' ' || prev === '\u00A0' || prev === '\t' || prev === '\n') {
            e.preventDefault();
            this.insertPlain('\u2014');
            this.syncDraft();
          }
        }
      },
      proposalOn: !!(id && this.state.proposals[id]),
      proposalBtnBg: (id && this.state.proposals[id]) ? 'oklch(0.62 0.14 289 / 0.12)' : 'transparent',
      proposalBtnBorder: (id && this.state.proposals[id]) ? 'oklch(0.62 0.14 289 / 0.5)' : '',
      proposalBtnColor: (id && this.state.proposals[id]) ? 'oklch(0.42 0.14 290)' : '',
      proposalBtnStyle: (id && this.state.proposals[id]) ? 'italic' : 'normal',
            setProposal: e => {
        const on = e.target.checked;
        this.setState(st => ({ proposals: { ...st.proposals, [id]: on } }));
      },
      toggleProposal: () => {
        const on = !this.state.proposals[id];
        this.setState(st => ({ proposals: { ...st.proposals, [id]: on } }));
        this.toast(on ? L.toastProposalOn(story.theirName) : L.toastProposalOff);
      },
      nameChapters: s ? s.nameChapters !== false : true,
      toggleNameChapters: e => { const on = e.target.checked; this.patch(id, () => ({ nameChapters: on })); },
      chapterTick: !!(s && s.nameChapters === false),
      chapterTicked: !!(id && this.state.chapterDrafts[id] != null),
      toggleChapterTick: e => { const on = e.target.checked; this.setState(st => ({ chapterDrafts: { ...st.chapterDrafts, [id]: on ? '' : null }, chapterLater: { ...(st.chapterLater || {}), [id]: on } })); },
      chapterOpen: id ? this.state.chapterDrafts[id] != null && !(s && s.nameChapters === false) && !chPencilMode : false,
      chapterClosed: id ? this.state.chapterDrafts[id] == null && !(s && s.nameChapters === false) : true,
      chapterCta: story.hasChapterTitles ? L.newChapter : L.createChapters,
      chapterFieldLabel: story.hasChapterTitles ? L.chapterN(nextCh) : story.hasChapters ? L.chapterN(2) : L.firstChapter,
      chapterHintText: story.hasChapterTitles ? L.chapterHintOpens(nextCh) : story.hasChapters ? L.chapterHintStarted : L.chapterHint,
      chapterPlaceholder: L.nameThisChapter,
      commitOpens: !!(id && (this.state.chapterDrafts[id] != null || firstCh)),
      commitChapterNote: (() => { const n = story.hasChapterTitles ? nextCh : story.hasChapters ? 2 : 1; const later = !!(id && (this.state.chapterLater || {})[id]); const nm = (id && !later && (this.state.chapterDrafts[id] || '').trim()) || ''; return L.commitOpensPlain(n); })(),
      chapterName: (id && this.state.chapterDrafts[id]) || '',
      chapterShown: !chDraftNull || firstCh, chapterHidden: chDraftNull && !firstCh,
      chapterPencil: chPencilMode, chapterHasField: !chPencilMode, chapterCancelable: !firstCh, chapterPhOn: true, chapterPhText: L.nameThisChapterEdit, chPhPenDisp: 'none',
      chHeadCursor: chPencilMode ? 'pointer' : 'default',
      chapterHeadClick: e => { if (e && e.target && e.target.closest && e.target.closest('[data-tms-chx]')) return; if (chPencilMode) this.setState(st => ({ chTitleEdit: { ...(st.chTitleEdit || {}), [id]: true }, chapterDrafts: { ...st.chapterDrafts, [id]: st.chapterDrafts[id] || '' }, chapterLater: { ...(st.chapterLater || {}), [id]: false } })); },
      chHoverOn: () => this.setState({ chHover: true }), chHoverOff: () => this.setState({ chHover: false }),
      chClip: chFolded ? '50%' : '0%', chLblOp: chFolded ? 0 : 1, chHovOp: this.state.chHover ? 1 : (s && s.chapters && s.chapters.length) ? 0.75 : 0.7, chLblColor: this.state.chHover ? 'var(--color-neutral-300)' : 'var(--color-neutral-600)', chDotOp: chFolded ? 0.55 : 0, chDotSc: chFolded ? 1 : 0,
      chLblTr: chFolded ? 'clip-path .7s cubic-bezier(.45,0,.25,1), opacity .35s .45s' : 'clip-path .5s .28s cubic-bezier(.4,0,.2,1), opacity .25s .28s',
      chDotTr: chFolded ? 'opacity .35s .5s, transform .5s .5s cubic-bezier(.3,1.5,.5,1)' : 'opacity .15s .15s, transform .3s cubic-bezier(.5,0,.75,0)',
      chapterAdd: () => chFolded ? this.setState({ chFold: false }) : this.setState(st => ({ chFold: false, chHover: false, chapterDrafts: { ...st.chapterDrafts, [id]: '' }, chapterLater: { ...(st.chapterLater || {}), [id]: !!(s && s.nameChapters === false) } })),
      todayDate: fmtDate(Date.now()),
      propCan: !!(story && story.canPropose), propOn: !!(id && this.state.proposals[id]), propOff: !(id && this.state.proposals[id]), propRowH: story && story.canPropose ? '1.3em' : '0px', propColor: (id && this.state.proposals[id]) ? 'var(--color-accent-300)' : 'var(--color-neutral-400)',
      propNoteOn: !!(this.state.propNote && id && this.state.proposals[id]),
      propToggle: () => { const on = !this.state.proposals[id]; clearTimeout(this.propT); this.setState(st => ({ proposals: { ...st.proposals, [id]: on }, propNote: on })); if (on) this.propT = setTimeout(() => this.setState({ propNote: false }), 7000); },
      propShowNote: () => { clearTimeout(this.propT); this.setState({ propNote: true }); this.propT = setTimeout(() => this.setState({ propNote: false }), 7000); },
      propHideNote: () => { clearTimeout(this.propT); this.setState({ propNote: false }); },
      chapterNameEmpty: !((id && this.state.chapterDrafts[id]) || ''),
      fmtOn: !!this.state.fmt, fmtTop: this.state.fmt ? this.state.fmt.top + 'px' : '0px', fmtLeft: this.state.fmt ? this.state.fmt.left + 'px' : '0px',
      openChapter: () => this.setState(st => ({ chapterDrafts: { ...st.chapterDrafts, [id]: '' } })),
      cancelChapter: () => this.setState(st => ({ chTitleEdit: { ...(st.chTitleEdit || {}), [id]: false }, chFold: false, chHover: false, chapterDrafts: { ...st.chapterDrafts, [id]: null }, chapterLater: { ...(st.chapterLater || {}), [id]: false } })),
      chapterLater: !!(id && (this.state.chapterLater || {})[id]),
      chapterLaterOp: (id && (this.state.chapterLater || {})[id] && !this.state.chapterFocus) ? 0.7 : 1,
      chapterFocusOn: () => this.setState({ chapterFocus: true }),
      chapterFocusOff: () => this.setState(st => (!st.chapterDrafts[id] ? { chapterFocus: false, chTitleEdit: { ...(st.chTitleEdit || {}), [id]: false }, chapterDrafts: firstCh ? { ...st.chapterDrafts, [id]: null } : st.chapterDrafts } : { chapterFocus: false })),
      toggleChapterLater: e => { const on = e.target.checked; this.setState(st => ({ chapterLater: { ...(st.chapterLater || {}), [id]: on }, chapterDrafts: on ? { ...st.chapterDrafts, [id]: '' } : st.chapterDrafts })); },
      onChapterName: e => { const t = e.target.value; this.setState(st => ({ chapterDrafts: { ...st.chapterDrafts, [id]: t }, chapterLater: { ...(st.chapterLater || {}), [id]: !t.length } })); },
      askCommit: () => this.setState({ dialog: (this.state.vfGuest || (this.state.vfAcct && this.state.vfAcctId === id)) ? 'vfval' : 'commit', noteCommit: !!((this.state.noteDrafts || {})[id] || '').trim() }),
      commit: this._commit = () => {
        const text = draftText.replace(/^\n+|\s+$/g, ''); if (!text.trim()) return;
        if (!story.canCommit) { this.setState({ dialog: null }); return; }
        if (story.lateCommit && this.sync && !this._lateOk) { this.commitLate(id); return; }
        this._sent = { id, html: draft, chapter: this.state.chapterDrafts[id] }; this.edKeep = null;
        const prop = !!this.state.proposals[id];
        const tick = s && s.nameChapters === false && this.state.chapterDrafts[id] != null;
        const rawCh = (this.state.chapterDrafts[id] || '').trim();
        const later = !tick && (this.state.chapterDrafts[id] != null || firstCh) && (!!(this.state.chapterLater || {})[id] || !rawCh);
        const ch = later ? '' : rawCh;
        this.patch(id, st => ({ chapters: [...st.chapters, { author: meKey, at: Date.now(), text, chapter: (tick || later) ? true : (ch || null) }], turn: themKey, status: 'active', ...startTurn(st), ...PEN_CLEAR(st), endProposal: prop ? meKey : null }));
        this.setState(st => ({ dialog: null, drafts: { ...st.drafts, [id]: '' }, saving: { ...st.saving, [id]: null }, proposals: { ...st.proposals, [id]: false }, chapterDrafts: { ...st.chapterDrafts, [id]: null }, chTitleEdit: { ...(st.chTitleEdit || {}), [id]: false }, chapterLater: { ...(st.chapterLater || {}), [id]: false } }));
        if (this.ed) { this.ed.innerHTML = ''; }
        if (nv.noteInCommit && this.state.noteCommit) this.sendNote(id, nv.notes.draft, true);
        if (!this._vfQuiet) { clearTimeout(this.sealT); this.setState({ sealed: { name: story.theirName || L.coauthorLower, per: story.perNext, wait: !!story.awaiting } }); this.sealT = setTimeout(() => this.setState({ sealed: null }), 3200);
        this.toast(story.awaiting ? L.toastCommittedAwait(story.theirName || L.coauthorLower, s && s.partner.g) : L.toastCommitted(tick, later, ch, story.theirName, story.perNext)); }
      },
      newWith: !!(this.state.form || {}).with,
      newPairPick: !(this.state.form || {}).with,
      newWithName: ((this.state.form || {}).with || { partner: {} }).partner.name || '',
      dlgConfirmEnd: dialog === 'confirmEnd',
      confirmEndTitleLabel: L.confirmEndTitleLabel(story.theirName),
      confirmEndTitleHint: L.confirmEndTitleHintFor(story.theirName),
      confirmEndBody: L.confirmEndBody(s ? (s.title || story.title) : ''),
      confirmEndCta: ((this.state.endTitle || '').trim() && s && (this.state.endTitle || '').trim() !== (s.title || story.title)) ? L.proposeTitleEnd : L.confirmEndCta,
      confirmEnd: () => { const t = (this.state.endTitle || '').trim(); if (!t) return; const { meKey } = this.keys(); const changed = t !== (s.title || story.title); this.patch(id, () => ({ status: 'ended', endedAt: Date.now(), endProposal: null, titleProposal: changed ? { by: meKey, title: t, at: Date.now() } : null, celebrated: changed ? null : { [meKey]: true }, title: s.title || story.title })); if (changed) { this.setState({ dialog: null }); this.toast(L.titleSentToast(story.theirName)); } else this.setState({ dialog: 'afterEnd' }); },
      acceptTitleProposal: () => { if (!s || !s.titleProposal) return; const t = s.titleProposal.title; const { meKey } = this.keys(); this.patch(id, () => ({ title: t, titleProposal: null, celebrated: { [meKey]: true } })); this.setState({ dialog: 'afterEnd' }); },
      keepOldTitle: () => { if (!s) return; const { meKey } = this.keys(); this.patch(id, () => ({ titleProposal: null, celebrated: { [meKey]: true } })); this.setState({ dialog: 'afterEnd' }); },
      dlgAfterEnd: dialog === 'afterEnd',
      afterEndName: s ? (s.title || story.title) : '',
      afterEndTitle: L.afterEndTitle(s ? (s.title || story.title) : ''),
      afterEndBody: L.afterEndBody(story.theirName),
      afterEndStats: s ? L.afterEndStats(s.chapters.length, s.chapters.reduce((a, c) => a + words(c.text), 0), Math.max(1, Math.round(((s.endedAt || Date.now()) - (s.chapters[0] ? s.chapters[0].at : Date.now())) / DAY))) : '',
      nextTitle: L.nextTitle(cap(story.theirName || '')),
      readFinished: () => { this.setState(st => ({ dialog: null, shareCopied: false, activeCh: null, view: Object.assign({}, st.view, { from: 'archive' }) })); window.scrollTo(0, 0); },
      afterEndSequelCta: L.afterEndSequel((s && s.volume || 1) + 1, story.theirName),
      afterEndNewCta: L.afterEndNew(story.theirName),
      afterEndSequel: () => { this.setState({ dialog: null }); this.startSequelFor(this.state.stories.find(x => x.id === id)); },
      afterEndNew: () => { if (!s || this.gateNew()) return; this.setState(st => ({ dialog: 'new', form: { ...st.form, title: '', period: s.period, with: { partner: s.partner, pair: s.pair } } })); },
      openEndTitle: () => this.setState({ dialog: 'endTitle', endTitle: s ? (s.title || '') : '' }),
      dlgEndTitle: dialog === 'endTitle',
      dlgDecline: dialog === 'decline',
      dlgCancelInv: dialog === 'cancelInv', askCancelInvite: () => this.setState({ dialog: 'cancelInv', invPop: false }),
      ...(() => { const k = !s ? 'named' : s.partner.pending ? (s.pair === 'random' ? 'random' : 'link') : 'named';
        return { cancelHeading: L.cancelHeading(k), cancelBody: s ? L.cancelBody(k, s.partner.name, s.partner.g) : '', cancelCta: L.cancelCta(k),
          confirmCancelInvite: () => { if (!s) return; this.patch(s.id, () => ({ partner: { name: k === 'named' ? s.partner.name : '', g: s.partner.g, declined: true, cancelled: true }, pair: 'invite' })); this.setState({ dialog: null }); } }; })(),
      dlgDelStory: dialog === 'delStory', askDelStory: () => { if (s) this.setState({ dialog: 'delStory', delId: s.id }); },
      delBody: (() => { const d = this.state.stories.find(x => x.id === this.state.delId); return d ? L.delBody(d.title || this.view(d).title) : ''; })(),
      confirmDelStory: () => this.deleteStoryNow(this.state.delId),
      dlgAccept: dialog === 'accept',
      ...(() => { const d = this.state.stories.find(x => x.id === this.state.acceptId), blank = !!d && !d.chapters.length;
        return { acceptHeading: blank ? L.acceptHeadingBlank(d.partner.name) : L.acceptHeading, acceptBody: d ? (blank ? L.acceptBodyBlank(d.partner.name, d.partner.g, periodLabel(d.period)) : L.acceptBody(periodLabel(d.period))) : '', acceptCta: blank ? L.inviteAccept : L.joinAccept }; })(),
      confirmAccept: () => { const d = this.state.stories.find(x => x.id === this.state.acceptId); this.setState({ dialog: null, acceptId: null }); if (d) this.acceptInvite(d); },
      declineBody: (() => { const d = this.state.stories.find(x => x.id === this.state.declineId); return d ? L.declineBody(d.partner.name) : ''; })(),
      confirmDecline: () => { const d = this.state.stories.find(x => x.id === this.state.declineId); this.setState({ dialog: null, declineId: null }); if (d) this.declineInvite(d); },
      dlgCounterTitle: dialog === 'counterTitle',
      counterTitleBody: L.counterTitleBody(story.theirName || ''),
      counterTitleInvalid: !(this.state.endTitle || '').trim() || !!(s && s.titleProposal && (this.state.endTitle || '').trim() === s.titleProposal.title),
      openCounterTitle: () => this.setState({ dialog: 'counterTitle', endTitle: '' }),
      sendCounterTitle: () => { const t = (this.state.endTitle || '').trim(); if (!t || !s) return; const { meKey } = this.keys(); this.patch(id, () => ({ titleProposal: { by: meKey, title: t, counter: true, at: Date.now() } })); this.setState({ dialog: null }); this.toast(L.toastCounterSent(cap(story.theirName || ''), t)); },
      endTitleText: this.state.endTitle || '',
      endTitleEmpty: !(this.state.endTitle || '').trim(),
      onEndTitle: e => this.setState({ endTitle: e.target.value }),
      agreeEndWithTitle: () => { const t = (this.state.endTitle || '').trim(); if (!t) return; this.patch(id, () => ({ title: t, status: 'ended', endedAt: Date.now(), endProposal: null })); this.setState({ dialog: 'afterEnd' }); },
      askConfirmEnd: () => this.setState({ dialog: 'confirmEnd', endTitle: s ? (s.title || story.title) : '' }),
      agreeEnd: () => { this.patch(id, () => ({ status: 'ended', endedAt: Date.now(), endProposal: null })); this.toast(L.toastTheEnd); },
      keepWriting: () => { this.patch(id, () => ({ endProposal: null })); this.toast(L.toastLapsed); },
      hasPrev: !!(s && s.sequelOf && this.state.stories.some(x => x.id === s.sequelOf)),
      hasSequel: !!(s && this.state.stories.some(x => x.sequelOf === s.id)),
      noPrev: !(s && s.sequelOf && this.state.stories.some(x => x.sequelOf && x.id === s.sequelOf)) && !(s && s.sequelOf && this.state.stories.some(x => x.id === s.sequelOf)),
      proposeSequelCta: L.proposeSequel(cap(story.theirName || ''), L.volume(((s && s.volume) || 1) + 1)),
      noSequel: !!(s && !s.leftBy && !this.state.stories.some(x => x.sequelOf === s.id)),
      openSequel: () => { const n = this.state.stories.find(x => x.sequelOf === s.id); if (n) { this.setState({ view: { name: 'story', id: n.id }, activeCh: null }); window.scrollTo(0, 0); } },
      openSeries: () => { if (s && s.series) { this.setState({ view: { name: 'series', key: s.series } }); window.scrollTo(0, 0); } },
      openOrigin: () => { if (s && s.sequelOf) { this.setState({ view: { name: 'story', id: s.sequelOf }, activeCh: null }); window.scrollTo(0, 0); } },
      startSequel: () => this.startSequelFor(s),
      ...(() => { const sf = this.state.sequelForm; const src = sf && this.state.stories.find(x => x.id === sf.sid); if (!src) return { dlgSequel: false }; const sv = this.view(src), vol = (src.volume || 1) + 1, nm = cap(sv.theirName || '');
        return { dlgSequel: dialog === 'sequel', sqHead: cap(L.volume(vol)), sqKicker: L.sqKicker(src.series || src.baseTitle || src.title), sqWith: nm, sqInitial: nm.charAt(0), sqTitle: sf.title, sqTitlePh: cap(L.volume(vol)),
          onSqTitle: e => { const v = e.target.value; this.setState(st => ({ sequelForm: { ...st.sequelForm, title: v, later: false } })); },
          sqTitleLater: !!sf.later, sqTitleLaterB: sf.later ? 'var(--color-accent)' : 'var(--color-neutral-500)', sqTitleLaterG: sf.later ? 'var(--color-accent)' : 'transparent', toggleSqTitleLater: e => { const c = e.target.checked; this.setState(st => ({ sequelForm: { ...st.sequelForm, title: c ? '' : st.sequelForm.title, later: c } })); },
          sqCtaOff: !(sf.later || sf.title.trim()), sqCtaOp: (sf.later || sf.title.trim()) ? 1 : 0.45, sqCtaCur: (sf.later || sf.title.trim()) ? 'pointer' : 'default',
          sqPeriods: PERIODS.map(p => { const sel = sf.period === p.days; return { label: periodLabel(p.days), bd: sel ? 'var(--color-accent)' : 'var(--color-divider)', bg: sel ? 'var(--color-accent-900)' : 'var(--color-surface)', pick: () => this.setState(st => ({ sequelForm: { ...st.sequelForm, period: p.days } })) }; }),
          sqCta: L.sqCta(nm), sqFoot: L.sqFoot(nm), submitSequel: () => (sf.later || sf.title.trim()) && this.createSequel(src, sf.title, sf.period) }; })(),
      // Asks first; the window closes by itself if the late author commits in the meantime.
      askTakePen: () => { this.penCheck(); this.setState({ dialog: 'takepen' }); }, dlgTakePen: dialog === 'takepen' && !!(story.penCard && story.penCard.take),
      takePen: () => { this.setState({ dialog: null }); this.takePen(s); },
      openSettings: () => this.setState({ dialog: 'settings', colorsFor: null, periodPick: null, pausePick: null }),
      colorsOpen: !!s && view.name === 'story' && this.state.colorsFor === id && story.showSettings,
      toggleColors: () => this.setState(st => ({ colorsFor: st.colorsFor === id ? null : id })), closeColors: () => this.setState({ colorsFor: null }),
      ...(() => {
        if (!s) return {};
        const { meKey, themKey } = this.keys(), nm = story.theirName || L.coauthorLower, cur = turnDays(s);
        // Nobody to agree with (no co-author yet, or they left): the length changes at once.
        const free = story.awaiting || s.leftBy === themKey;
        const talk = !free && !s.leftBy && story.eff !== 'ended', pp = talk ? s.periodProposal : null, an = talk ? s.periodAnswer : null;
        const mine = !!pp && pp.by === meKey, ask = !!pp && pp.by === themKey, pick = this.state.periodPick || cur;
        const answer = ok => this.patch(id, st => {
          const q = st.periodProposal; if (!q || q.by !== themKey) return {};
          return { periodProposal: null, periodAnswer: { to: themKey, ok, days: ok ? q.days : turnDays(st), at: Date.now() }, ...(ok ? { nextPeriod: q.days === st.period ? null : q.days } : {}) };
        });
        return {
          perPick: !pp, perMine: mine, perAsk: ask, perAnswer: !!an && an.to === meKey,
          perOpts: PERIODS.map(p => { const sel = pick === p.days; return { label: periodLabel(p.days), sel, bd: sel ? 'var(--color-accent)' : 'var(--color-divider)', bg: sel ? 'var(--color-accent-900)' : 'var(--color-surface)', pick: () => free ? this.patch(id, () => ({ period: p.days, nextPeriod: null, periodProposal: null, periodAnswer: null })) : this.setState({ periodPick: p.days }) }; }),
          perCanPropose: !free && !pp && pick !== cur, perProposeLabel: L.perPropose(nm),
          perPropose: () => { this.patch(id, st => ({ periodProposal: { by: meKey, days: pick, at: Date.now() }, ...(st.periodAnswer && st.periodAnswer.to === meKey ? { periodAnswer: null } : {}) })); this.setState({ periodPick: null }); },
          perWithdraw: () => this.patch(id, st => st.periodProposal && st.periodProposal.by === meKey ? { periodProposal: null } : {}),
          perSentTitle: mine ? L.perSent(periodLabel(pp.days)) : '', perWaitLine: L.perWait(nm),
          perAskTitle: ask ? L.perAskTitle(nm, periodLabel(pp.days)) : '', perKeepLabel: L.perKeep(periodLabel(cur)),
          perAccept: () => answer(true), perKeep: () => answer(false),
          perAnswerTitle: an ? (an.ok ? L.perYes(nm) : L.perNo(nm, periodLabel(an.days))) : '', perAnswerLine: an && an.ok ? L.perYesLine(periodLabel(an.days)) : '',
          perAnswerOk: () => this.patch(id, () => ({ periodAnswer: null })),
        };
      })(),
      // The switch opens a window to choose the length, and is only on once the story is really paused. Turned off, it resumes the story.
      pauseRow: !!story.canPause || !!(story.isPaused && story.myTurn), pauseLabel: story.isPaused ? story.pausedUntil : L.pauseHead,
      pauseOn: !!story.isPaused, dlgPause: dialog === 'pause' && !!story.canPause, pauseBack: () => this.setState({ dialog: 'settings', pausePick: null }),
      pauseToggle: () => { if (story.isPaused) { const left = s.deadline - s.pause.until; this.patch(id, st => isPaused(st, Date.now()) ? endPause(st) : {}); this.toast(L.toastResumed(durLeft(left))); } else this.setState({ dialog: 'pause', pausePick: null }); },
      pauseHint: L.pauseHint,
      pauseOpts: PAUSES.map(d => { const sel = this.state.pausePick === d; return { label: periodLabel(d), sel, bd: sel ? 'var(--color-accent)' : 'var(--color-divider)', bg: sel ? 'var(--color-accent-900)' : 'var(--color-surface)', pick: () => this.setState({ pausePick: d }) }; }),
      pauseOff: !this.state.pausePick, pauseCtaLabel: L.pauseCta(this.state.pausePick ? fmtDay(Date.now() + this.state.pausePick * DAY) : ''),
      pauseNow: () => { const d = this.state.pausePick; if (!d || !story.canPause) return; this.patch(id, st => startPause(st, d)); this.setState({ dialog: null, pausePick: null }); this.toast(L.toastPaused(fmtDay(Date.now() + d * DAY))); },
      suggestNote: story.myProposal ? 'Your ending proposal rides along with your next commit \u2014 or is already with ' + story.theirName + '.' : 'Flags your next commit as \u201Cthis could be the end.\u201D ' + cap(story.theirName || 'Your co-author') + ' agrees, or writes on.',
      askNew: () => this.state.vfStep ? this.vfResume() : this.state.draftPending ? this.setState({ dialog: 'new', nhResume: true }) : this.gateNew() || this.setState(st => ({ dialog: 'new', form: { ...st.form, title: '', later: false, period: 7, pair: 'invite', with: null } })),
      storyCanShare: !!s && !this.state.vfGuest && (s.status === 'ended' || s.chapters.length > 0),
      openStoryShare: () => this.setState({ dialog: 'libShare', libShareId: id, shareCopied: false }),
      previewLibShare: () => { const pv = this.state.view; this.setState({ dialog: null, view: { name: 'read', id: this.state.libShareId, back: pv } }); window.scrollTo(0, 0); },
      previewShare: () => { const pv = this.state.view; this.setState({ dialog: null, view: { name: 'read', id, back: pv } }); window.scrollTo(0, 0); },
      dlgLibShare: dialog === 'libShare', libShareSubT: (() => { const x = this.state.stories.find(z => z.id === this.state.libShareId); return x && x.status !== 'ended' ? L.shareSubLive : L.shareSub; })(), libShareOngoing: (() => { const x = this.state.stories.find(z => z.id === this.state.libShareId); return !!x && x.status !== 'ended'; })(), libShareTitle: (() => { const x = this.state.stories.find(z => z.id === this.state.libShareId); return x ? (x.title || this.view(x).title || '') : ''; })(),
      selectAll: e => e.target.select(),
      declPicker: !!this.state.declPicker, toggleDeclPicker: () => this.setState(st => ({ declPicker: !st.declPicker })),
      declHasPast: !!s && this.pastPartners().some(p => p.name !== s.partner.name),
      declPastList: s ? this.pastPartners().filter(p => p.name !== s.partner.name).map(p => ({ label: p.name, av: p.name[0], avBg: PASTEL[p.color || 'teal'][0], avFg: PASTEL[p.color || 'teal'][1], pick: () => this.setState({ declPicker: false, dialog: 'reinvite', reinv: { kind: 'past', name: p.name, g: p.g, color: p.color } }) })) : [],
      letSleep: () => { if (s) this.patch(id, () => ({ status: 'ended', shelved: true, endedAt: Date.now() })); }, unshelve: () => { if (s) this.patch(id, () => ({ status: 'active', shelved: false, endedAt: null })); }, reinviteRandom: () => this.setState({ dialog: 'reinvite', reinv: { kind: 'random' } }),
      askReinviteLink: () => this.setState({ dialog: 'reinvite', reinv: { kind: 'link' } }),
      dlgReinvite: dialog === 'reinvite',
      ...(() => { const ri = this.state.reinv || {}; const who = s ? s.partner.name : '';
        return { reinvTitle: ri.kind === 'past' ? L.reinvPastTitle(ri.name) : ri.kind === 'random' ? L.reinvRandomTitle : L.reinvLinkTitle,
          reinvBody: ri.kind === 'past' ? L.reinvPastBody(ri.name, ri.g, who) : ri.kind === 'random' ? L.reinvRandomBody(who) : L.reinvLinkBody(who),
          reinvCta: ri.kind === 'past' ? L.reinvPastCta : ri.kind === 'random' ? L.reinvRandomCta : L.reinvLinkCta,
          confirmReinvite: () => { if (!s) return; if (s.leftBy) this.patch(id, () => ({ leftBy: null, leftAt: null }));
            if (ri.kind === 'past') { this.patch(id, st => ({ partner: { name: ri.name, g: ri.g, invited: true }, invitedAt: Date.now(), remindedAt: null, pair: 'invite', colors: { ...st.colors, partner: otherColor(ri.color, st.colors.me) } })); this.toast(L.toastReinvited(ri.name)); }
            else if (ri.kind === 'random') { this.patch(id, () => ({ partner: { name: T().yourMatch, pending: true }, invitedAt: Date.now(), remindedAt: null, pair: 'random' })); this.toast(L.toastRandomLaunched); }
            else { this.patch(id, () => ({ partner: { name: T().coauthorLower, pending: true }, invitedAt: Date.now(), remindedAt: null, rematchFrom: null, pair: 'invite' })); }
            this.setState({ dialog: null, reinv: null }); } }; })(),
      reinviteByLink: () => { this.patch(id, () => ({ partner: { name: T().coauthorLower, pending: true }, pair: 'invite' })); },
      inboundAccept: () => { const c = this.current(); if (c) this.setState({ dialog: 'accept', acceptId: c.id }); }, inboundDecline: () => { const c = this.current(); if (c) this.setState({ dialog: 'decline', declineId: c.id }); },
      openJoin: () => { this.setState({ view: { name: 'join', id }, joinMode: 'open' }); window.scrollTo(0, 0); },
      copyCode: () => { this.copyText(story.inviteCode); },
      // Sending the invitation: a ready-made message with the link (see sendVals).
      ...(() => {
        const pn = s && s.partner && !s.partner.declined ? String(s.partner.name || '').trim() : '';
        const invName = pn && ![STR.fr, STR.en].some(X => [X.coauthorLower, X.yourFriend, X.yourMatch].includes(pn)) ? pn : '';
        const copy = () => { this.copyText('https://' + story.inviteLink); clearTimeout(this._lcT); this.setState({ linkCopied: true }); this._lcT = setTimeout(() => this.setState({ linkCopied: false }), 2200); };
        return {
          invName, invHead: invName ? L.vfInvHead(invName) : L.nhShHead, invLead: invName ? L.vfInvLead(invName) : L.invCardLineAfter(),
          invSendVals: sendVals({ link: story.inviteLink, cta: L.invShareCta, note: L.invAcceptNote(invName), qrNote: L.qrCoauthor, copied: this.state.linkCopied, copy }),
        };
      })(),
      // Sharing a story with readers: same buttons as the invitation. One set for the story picked in a list, one for the open story.
      ...(() => {
        const vals = x => {
          if (!x) return null;
          const link = HOST() + '/r/' + x.id, url = 'https://' + link;
          const copy = () => { this.copyText(url); clearTimeout(this._shareT); this.setState({ shareCopied: true }); this._shareT = setTimeout(() => this.setState({ shareCopied: false }), 2200); };
          return sendVals({ link, cta: L.shrSend, note: '', qrNote: L.qrFriends, copied: this.state.shareCopied, copy });
        };
        return { shareVals: vals(s), libShareVals: vals(this.state.stories.find(z => z.id === this.state.libShareId)) };
      })(),
      copyLink: () => { this.copyText('https://' + story.inviteLink); this.toast(L.toastCopied); clearTimeout(this._lcT); this.setState({ linkCopied: true }); this._lcT = setTimeout(() => this.setState({ linkCopied: false }), 2200); }, copyLinkLabel: this.state.linkCopied ? L.shareDone : L.copyLink, copyBigLabel: this.state.linkCopied ? L.shareDone : L.copyInvite, invC: !!story.invitePending && !story.isWrite, invTop: !!story.invitePending && !this.state.vfGuest, invTopCancel: !!story.invitePending && !!story.canCancel, waitInviteCard: !!story.isWaitInvite && !story.invitePending && !story.inviteSentTop && !story.randomSearchTop && !!story.isRandomPending,
      invCardIsLinkLine: !(story.isWrite || !(s && s.chapters && s.chapters.length)),
      invCardLine: (story.isWrite || !(s && s.chapters && s.chapters.length)) ? L.invCardLine(story.periodName || '', story.theirName || L.coauthorLower) : ((s && s.partner && s.partner.pending && this.state.vfGuestName && s.partner.name === this.state.vfGuestName) ? L.vfInvLead(this.state.vfGuestName) : L.invCardLineAfter(story.periodName || '')),
      invPopOpen: !!this.state.invPop, invShowX: !this.state.vfInvMode, invHeadT: this.state.vfInvMode && this.state.vfGuestName ? L.vfInvHead(this.state.vfGuestName) : L.nhShHead, invLeadT: this.state.vfInvMode && this.state.vfGuestName ? L.vfInvLead(this.state.vfGuestName) : L.nhShLead, invCancelAlign: 'flex-start', invGotIt: !!this.state.vfInvMode, invPopRef: this._invPopRef || (this._invPopRef = React.createRef()), toggleInvPop: () => this.state.invPop ? this.vfCloseInv() : this.setState({ invPop: true }), closeInvPop: () => this.vfCloseInv(), stopInvPop: e => e.stopPropagation(), invPopCopy: this.state.linkCopied ? L.shareDone : L.copyLink, copyShortLabel: this.state.linkCopied ? L.copiedShort : L.copyShort, linkIsCopied: !!this.state.linkCopied, linkNotCopied: !this.state.linkCopied, invBtnLabel: this.state.linkCopied ? L.linkCopiedLbl : L.copyInvite, firstInCard: false, graceInCard: !!story.isGraceMine, graceCardHint: story.isGraceMine ? story.graceTitle + ' ' + story.graceLine : '',
      closeDialog: close, newBdClick: (...a) => { close(...a); }, stop: e => e.stopPropagation(),
      ...(() => { const Lx = T(), ops = Lx.openings || [], i = (this.state.suggestIdx || 0) % (ops.length || 1);
        return { suggestOn: !!(story && story.isWrite && s && s.chapters.length === 0 && !draftText.replace(/\s/g, '')), suggestClosed: !this.state.suggestOpen, suggestBtn: !!(story && story.isWrite && s && s.chapters.length === 0) && !this.state.suggestOpen,
          ...(() => { const f = !!draftText.replace(/\s/g, '') && !this.state.suggestKept && !this.state.sgHover; return { suggestPad: f ? '0 6.5px' : '0 12px 0 10px', suggestGap: f ? '0px' : '7px', suggestLblMax: f ? '0px' : '12em', suggestLblOp: f ? 0 : 1, suggestTr: f ? 'max-width .7s cubic-bezier(.45,0,.25,1), opacity .35s' : 'max-width .5s cubic-bezier(.4,0,.2,1), opacity .25s .15s', suggestBtnTr: f ? 'padding .7s cubic-bezier(.45,0,.25,1), gap .7s cubic-bezier(.45,0,.25,1)' : 'padding .5s cubic-bezier(.4,0,.2,1), gap .5s cubic-bezier(.4,0,.2,1)' }; })(),
          sgHoverOn: () => this.setState({ sgHover: true }), sgHoverOff: () => this.setState({ sgHover: false }), suggestPanel: !!this.state.suggestOpen, suggestText: ops[i] || '', suggestCount: ops.length ? String(ops.length) : '', suggestList: ops.map(t => ({ text: t, take: () => this.useSuggestion(t) })),
          openSuggest: () => { const ae = document.activeElement; if (ae && ae.blur) ae.blur(); this.setState(st => ({ suggestOpen: true, suggestIdx: st.suggestIdx == null ? Math.floor(Math.random() * ops.length) : st.suggestIdx })); },
          nextSuggest: () => this.setState(st => ({ suggestIdx: ((st.suggestIdx || 0) + 1) % ops.length })), prevSuggest: () => this.setState(st => ({ suggestIdx: ((st.suggestIdx || 0) - 1 + ops.length) % ops.length })),
          closeSuggest: () => this.setState({ suggestOpen: false }), useSuggest: () => { if (this.state.fd === 'intro' && this.state.dialog) { fdTrack('idea_use', { idea: ops[i] }); this.setState({ fdOpening: ops[i], suggestOpen: false }); } else this.useSuggestion(ops[i]); } }; })(),
      ...(() => { const Lx = T(), nm = cap((story && story.theirName) || '');
        return { askLeave: () => this.setState({ dialog: 'leave', leaveReason: null }), dlgLeave: dialog === 'leave', dlgLeftDone: dialog === 'leftDone',
          leaveBody: Lx.leaveBody(nm, s && s.partner && s.partner.g), leaveReasonQ: Lx.leaveReasonQ(nm),
          leaveReasons: Lx.leaveReasons.map((r, k) => ({ label: r, checked: this.state.leaveReason === k, pick: () => this.setState({ leaveReason: k }) })),
          confirmLeave: () => { if (!s) return; const { meKey } = this.keys(), tt = s.title || story.title; this.patch(id, () => ({ leftBy: meKey, leftAt: Date.now(), leftReason: this.state.leaveReason })); this.setState({ dialog: 'leftDone', leftTitle: tt }); },
          leftBody: Lx.leftBody(this.state.leftTitle || ''),
          leftDoneGo: () => { this.setState({ dialog: null, view: { name: 'dash' } }); window.scrollTo(0, 0); } }; })(),
      dlgTitle: dialog === 'title',
      titleEditText: (this.state.titleEdit || {}).text || '',
      titleEditEmpty: false,
      onTitleEdit: e => { const t = e.target.value; this.setState(st => ({ titleEdit: { ...st.titleEdit, text: t } })); },
      titleEditDefault: !((this.state.titleEdit || {}).text || '').length,
      toggleTitleEditDefault: e => { if (e.target.checked) this.setState(st => ({ titleEdit: { ...st.titleEdit, text: '' } })); },
      editStoryTitle: () => { if (!s) return; this.setState({ dialog: 'title', titleEdit: { id, text: s.title } }); },
      editSeriesTitle: () => { if (!sKey) return; this.setState({ dialog: 'title', titleEdit: { kind: 'series', key: sKey, text: sKey } }); },
      storyEditable: !!(s && !s.inbound && !s.leftBy && s.status !== 'ended' && !s.endProposal && !this.state.proposals[s.id]),
      titleEditHasSeries: false,
      titleEditPlain: (this.state.titleEdit || {}).kind !== 'series',
      titleEditSeries: (this.state.titleEdit || {}).seriesText || '',
      onSeriesEdit: e => { const t = e.target.value; this.setState(st => ({ titleEdit: { ...st.titleEdit, seriesText: t } })); },
      titleDialogTitle: (this.state.titleEdit || {}).kind === 'series' ? L.editSeriesTitle : L.storyTitleDialog,
      titleFieldLabel: (this.state.titleEdit || {}).kind === 'series' ? L.seriesLabel : L.title,
      saveTitleEdit: () => {
        const te = this.state.titleEdit; if (!te) return;
        const t = te.text.trim();
        if (te.kind === 'series') {
          const nk = t || te.key;
          this.setState(st => ({ stories: st.stories.map(x => x.series === te.key ? { ...x, series: nk } : x), dialog: null, titleEdit: null, view: { name: 'series', key: nk } }));
          this.toast(L.toastSeriesTitle);
          return;
        }
        if (te.withSeries) {
          const ns = (te.seriesText || '').trim();
          const old = this.state.stories.find(x => x.id === te.id);
          const prev = old ? old.series : '';
          if (ns) this.setState(st => ({ stories: st.stories.map(x => (x.series === prev || x.id === te.id) ? { ...x, series: ns } : x) }));
        }
        this.patch(te.id, () => ({ title: t }));
        this.setState({ dialog: null, titleEdit: null });
        this.toast(L.toastTitleSaved);
      },
      rtTipRef: this.rtTip, mountRetouch: this.mountRetouch,
      withLineCap: s ? cap(story.withLine) : '',
      dlgNew: dialog === 'new', nhSignup: !!this.state.nhSignup, nhMain: !this.state.nhSignup && !this.state.nhShare, nhShare: !!this.state.nhShare, nhDlgMinH: this.state.fd !== 'keep' && this.state.nhShare && this.state.nhH && this.state.fd !== 'done' ? this.state.nhH + 'px' : 'auto',
      nhShLink: HOST() + '/j/' + this.draftId(), nhShCopyLabel: this.state.draftCopied ? L.shareDone : L.copyLink,
      nhShCopy: () => { this.copyText('https://' + HOST() + '/j/' + this.draftId()); clearTimeout(this._dcT); this.setState({ draftCopied: true }); this._dcT = setTimeout(() => this.setState({ draftCopied: false }), 1800); },
      nhShContinue: () => this.nhShareGo(),
      nhShBackLabel: this.state.nhFromSignup ? L.nhShEdit : L.welcome.back,
      ...(() => { const F = FD[LANG] || FD.fr, fd = this.state.fd, em = (this.state.fdEmail || '').trim();
        const submit = () => { if (!em) return this.setState({ fdErr: 'empty' }); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return this.setState({ fdErr: 'bad' }); fdTrack('email', { email: em }); this.setState({ fd: 'done', fdErr: false }); };
        return { fdIntro: fd === 'intro', fdWith: fd === 'with', fdShowBack: !fd || fd === 'intro', fdIntroName: F.introName, fdIntroNamePh: F.introNamePh, fdIntroStart: F.introStart, fdIntroStartPh: F.introStartPh, fdIntroGoLabel: F.introGo,
          fdPartner: this.state.fdPartner || '', onFdPartner: e => this.setState({ fdPartner: e.target.value }), fdOpening: this.state.fdOpening || '', onFdOpening: e => this.setState({ fdOpening: e.target.value }),
          fdOpeningKey: e => { if (e.key !== 'Tab' || e.shiftKey) return; e.preventDefault(); const t = e.target, a = t.selectionStart, b = t.selectionEnd, v = t.value.slice(0, a) + '\t' + t.value.slice(b); this.setState({ fdOpening: v }, () => { t.selectionStart = t.selectionEnd = a + 1; }); }, fdIdeas: () => { fdTrack('ideas_open'); const n = (T().openings || []).length || 1; this.setState(st => ({ suggestOpen: true, suggestIdx: st.suggestIdx == null ? Math.floor(Math.random() * n) : st.suggestIdx })); }, fdWithOff: !(this.state.fdPartner || '').trim(), fdWithOp: (this.state.fdPartner || '').trim() ? 1 : 0.45, fdCreateLabel: LANG === 'en' ? 'Create my story' : 'Créer mon histoire', vfSkip: () => this.setState({ fdPartner: '' }, () => this.vfStartGuest()), fdWithGo: () => { if (!(this.state.fdPartner || '').trim()) return; fdTrack('with', { partner: (this.state.fdPartner || '').trim() }); this.vfStartGuest(); }, fdIntroGo: () => { fdTrack('intro', { partner: (this.state.fdPartner || '').trim(), opening: (this.state.fdOpening || '').trim() }); this.setState(st => ({ fd: null, fdOn: false, fdUsed: true, nhShare: false, nhSignup: true, nhBackAnim: false, pendingNew: true, signupBack: st.view, wErr: null })); },
          fdLocked: !fd, fdKeep: fd === 'keep', fdHeadPad: fd === 'keep' ? '10px' : '0', fdHeadPadR: fd === 'keep' ? '32px' : '0', fdKeepBody: F.keepBody, fdCopyLabel: this.state.fdCopied ? F.copied : F.copy, fdCopy: () => { const t = this.state.fdOpening || ''; let ok = false; try { const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none'; document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, t.length); ok = document.execCommand('copy'); document.body.removeChild(ta); } catch (e) {} if (!ok && navigator.clipboard) { try { navigator.clipboard.writeText(t).catch(() => {}); } catch (e) {} } if (!ok) { const el = document.querySelector('[data-fd-keep]'); if (el) { const rg = document.createRange(); rg.selectNodeContents(el); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(rg); } } this.setState({ fdCopied: true }); try { fdTrack('keep_copy'); } catch (e) {} }, fdSorry: fd === 'sorry', fdDone: fd === 'done', fdNotDone: fd !== 'done' && fd !== 'keep', fdHead: fd === 'keep' ? F.headKeep : fd === 'with' ? F.headWith : fd === 'intro' ? F.headIntro : fd === 'done' ? F.headDone : fd === 'sorry' ? F.headSorry : L.nhShHead,
          fdLead: F.lead, fdLockedLabel: F.locked, fdPriceNote: F.priceNote, fdPayLabel: F.pay, fdPrice: F.price, fdLinkId: this.draftId(), fdSorryBody: F.sorryBody, fdOffer: F.offer, fdEmailPh: F.emailPh, fdNoSpam: F.noSpam, fdSubmitLabel: F.submit, fdNoThanks: F.noThanks, fdDonePre: F.donePre, fdDonePost: F.donePost, fdCloseLabel: F.close,
          fdEmail: this.state.fdEmail || '', onFdEmail: e => this.setState({ fdEmail: e.target.value, fdErr: false }), fdEmailKey: e => { if (e.key === 'Enter') submit(); }, fdSubmit: submit,
          fdErr: !!this.state.fdErr, fdErrText: this.state.fdErr === 'bad' ? F.errBad : F.errEmpty,
          fdPay: () => { fdTrack('pay_click'); this.setState({ fd: 'sorry' }); },
          fdClose: () => this.setState({ dialog: null }),
          fdBack: () => !fd ? this.setState({ nhResume: false, nhShare: false, nhSignup: false, nhBackAnim: true, nhH: 0, freeSpent: false }) : fd === 'intro' ? this.setState({ fd: 'with' }) : this.setState({ fd: null, fdErr: false, fdOn: false, nhResume: false, nhShare: false, nhSignup: false, nhBackAnim: true, nhH: 0, freeSpent: false }) }; })(), nhShBack: () => this.setState({ nhResume: false, nhShare: false, nhSignup: false, nhBackAnim: true, nhH: 0, freeSpent: false }), nhShAnim: this.state.nhResume ? 'none' : 'tmsInR .34s cubic-bezier(.2,.7,.3,1) both', nhMainAnim: this.state.nhBackAnim ? 'tmsInL .34s cubic-bezier(.2,.7,.3,1) both' : 'none',
      nhSuBack: () => this.state.vfGuest ? this.setState({ dialog: 'vfval', nhSignup: false, pendingNew: false, wErr: null }) : this.state.fdUsed ? this.setState({ nhSignup: false, nhShare: true, fdOn: true, fd: 'intro', fdUsed: false, pendingNew: false, wErr: null }) : this.setState({ nhSignup: false, nhBackAnim: true, pendingNew: false, wErr: null }),
      nhSuLogin: () => { this.setState(st => ({ dialog: null, nhSignup: false, pendingNew: false, loginBack: st.view, forgotSent: false, loginErr: false, view: { name: 'wlogin' } })); window.scrollTo(0, 0); }, newStoryHead: (view.name === 'welcome' || view.name === 'wsignup') ? L.welcome.firstStory : L.newStory, dlgPay: dialog === 'pay', dlgVfBuy: dialog === 'vfbuy', vfBuy1: this.state.vfBuyStep !== 2, vfBuy2: this.state.vfBuyStep === 2, vfBuyAria: this.state.vfBuyStep === 2 ? L.vfSureHead : L.vfBuyHead,
      vfBuyShowWho: !(this.state.vfBuyIntent && this.state.vfBuyIntent.kind === 'sequel'), vfBuyOff: !(this.state.vfBuyIntent && this.state.vfBuyIntent.kind === 'sequel') && !(this.state.vfWho && (this.state.vfWho !== 'new' || (this.state.vfWhoName || '').trim())), vfBuyOp: (!(this.state.vfBuyIntent && this.state.vfBuyIntent.kind === 'sequel') && !(this.state.vfWho && (this.state.vfWho !== 'new' || (this.state.vfWhoName || '').trim()))) ? 0.45 : 1, vfBuyCur: (!(this.state.vfBuyIntent && this.state.vfBuyIntent.kind === 'sequel') && !(this.state.vfWho && (this.state.vfWho !== 'new' || (this.state.vfWhoName || '').trim()))) ? 'default' : 'pointer',
      vfBuyNext: () => { const sq = this.state.vfBuyIntent && this.state.vfBuyIntent.kind === 'sequel'; if (!sq && !(this.state.vfWho && (this.state.vfWho !== 'new' || (this.state.vfWhoName || '').trim()))) return; this.setState({ vfBuyStep: 2 }); }, vfBuyBack: () => this.setState({ vfBuyStep: 1 }),
      vfBuyYes: () => { const it = this.state.vfBuyIntent; this.setState({ dialog: null, vfBuyStep: 1, vfBuyIntent: null }); this.toast(L.vfBuyToast); this._vfPaid = true; if (it && it.kind === 'sequel') { this.startSequelFor(this.state.stories.find(x => x.id === it.id)); return; } this._vfPaid = false; this.vfAcctStart(); },
      dlgVfWho: dialog === 'vfwho', vfWhoNewOn: this.state.vfWho === 'new', vfWhoNewBd: this.state.vfWho === 'new' ? 'var(--color-accent)' : 'var(--color-divider)', vfWhoNewBg: this.state.vfWho === 'new' ? 'var(--color-accent-900)' : 'var(--color-surface)',
      vfWhoNew: () => this.setState({ vfWho: 'new' }), vfWhoName: this.state.vfWhoName || '', onVfWhoName: e => this.setState({ vfWhoName: e.target.value }),
      vfWhoPast: this.pastPartners().slice(0, 5).map(p => { const on = this.state.vfWho === 'past:' + p.name, pc = (typeof PASTEL !== 'undefined' && PASTEL[p.color || 'teal']) || ['#d8d1f5', '#423a6a']; return { name: p.realName || p.name, initial: String(p.realName || p.name).charAt(0).toUpperCase(), avBg: pc[0], avFg: pc[1], on, bd: on ? 'var(--color-accent)' : 'var(--color-divider)', bg: on ? 'var(--color-accent-900)' : 'var(--color-surface)', pick: () => this.setState({ vfWho: 'past:' + p.name }) }; }),
      vfWhoOff: !(this.state.vfWho && (this.state.vfWho !== 'new' || (this.state.vfWhoName || '').trim())), vfWhoOp: (this.state.vfWho && (this.state.vfWho !== 'new' || (this.state.vfWhoName || '').trim())) ? 1 : 0.45, vfWhoCur: (this.state.vfWho && (this.state.vfWho !== 'new' || (this.state.vfWhoName || '').trim())) ? 'pointer' : 'default',
      vfWhoGo: () => this.vfAcctStart(), dlgCommit: dialog === 'commit', dlgVfVal: dialog === 'vfval', vfSuHeadT: L.nhSuHead, vfSuLeadT: this.state.vfGuest ? L.vfSuLead(this.state.vfGuestName) : L.nhSuLead, vfValSubT: L.vfValSub(this.state.vfGuestName), vfValHeadT: L.vfValHead(this.state.vfGuestName), vfTitleLater: !!this.state.vfTitleLater, vfTLB: this.state.vfTitleLater ? 'var(--color-accent)' : 'var(--color-neutral-500)', vfTLG: this.state.vfTitleLater ? 'var(--color-accent)' : 'transparent', vfToggleTL: e => { const c = e.target.checked; this.setState({ vfTitleLater: c, vfTitle: c ? '' : this.state.vfTitle }); }, vfGuestOn: false, vfGuestHint: L.vfHint(this.state.vfGuestName),
      vfTitle: this.state.vfTitle || '', onVfTitle: e => this.setState({ vfTitle: e.target.value, vfTitleLater: false }),
      vfPers: [3, 7, 14, 30].map(d => { const on = (this.state.vfPer || 7) === d; return { label: periodLabel(d), on, bd: on ? 'var(--color-accent)' : 'var(--color-divider)', bg: on ? 'var(--color-accent-900)' : 'var(--color-surface)', pick: () => this.setState({ vfPer: d }) }; }),
      vfValOff: !(this.state.vfTitleLater || (this.state.vfTitle || '').trim()), vfValOp: (this.state.vfTitleLater || (this.state.vfTitle || '').trim()) ? 1 : 0.45, vfValCur: (this.state.vfTitleLater || (this.state.vfTitle || '').trim()) ? 'pointer' : 'default',
      vfValGo: () => { if (!(this.state.vfTitleLater || (this.state.vfTitle || '').trim())) return; if (!this.state.vfGuest && this.state.vfAcct) { const aid = this.state.vfAcctId, t2 = this.state.vfTitleLater ? '' : (this.state.vfTitle || '').trim(), p2 = this.state.vfPer || 7, inv = !!this.state.vfAcctInvite; if (aid) this.patch(aid, x => ({ title: t2 || x.title, period: p2, deadline: Date.now() + p2 * DAY })); this.setState({ dialog: null, vfAcct: false, vfAcctId: null }); setTimeout(() => { if (inv) { this._vfQuiet = true; try { if (this._commit) this._commit(); } finally { this._vfQuiet = false; } setTimeout(() => this.setState({ invPop: true, vfInvMode: true }), 250); } else if (this._commit) this._commit(); }, 80); return; } const gid = this.state.vfGuestId, t = this.state.vfTitleLater ? '' : (this.state.vfTitle || '').trim(), p = this.state.vfPer || 7; if (gid) this.patch(gid, x => ({ title: t || x.title, period: p, deadline: Date.now() + p * DAY })); this.setState(st => ({ dialog: 'new', nhSignup: true, nhShare: false, nhBackAnim: false, pendingNew: true, signupBack: st.view, wErr: null })); }, dlgSettings: dialog === 'settings', dlgChapter: dialog === 'chapter',
      chapterEditNum: (this.state.chapterEdit || {}).num || '',
      chapterEditText: (this.state.chapterEdit || {}).text || '',
      onChapterEdit: e => { const t = e.target.value; this.setState(st => ({ chapterEdit: { ...st.chapterEdit, text: t, blank: !t.length } })); },
      chapterEditBlank: !!(this.state.chapterEdit || {}).blank,
      toggleChapterEditBlank: e => { const v = e.target.checked; this.setState(st => ({ chapterEdit: { ...st.chapterEdit, blank: v, text: v ? '' : st.chapterEdit.text } })); },
      saveChapterEdit: () => {
        const ce = this.state.chapterEdit; if (!ce) return;
        const t = ce.blank ? '' : ce.text.trim();
        this.patch(id, st => ({ chapters: st.chapters.map((c, k) => k === ce.idx ? { ...c, chapter: t || true } : c) }));
        this.setState({ dialog: null, chapterEdit: null });
        this.toast(t ? L.toastRenamed : L.toastCleared);
      },
      formTitle: form.title,
      onTitle: e => { const t = e.target.value; this.setState(st => ({ form: { ...st.form, title: t, later: false } })); },
      titleLater: !!form.later,
      toggleTitleLater: e => { const c = e.target.checked; this.setState(st => ({ form: { ...st.form, title: c ? '' : st.form.title, later: c } })); },
      periodOpts: PERIODS.map(p => ({ label: periodLabel(p.days), checked: form.period === p.days, pick: () => this.setState(st => ({ form: { ...st.form, period: p.days } })) })),
      draftLink: HOST() + '/j/' + this.draftId(), draftCopyLabel: this.state.draftCopied ? L.shareDone : L.copyLink,
      copyDraftLink: () => { this.copyText('https://' + HOST() + '/j/' + this.draftId()); clearTimeout(this._dcT); this.setState({ draftCopied: true }); this._dcT = setTimeout(() => this.setState({ draftCopied: false }), 1800); },
      periodPickable: !(!form.with && form.pair === 'random'), periodFixedRandom: !form.with && form.pair === 'random', randomPeriodLabel: L.randomPeriod(periodLabel(RANDOM_PERIOD)),
      pairIsPast: form.pair === 'past', pairIsInvite: form.pair === 'invite', pairIsRandom: form.pair === 'random',
      pastOpts: this.pastPartners().map((p, i, a) => ({ label: p.name, checked: (a.some(x => x.name === form.pastName) ? form.pastName : a[0].name) === p.name, pick: () => this.setState(st => ({ form: { ...st.form, pastName: p.name } })) })),
      formInviteTo: form.inviteTo || '', onInviteTo: e => { const v = e.target.value; this.setState(st => ({ form: { ...st.form, inviteTo: v } })); }, inviteToPlaceholder: L.inviteTo + ' ' + L.inviteToPh,
      langOpts: [['any', L.anyOpt], ['fr', L.langs.fr], ['en', L.langs.en]].map(([k, label]) => ({ label, checked: (form.lang || 'any') === k, pick: () => this.setState(st => ({ form: { ...st.form, lang: k } })) })),
      genreOpts: [['any', L.anyOpt], ...Object.entries(L.genres)].map(([k, label]) => ({ label, checked: (form.genre || 'any') === k, pick: () => this.setState(st => ({ form: { ...st.form, genre: k } })) })),
      pairOpts: [['invite', L.cardFriend, L.descFriendCard]].map(([k, label, desc]) => ({ label, desc, bd: (form.pair === 'past' ? 'invite' : form.pair) === k ? 'var(--color-accent)' : 'var(--color-neutral-700)', bg: (form.pair === 'past' ? 'invite' : form.pair) === k ? 'var(--color-accent-900)' : 'transparent', dot: form.pair === k ? 'var(--color-accent)' : 'transparent', ring: form.pair === k ? 'var(--color-accent)' : 'var(--color-neutral-500)', checked: form.pair === k, pick: () => this.setState(st => ({ form: { ...st.form, pair: k === 'invite' && st.form.pair === 'past' ? 'past' : k } })) })),
      friendNote: form.with ? '' : form.pair === 'past' ? L.sendTo(form.pastName || '') : form.pair === 'invite' ? L.descFriend : '',
      strangerNote: !form.with && form.pair === 'random' ? L.descStranger : '',
      pairIsFriend: !form.with && (form.pair === 'invite' || form.pair === 'past') && !this.isVisitor() && this.pastPartners().length > 0,
      friendOpts: [{ label: L.byLink, checked: form.pair === 'invite', pick: () => this.setState(st => ({ form: { ...st.form, pair: 'invite' } })) }].concat(this.pastPartners().map(p => ({ label: p.name, checked: form.pair === 'past' && form.pastName === p.name, pick: () => this.setState(st => ({ form: { ...st.form, pair: 'past', pastName: p.name } })) }))),
      nhChosen: !!form.with || !!form.pair, nhIsFriend: !form.with && (form.pair === 'invite' || form.pair === 'past'), nhIsStranger: !form.with && form.pair === 'random', nhHasPast: this.nhPast().length > 0,
      nhPeriodOn: !!form.with || form.pair === 'invite' || form.pair === 'past',
      nhCards: [['friend', L.nhFriend, ME.name[0], 'oklch(0.9 0.06 190)', 'oklch(0.38 0.08 190)', 'solid', 'var(--color-surface)']].map(([v, label, av, avBg, avFg, avB, avR]) => { const sel = v === 'friend' ? (form.pair === 'invite' || form.pair === 'past') : form.pair === v; return { label, av: v === 'friend' ? '' : av, avBg, avFg, avB, avR, meAv: ME.name[0], meBg: 'oklch(0.9 0.07 80)', meFg: 'oklch(0.38 0.09 70)', bd: sel ? 'var(--color-accent)' : 'var(--color-divider)', bg: sel ? 'var(--color-accent-900)' : 'transparent', sh: sel ? '0 6px 18px rgba(93,82,148,.14)' : 'none', check: sel ? 1 : 0, pick: () => this.setState(st => ({ form: { ...st.form, pair: v === 'friend' ? (st.form.pair === 'past' ? 'past' : 'invite') : 'random' } })) }; }),
      nhVia: [this.nhPast().length ? { v: 'invite', label: L.nhNewFriend, av: '+', avBg: 'var(--color-accent-800)', avFg: 'var(--color-accent)', avBd: 'transparent' } : { v: 'invite', label: L.nhByLink, noAv: true, av: '', avBg: 'oklch(0.9 0.06 190)', avFg: 'oklch(0.38 0.08 190)', avBd: 'transparent' }].concat((() => { const all = this.nhPast(); if (all.length <= 4) return all; const top = all.slice(0, 3); const selP = form.pair === 'past' && all.find(p => p.name === form.pastName); return selP && !top.includes(selP) ? top.concat([selP]) : top; })().map(p => ({ v: p.name, label: p.name, av: p.name[0], avBg: PASTEL[p.color || 'teal'][0], avFg: PASTEL[p.color || 'teal'][1], avBd: 'transparent' }))).concat(this.nhPast().length > 4 ? [{ v: 'more', label: L.nhAll(this.nhPast().length - 3), noAv: true }] : []).map(o => { const sel = o.v === 'invite' ? form.pair === 'invite' : o.v === 'random' ? form.pair === 'random' : form.pair === 'past' && form.pastName === o.v; if (o.v === 'more') return { ...o, isLink: true, isPill: false, bd: this.state.nhPicker ? 'var(--color-accent)' : 'var(--color-divider)', bg: 'transparent', pick: () => this.setState(st => ({ nhPicker: !st.nhPicker })) }; return { ...o, isLink: false, isPill: true, hasAv: !o.noAv, padL: o.noAv ? '14px' : '5px', bd: sel ? 'var(--color-accent)' : 'var(--color-divider)', bg: sel ? 'var(--color-accent-900)' : 'transparent', soon: o.v === 'random', notSoon: o.v !== 'random', op: o.v === 'random' ? 0.55 : 1, cur: o.v === 'random' ? 'default' : 'pointer', tip: o.v === 'random' ? L.nhSoonTip : '', pick: () => { if (o.v === 'random') return; this.setState(st => ({ form: { ...st.form, pair: o.v === 'invite' ? 'invite' : 'past', pastName: o.v === 'invite' ? st.form.pastName : o.v } })); } }; }),
      nhSoonOn: !form.with && form.pair === 'random', nhCtaOff: !(form.later || form.title.trim()) || (!form.with && form.pair === 'random'), nhCtaOp: !(form.later || form.title.trim()) || (!form.with && form.pair === 'random') ? 0.45 : 1, nhCtaCur: !(form.later || form.title.trim()) || (!form.with && form.pair === 'random') ? 'default' : 'pointer', nhShowVia: this.nhPast().length > 0, nhFirstWelcome: this.nhPast().length === 0, nhWhoText: this.nhPast().length > 0 ? L.nhWho : L.nhWhoFirst, nhPicker: !!this.state.nhPicker, closeNhPicker: () => this.setState({ nhPicker: false }),
      nhPickerList: this.nhPast().slice(3).map(p => { const sel = form.pair === 'past' && form.pastName === p.name; return { label: p.name, av: p.name[0], avBg: PASTEL[p.color || 'teal'][0], avFg: PASTEL[p.color || 'teal'][1], bg: sel ? 'var(--color-accent-900)' : 'transparent', check: sel, pick: () => this.setState(st => ({ nhPicker: false, form: { ...st.form, pair: 'past', pastName: p.name } })) }; }),
      nhViaNote: !form.with && form.pair === 'invite' ? L.nhViaLink : '',
      nhLangs: [['fr', L.langs.fr], ['en', L.langs.en]].map(([k, label]) => { const sel = (form.lang && form.lang !== 'any' ? form.lang : LANG) === k; return { label, bd: sel ? 'var(--color-accent)' : 'var(--color-divider)', bg: sel ? 'var(--color-accent-900)' : 'transparent', bgS: sel ? 'var(--color-accent-900)' : 'var(--color-surface)', pick: () => this.setState(st => ({ form: { ...st.form, lang: k } })) }; }),
      nhCta: this.state.draftPending ? L.ctaSaveCont : form.with ? L.nhCtaWith : form.pair === 'random' ? L.nhCtaStranger : form.pair === 'past' ? L.nhCtaPast(form.pastName || '') : L.nhCtaLink,
      nhPen: form.with || form.pair !== 'random', nhPeriods: PERIODS.map(p => { const sel = form.period === p.days; return { label: periodLabel(p.days), bd: sel ? 'var(--color-accent)' : 'var(--color-divider)', bg: sel ? 'var(--color-accent-900)' : 'var(--color-surface)', pick: () => this.setState(st => ({ form: { ...st.form, period: p.days } })) }; }), nhFoot: form.with ? '' : form.pair === 'random' ? '' : form.pair === 'invite' ? '' : L.nhViaPast(form.pastName || ''), nhFootH: (form.with || form.pair === 'random' || form.pair === 'invite') ? '0px' : '40px',
      newStep1: !form.with && this.state.newStep !== 2, newStep2: !!form.with || this.state.newStep === 2, newBack: () => this.setState({ newStep: 1 }),
      newModeTitle: form.with ? L.newStory : form.pair === 'random' ? L.cardStranger : L.cardFriend,
      newModeSub: form.with ? '' : form.pair === 'past' ? L.descPast : form.pair === 'invite' ? L.descFriend : L.descStranger,
      clockNote: form.with ? '' : form.pair === 'past' ? L.clockPast : form.pair === 'invite' ? L.clockFriend : L.clockStranger,
      pairHint: form.pair === 'past' ? L.pairHintPast(form.pastName || (this.pastPartners()[0] || {}).name) : form.pair === 'invite' ? L.pairHintInvite : L.pairHintRandom,
      priceTag: freeAvail ? L.priceTagFree : L.priceTagPaid,
      priceTagClass: freeAvail ? 'tag-accent' : 'tag-neutral',
      newCta: freeAvail ? L.ctaFree : L.ctaPaid,
      submitNew: () => { if (this.state.nhResume) this.setState({ nhResume: false }); if (!(form.later || form.title.trim()) || (!form.with && form.pair === 'random')) return; const vw = this.state.view; if (!this.state.hasAccount && (vw.name === 'read' || vw.name === 'welcome' || vw.name === 'join')) { const dl = document.querySelector('[data-tms-newdlg]'); this.setState({ nhH: dl ? dl.offsetHeight : 0, nhSignup: false, nhBackAnim: false, nhShare: true, fdOn: true, fd: 'with', fdErr: false }); fdTrack('story_created', { pair: form.pair, title: form.title || '' }); return; } if (freeAvail) { if (!form.with && form.pair === 'invite') { const dl = document.querySelector('[data-tms-newdlg]'); this.setState({ freeSpent: true, nhH: dl ? dl.offsetHeight : 0, nhSignup: false, nhBackAnim: false, nhShare: true }); return; } this.setState({ freeSpent: true }); this.createStory(); this.toast(L.toastFree); } else this.setState({ dialog: 'pay', payFor: { kind: 'new' } }); },
      payItem: payFor && payFor.kind === 'rescue' ? L.payItemRescue(story.title) : payFor && payFor.kind === 'sub' ? L.payItemSub : payFor && payFor.kind === 'pass' ? L.payItemPass : L.payItemNew,
      payNote: payFor && payFor.kind === 'rescue' ? (story.isEnded ? L.payNoteReopen : L.payNoteWake) : payFor && payFor.kind === 'sub' ? L.payNoteSub : payFor && payFor.kind === 'pass' ? L.payNotePass : L.payNoteNew,
      payPrice: payFor && payFor.kind === 'sub' ? L.priceSub : L.price,
      payTitle: payFor && payFor.kind === 'sub' ? L.paySubTitle : L.pay10,
      pay: () => { const k = payFor && payFor.kind; if (k === 'rescue') this.rescue(payFor.id); else if (k === 'sub') { this.setState({ subscribed: true, dialog: null, payFor: null, view: { name: 'dash' } }); this.toast(L.toastSub); } else if (k === 'pass') { this.setState({ freeSpent: false, dialog: null, payFor: null, view: { name: 'dash' } }); this.toast(L.toastPass); } else { this.createStory(); this.toast(L.toastPaid); } },
      commitTitle: L.commitTitle,
      commitBody: (story.awaiting ? (story.isRandomPending ? L.commitBodyRandom : L.commitBodyAwait) : L.commitBody)(story.theirName || L.coauthorLower, story.perNext),
      colorBody: story.pending ? 'Pick any shade. Your co-author picks a different one when they join.' : 'Pick any shade except ' + story.theirName + '\u2019s. Two pens, two colors.',
      ...(() => { const pm = s && PALETTE.find(q => q.id === s.colors[meKey]); const pt = s && !story.pending && PALETTE.find(q => q.id === s.colors[themKey]); return { inkMineCss: pm ? pm.css : 'var(--color-text)', inkMineName: pm ? inkName(L, pm) : '', inkTheirsOn: !!pt, inkTheirsCss: pt ? pt.css : '', inkTheirsInitial: (story.theirName || '?').charAt(0).toUpperCase(), inkTheirsLabel: pt ? L.inkTheirs(story.theirName) : '' }; })(),
      swatches: s ? PALETTE.map(p => {
        const mine = s.colors[meKey] === p.id, taken = !story.pending && s.colors[themKey] === p.id;
        const cn = inkName(L, p);
        return { mine, initial: (story.theirName || '?').charAt(0).toUpperCase(), bg: p.css, hoverTf: taken ? 'none' : 'scale(1.1)', css: p.css, label: taken ? L.swatchTaken(story.theirName) : cn, taken, title: taken ? L.swatchTitle(story.theirName, cn) : cn, ring: mine ? 'inset 0 0 0 2px ' + p.css + ', inset 0 0 0 5px var(--color-bg)' : 'inset 0 0 0 0 transparent, inset 0 0 0 0 transparent', cursor: taken ? 'default' : 'pointer',
          pick: () => this.patch(id, st => { const colors = { ...st.colors, [meKey]: p.id }; if (st.partner.pending && colors[themKey] === p.id) colors[themKey] = PALETTE.find(q => q.id !== p.id).id; return { colors }; }) };
      }) : [],
      ...nv, ...bv,
      hasToast: !!toast, toast,
      arrivalOn: !!this.state.arrival,
      arrivalHead: this.state.vfArrGuest ? L.vfArrHead : L.arrivalHead(this.state.arrivalInfo ? this.state.arrivalInfo.name : ((this.state.acct || ACCT0).first || ME.name || '').split(' ')[0]),
      arrivalNoteText: this.state.vfArrGuest ? L.vfArrNote(this.state.vfGuestName) : this.state.vfArrNote ? L.arrivalNoteVF(periodLabel(this.state.vfPeriod || 7)) : this.state.arrivalInfo ? L.arrivalNoteJoin(this.state.arrivalInfo.from, this.state.arrivalInfo.g) : L.arrivalNote, arrivalOp: this.state.arrival === 'out' ? 0 : 1, arrivalTf: this.state.arrival === 'out' ? 'translateY(-6px)' : 'none',
      arrivalClose: () => { clearTimeout(this._arT1); clearTimeout(this._arT2); this.setState({ arrival: 'out' }); this._arT2 = setTimeout(() => this.setState(st => ({ arrival: null, arrivalSeen: true, vfArrNote: false, vfArrGuest: false })), 650); },
    };
  }
}

export default Component;
