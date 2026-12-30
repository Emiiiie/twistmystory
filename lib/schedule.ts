// When the hourly job owes a story an e-mail. Pure function (no database), so it can be checked on its own.
// Times are in milliseconds. `d` is the story as saved (see supabase/schema.sql).
export const DAY = 864e5;

export type Due =
  | { kind: "reminder"; days: 1 | 2; key: string } // to the author who holds the pen
  | { kind: "resumed"; key: string } // the pause is over: to the author who holds the pen
  | { kind: "late"; key: string } // "time's up" to the late author + "your call" to the other
  | { kind: "asleep"; key: string } // to both authors
  | null;

// Extra time given by the other author: half a turn, at least one day (same rule as the app's "leave more time").
export const extraTime = (periodDays: number) => Math.max(DAY, Math.floor(periodDays / 2) * DAY);

// Paused by the author who holds the pen (same rule as isPaused in components/app/logic.js). While a story is paused,
// its deadline is already the one it will have after the pause, so it resumes by itself.
export const isPaused = (d: any, now: number): boolean =>
  !!d.pause && !d.pause.resumedAt && d.status === "active" && !d.leftBy && d.pause.by === d.turn && now < d.pause.until && d.pause.until < d.deadline;

export function dueFor(d: any, now: number): Due {
  if (!d || !d.deadline || d.leftBy || (d.partner && (d.partner.invited || d.partner.declined))) return null;
  const periodDays = Number(d.period) || 7, period = periodDays * DAY, key = String(d.deadline);
  // Nobody wrote for a whole turn after the deadline, or the story was put to sleep.
  if (d.status === "asleep" || (d.status === "active" && now >= d.deadline + period)) return { kind: "asleep", key };
  if (d.status !== "active") return null;
  if (isPaused(d, now)) return null;
  // The pause has just ended by itself: one e-mail with the new deadline.
  const over = d.pause && !d.pause.resumedAt && d.pause.by === d.turn && now >= d.pause.until ? d.pause : null;
  if (over && now < over.until + DAY && now < d.deadline) return { kind: "resumed", key: String(over.at) };
  // Before the deadline: 2 days before, 1 day before for 3-day turns. None after extra time was given
  // (the "more time" e-mail already says the new deadline).
  const days = periodDays <= 3 ? 1 : 2;
  if (now < d.deadline) {
    // The "pause is over" e-mail went out less than a day before the reminder would: no need for both.
    if (over && over.until > d.deadline - (days + 1) * DAY) return null;
    const extended = !!d.timeGivenAt && d.deadline - d.timeGivenAt <= extraTime(periodDays) + 60 * 1000;
    return now >= d.deadline - days * DAY && !extended ? { kind: "reminder", days, key } : null;
  }
  return { kind: "late", key };
}
