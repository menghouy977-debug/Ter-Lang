export type Letter = { day: string; en: string; km: string };
export function validDay(day: string) {
  return (
    typeof day === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day
  );
}
export function released(items: Letter[], today: string) {
  return items
    .filter((l) => validDay(l.day) && l.day <= today)
    .map(({ day, en, km }) => ({ day, en, km }));
}
export function canPurge(at: string, now: number) {
  return now - Date.parse(at) >= 30 * 86400000;
}
