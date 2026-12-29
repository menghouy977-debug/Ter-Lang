export function filmstripIndices(index: number, total: number, limit = 5): number[] {
  if (!Number.isInteger(total) || total <= 0 || !Number.isFinite(index) || !Number.isInteger(limit) || limit <= 0) return [];
  const current = ((Math.trunc(index) % total) + total) % total;
  const count = Math.min(limit, total);
  const start = Math.max(0, Math.min(current - Math.floor(count / 2), total - count));
  return Array.from({ length: count }, (_, i) => start + i);
}

export function filmstripSource(photo: { src: string; previewSrc?: string }): string {
  // Reuse the exact list thumbnail instead of downloading extra full-size photos.
  return /^\/api\/gallery\/photos\/[a-f0-9-]{36}\/image$/.test(photo.src)
    ? photo.previewSrc ?? photo.src + "?thumb=1"
    : photo.src;
}