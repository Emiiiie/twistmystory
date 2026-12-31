// When the hourly job owes a story an e-mail. Pure function (no database), so it can be checked on its own.
// Times are in milliseconds. `d` is the story as saved (see supabase/schema.sql).
export const DAY = 864e5;

export type Due =
  | { kind: "reminder"; days: 1 | 2; key: string } // to the author who holds the pen
  | { kind: "resumed"; key: string } // the pause is over: to the author who holds the pen
  | { kind: "late"; key: string } // to the late author, and to the other one who may take the pen back
  | { kind: "nudge"; last: boolean; key: string } // nobody moved a week, then a month, after the deadline: to both
  | { kind: "claim"; last: boolean; key: string } // 48 hours to commit, then the last hours: to the late author
  | { kind: "settle" } // the 48 hours are over: the pen changes hands (settle_pen in supabase/pen.sql)
  | { kind: "won"; key: string } // it just did: to the author who now holds the pen
  | null;

const HOUR = 36e5;
export const LAST_HOURS = 6 * HOUR;

// The pen was asked for while the late author had a draft (same rule as penClaim() in components/app/logic.js).
export const penClaim = (d: any): { by: string; at: number; until: number } | null =>
  d && d.penClaim && d.status === "active" && !d.leftBy && d.penClaim.by !== d.turn && d.penClaim.for === d.deadline ? d.penClaim : null;

// Paused by the author who holds the pen (same rule as isPaused in components/app/logic.js). While a story is paused,
// its deadline is already the one it will have after the pause, so it resumes by itself.
export const isPaused = (d: any, now: number): boolean =>
  !!d.pause && !d.pause.resumedAt && d.status === "active" && !d.leftBy && d.pause.by === d.turn && now < d.pause.until && d.pause.until < d.deadline;

export function dueFor(d: any, now: number): Due {
  if (!d || !d.deadline || d.leftBy || (d.partner && (d.partner.invited || d.partner.declined))) return null;
  if (d.status !== "active") return null;
  const periodDays = Number(d.period) || 7, key = String(d.deadline);
  const claim = penClaim(d);
  if (claim) {
    if (now >= claim.until) return { kind: "settle" };
    return { kind: "claim", last: now >= claim.until - LAST_HOURS, key: String(claim.at) };
  }
  const chapters: any[] = Array.isArray(d.chapters) ? d.chapters : [];
  if (d.penWonAt && now >= d.penWonAt && now < d.penWonAt + DAY && !chapters.some((c) => c && c.at > d.penWonAt)) return { kind: "won", key: String(d.penWonAt) };
  if (isPaused(d, now)) return null;
  // The pause has just ended by itself: one e-mail with the new deadline.
  const over = d.pause && !d.pause.resumedAt && d.pause.by === d.turn && now >= d.pause.until ? d.pause : null;
  if (over && now < over.until + DAY && now < d.deadline) return { kind: "resumed", key: String(over.at) };
  // Before the deadline: 2 days before, 1 day before for 3-day turns.
  const days = periodDays <= 3 ? 1 : 2;
  if (now < d.deadline) {
    // The "pause is over" e-mail went out less than a day before the reminder would: no need for both.
    if (over && over.until > d.deadline - (days + 1) * DAY) return null;
    return now >= d.deadline - days * DAY ? { kind: "reminder", days, key } : null;
  }
  // After it: at once, a week later, a month later, then nothing more.
  const since = now - d.deadline;
  if (since < 7 * DAY) return { kind: "late", key };
  if (since < 30 * DAY) return { kind: "nudge", last: false, key };
  return since < 45 * DAY ? { kind: "nudge", last: true, key } : null;
}
