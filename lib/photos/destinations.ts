// A reserved storage album allows standalone photos without changing the database schema.
// Its ID and slug are stable and must never be reused by ordinary albums.
export const MORE_MEMORIES_ALBUM_ID = "1dc8d7b6-8d50-4c3a-92ad-79f6b0ce69c5";
export const MORE_MEMORIES_ALBUM_SLUG = "more-memories-feed";
export const MORE_MEMORIES_ALBUM_NAME = "More memories";
export function isMoreMemoriesAlbum(album: {id?: string; slug?: string}): boolean {
  return album.id === MORE_MEMORIES_ALBUM_ID || album.slug === MORE_MEMORIES_ALBUM_SLUG;
}

type DestinationLookup = { data: {slug:string;visibility:string} | null; error: unknown };
export async function ensureStandaloneDestination(
  lookup: () => PromiseLike<DestinationLookup>,
  create: () => PromiseLike<{error: {code?: string} | null}>,
): Promise<boolean> {
  const valid = (album: DestinationLookup["data"]) =>
    album?.slug === MORE_MEMORIES_ALBUM_SLUG && album.visibility === "public";
  const existing = await lookup();
  if (existing.error) return false;
  if (existing.data) return valid(existing.data);
  const result = await create();
  if (!result.error) return true;
  if (result.error.code !== "23505") return false;
  const concurrent = await lookup();
  return !concurrent.error && valid(concurrent.data);
}
// Standalone photos have no public album-detail page.
export function memoryGalleryHref(photo: { albumId?: string; albumSlug: string }): string {
  return !photo.albumSlug || isMoreMemoriesAlbum({ id: photo.albumId, slug: photo.albumSlug })
    ? "/gallery#gallery-memories"
    : "/gallery/albums?slug=" + encodeURIComponent(photo.albumSlug);
}
