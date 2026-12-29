// Never construct a photo from a browser-stored favorite. Only current public metadata is eligible.
export function publicFavoritePhotos<T extends { src: string }>(publicPhotos: readonly T[], saved: ReadonlySet<string>): T[] {
  return publicPhotos.filter(photo => saved.has(photo.src));
}
