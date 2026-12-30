export type DailyPhoto = {
  id: string; src: string; title: string; description: string;
  albumId?: string; albumSlug?: string | null; memoryDate: string | null;
  focus?: [number, number];
};
export type DailyAlbum = { id: string; slug: string; name: string };
type DailyEvent = { albums: string[] };

const localDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Phnom_Penh", year: "numeric", month: "2-digit", day: "2-digit",
});
export function cambodiaMemoryDay(now = new Date()): string {
  const pieces = localDay.formatToParts(now);
  const get = (type: string) => pieces.find(p => p.type === type)?.value ?? "";
  return [get("year"), get("month"), get("day")].join("-");
}
/** Cambodia's current civil timezone is UTC+07:00, without daylight saving. */
export function millisecondsUntilCambodiaMidnight(now = new Date()): number {
  const dayMs = 86_400_000;
  const localMs = now.getTime() + 7 * 3_600_000;
  return dayMs - ((localMs % dayMs + dayMs) % dayMs);
}

export function isMemoryDate(date: unknown): date is string {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + "T00:00:00Z");
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
}
export function eligibleDailyMemories(photos: readonly DailyPhoto[], albums: readonly DailyAlbum[], events: readonly DailyEvent[]) {

  // Mirror the default gallery: when curated events exist, only their assigned
  // albums are shown. Never use a private, unassigned or unknown album here.
  const assigned = new Set(events.flatMap(event => Array.isArray(event.albums) ? event.albums : []));
  const visible = new Map(albums.filter(album => album && typeof album.id === "string" &&
    typeof album.slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(album.slug) &&
    typeof album.name === "string" && album.name.trim() && (!events.length || assigned.has(album.id))
  ).map(album => [album.id, album]));
  const candidates = new Map<string, { photo: DailyPhoto; album: DailyAlbum }>();
  for (const photo of photos) {
    if (!photo || typeof photo.id !== "string" ||
        !/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(photo.id) ||
        photo.src !== "/api/gallery/photos/" + photo.id + "/image" ||
        typeof photo.title !== "string" || !photo.title.trim() || typeof photo.description !== "string") continue;
    const album = visible.get(photo.albumId ?? "");
    if (!album || album.slug !== photo.albumSlug) continue;
    candidates.set(photo.id, { photo, album });
  }
  return [...candidates.values()].sort((a,b) => a.photo.id.localeCompare(b.photo.id));
}
export function selectDailyMemory(photos: readonly DailyPhoto[], albums: readonly DailyAlbum[], events: readonly DailyEvent[], day: string, pinnedId = "") {
  if (!isMemoryDate(day)) return null;
  const ordered = eligibleDailyMemories(photos, albums, events);
  // A pinned image is still allowed only while it belongs to a visible public album.
  const pinned = ordered.find(item => item.photo.id === pinnedId);
  if (pinned) return { ...pinned, pinned: true };
  if (!ordered.length) return null;
  const index = Math.floor(new Date(day + "T00:00:00Z").getTime() / 86400000);
  return { ...ordered[((index % ordered.length) + ordered.length) % ordered.length], pinned: false };
}