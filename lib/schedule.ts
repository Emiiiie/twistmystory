// When the hourly job owes a story an e-mail. Pure function (no database), so it can be checked on its own.
// Times are in milliseconds. `d` is the story as saved (see supabase/schema.sql).
export const DAY = 864e5;

export type Due =
  | { kind: "reminder"; days: 1 | 2; key: string } // to the author who holds the pen
  | { kind: "late"; key: string } // "time's up" to the late author + "your call" to the other
  | { kind: "asleep"; key: string } // to both authors
  | null;

// Extra time given by the other author: half a turn, at least one day (same rule as the app's "leave more time").
export const extraTime = (periodDays: number) => Math.max(DAY, Math.floor(periodDays / 2) * DAY);

export function dueFor(d: any, now: number): Due {
  if (!d || !d.deadline || d.leftBy || (d.partner && (d.partner.invited || d.partner.declined))) return null;
  const periodDays = Number(d.period) || 7, period = periodDays * DAY, key = String(d.deadline);
  // Nobody wrote for a whole turn after the deadline, or the story was put to sleep.
  if (d.status === "asleep" || (d.status === "active" && now >= d.deadline + period)) return { kind: "asleep", key };
  if (d.status !== "active") return null;
  // Before the deadline: 2 days before, 1 day before for 3-day turns. None after extra time was given
  // (the "more time" e-mail already says the new deadline).
  const days = periodDays <= 3 ? 1 : 2;
  if (now < d.deadline) {
    const extended = !!d.timeGivenAt && d.deadline - d.timeGivenAt <= extraTime(periodDays) + 60 * 1000;
    return now >= d.deadline - days * DAY && !extended ? { kind: "reminder", days, key } : null;
  }
  return { kind: "late", key };
}
