// Match public metadata already delivered by the gallery API. No additional requests.
export function normalizeGalleryQuery(value: string): string {
  return value.normalize("NFC").trim().toLocaleLowerCase().replace(/\s+/g, " ");
}
export function matchesGalleryText(query: string, ...fields: (string | null | undefined)[]): boolean {
  return normalizeGalleryQuery(fields.filter(Boolean).join(" ")).includes(normalizeGalleryQuery(query));
}
type SearchablePhoto = { albumSlug: string; title: string; description: string; category: string; memoryDate: string | null };
export function matchingAlbumPhotoCounts(photos: readonly SearchablePhoto[], query: string): Map<string, number> {
  const matches = new Map<string, number>();
  if (!normalizeGalleryQuery(query)) return matches;
  for (const photo of photos) {
    if (photo.albumSlug && matchesGalleryText(query, photo.title, photo.description, photo.category, photo.memoryDate)) {
      matches.set(photo.albumSlug, (matches.get(photo.albumSlug) ?? 0) + 1);
    }
  }
  return matches;
}

export function galleryAlbumHref(slug: string, query: string, hasMatchingPhoto: boolean): string {
  const base = "/gallery/albums?slug=" + encodeURIComponent(slug);
  return hasMatchingPhoto && query.trim() ? base + "&q=" + encodeURIComponent(query.trim()) : base;
}
