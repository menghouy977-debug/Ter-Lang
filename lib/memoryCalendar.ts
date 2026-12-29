// Calendar dates are stored as ISO dates, never converted to local midnight.
export function memoryCalendarDates(values: readonly (string | null)[]) {
  const counts = new Map<string, number>();
  const months = new Map<string, number>();
  for (const value of values) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) continue;
    const date = new Date(value);
    if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0,10) !== value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
    const month = value.slice(0,7);
    months.set(month, (months.get(month) ?? 0) + 1);
  }
  return { counts, months, periods: [...months.keys()].sort().reverse() };
}
export function memoryMonthGrid(period: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) return { firstWeekday: 0, dates: [] };
  const first = new Date(period + "-01T00:00:00Z");
  const next = new Date(first);
  next.setUTCMonth(next.getUTCMonth()+1);
  const length = Math.round((next.valueOf()-first.valueOf())/86400000);
  return { firstWeekday: first.getUTCDay(), dates: Array.from({length},(_,i)=>period+"-"+String(i+1).padStart(2,"0")) };
}
const khmerMonths = ["មករា","កុម្ភៈ","មីនា","មេសា","ឧសភា","មិថុនា","កក្កដា","សីហា","កញ្ញា","តុលា","វិច្ឆិកា","ធ្នូ"];
export const memoryWeekdays = { en: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], km: ["អា","ច","អ","ព","ព្រ","សុ","ស"] };
export function formatMemoryCalendarDate(date: string, en: boolean, monthOnly = false) {
  const value = new Date(date.length===7 ? date+"-01" : date);
  if (!Number.isFinite(value.valueOf())) return date;
  if (!en) return (monthOnly ? "" : value.getUTCDate()+" ") + khmerMonths[value.getUTCMonth()] + " " + value.getUTCFullYear();
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", year: "numeric", month: "long", ...(monthOnly ? {} : { day: "numeric" }) }).format(value);
}
