export type NewYearMoment =
  | { phase: "countdown"; year: number; hours: number; minutes: number; seconds: number }
  | { phase: "celebration"; year: number };

const CAMBODIA_OFFSET_MS = 7 * 60 * 60 * 1000;

export function isNewYearDay(day: string | null | undefined): boolean {
  return typeof day === "string" && /^\d{4}-(12-31|01-01)$/.test(day);
}

/** Date boundaries follow Cambodian civil time, regardless of visitor timezone. */
export function newYearMoment(now: number): NewYearMoment | null {
  if (!Number.isFinite(now)) return null;
  const local = new Date(now + CAMBODIA_OFFSET_MS);
  const year = local.getUTCFullYear();
  const month = local.getUTCMonth();
  const day = local.getUTCDate();
  if (month === 0 && day === 1) return { phase: "celebration", year };
  if (month !== 11 || day !== 31) return null;
  const target = Date.UTC(year + 1, 0, 1) - CAMBODIA_OFFSET_MS;
  const remaining = Math.max(0, Math.ceil((target - now) / 1000));
  return {
    phase: "countdown", year: year + 1,
    hours: Math.floor(remaining / 3600),
    minutes: Math.floor(remaining / 60) % 60,
    seconds: remaining % 60,
  };
}
