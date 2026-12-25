export const occasions = [
  [
    "new-year",
    "Happy New Year",
    "សួស្តីឆ្នាំថ្មី",
    "🎆",
    "✨",
    "🎉",
    "#734094",
  ],
  ["chinese", "Chinese New Year", "ចូលឆ្នាំចិន", "🧧", "🏮", "✨", "#ab242d"],
  ["khmer", "Khmer New Year", "ចូលឆ្នាំខ្មែរ", "💦", "🌼", "🏺", "#146e85"],
  ["pchum", "Pchum Ben", "បុណ្យភ្ជុំបិណ្ឌ", "🪷", "🕯️", "✨", "#865133"],
  ["halloween", "Halloween", "បុណ្យហាឡូវីន", "🎃", "🦇", "🌙", "#85391c"],
  ["water", "Water Festival", "បុណ្យអុំទូក", "🛶", "🌊", "🌕", "#14558d"],
  ["christmas", "Christmas", "បុណ្យណូអែល", "🎄", "❄️", "🎁", "#17614e"],
  ["pagoda", "Pagoda", "វត្តអារាម", "🛕", "🪷", "✨", "#866026"],
  ["trip", "Trip", "ដំណើរកម្សាន្ត", "✈️", "☁️", "🧳", "#206583"],
  ["engagement", "Engagement", "ពិធីភ្ជាប់ពាក្យ", "💍", "💕", "✨", "#994664"],
  ["wedding", "Wedding", "អាពាហ៍ពិពាហ៍", "💒", "🕊️", "🌸", "#975373"],
] as const;

export type GalleryEvent = {
  id: string;
  en: string;
  km: string;
  emoji: string;
  date?: string;
  location?: string;
  albums: string[];
};
export function starterEvents(): GalleryEvent[] {
  return occasions.map(([id, en, km, emoji]) => ({
    id,
    en,
    km,
    emoji,
    albums: [],
  }));
}
export function moveTo<T>(items: T[], from: number, to: number) {
  const copy = [...items];
  if (from >= 0 && to >= 0 && from < copy.length && to < copy.length)
    copy.splice(to, 0, ...copy.splice(from, 1));
  return copy;
}
export function assignAlbum(
  events: GalleryEvent[],
  album: string,
  target: string,
) {
  return events.map((event) => {
    const albums = event.albums.filter((id) => id !== album);
    if (event.id === target) albums.push(album);
    return { ...event, albums };
  });
}
export function validateEvents(input: unknown): GalleryEvent[] {
  if (
    !Array.isArray(input) ||
    input.length > 60 ||
    input.length < occasions.length
  )
    throw Error("Invalid list");
  const seen = new Set<string>(),
    assigned = new Set<string>();
  const clean = (s: unknown, max: number) => {
    if (typeof s !== "string" || !s.trim() || s.length > max)
      throw Error("Invalid text");
    return s.trim();
  };
  const events = input.map((row) => {
    const id = clean(row.id, 48);
    if (!/^[a-z0-9-]+$/.test(id) || seen.has(id) || !Array.isArray(row.albums))
      throw Error("Invalid event");
    seen.add(id);
    const albums = row.albums.map((v: unknown) => {
      const album = clean(v, 36);
      if (!/^[0-9a-f-]{36}$/.test(album) || assigned.has(album))
        throw Error("Invalid album");
      assigned.add(album);
      return album;
    });
    if (
      row.date &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(row.date) ||
        new Date(row.date).toISOString().slice(0, 10) !== row.date)
    )
      throw Error("Invalid date");
    return {
      ...(row.date ? { date: clean(row.date, 10) } : {}),
      ...(row.location?.trim() ? { location: clean(row.location, 120) } : {}),
      id,
      en: clean(row.en, 80),
      km: clean(row.km, 80),
      emoji: clean(row.emoji, 16),
      albums,
    };
  });
  if (occasions.some(([id]) => !seen.has(id))) throw Error("Missing preset");
  return events;
}
// Filter before serializing so public clients never receive private album IDs.
export function restrictEvents(
  events: GalleryEvent[],
  albums: { id: string }[],
) {
  const allowed = new Set(albums.map((a) => a.id));
  return events.map((e) => ({
    ...e,
    albums: e.albums.filter((id) => allowed.has(id)),
  }));
}
