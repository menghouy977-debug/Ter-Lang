export function validMemoryDate(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value < "0001-01-01"
  )
    return false;
  const time = Date.parse(value + "T00:00:00Z");
  return (
    Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
  );
}
export type Suggestion = { date: string; source: "camera" | "name" };
export function suggestDate(
  original: unknown,
  name: string,
): Suggestion | null {
  const camera =
    typeof original === "string"
      ? original.match(/^(\d{4}):(\d\d):(\d\d)(?: |$)/)
      : null;
  const capture = camera?.slice(1).join("-");
  if (validMemoryDate(capture)) return { date: capture, source: "camera" };
  const matches = Array.from(
    name.matchAll(/(?:^|\D)((?:19|20)\d{2})[-_]?([01]\d)[-_]?([0-3]\d)(?!\d)/g),
  );
  const date = matches[0]?.slice(1).join("-");
  return matches.length === 1 && validMemoryDate(date)
    ? { date, source: "name" }
    : null;
}
export async function photoSuggestion(blob: Blob, name: string) {
  const { parse } = await import("exifr");
  const metadata = await parse(await blob.arrayBuffer(), {
    pick: ["DateTimeOriginal"],
    reviveValues: false,
  }).catch(() => null);
  return suggestDate(metadata?.DateTimeOriginal, name);
}
