"use client";

// Only the two public, unfiltered gallery lists. Keep results in memory for
// a short time, never in localStorage; don't keep failed requests.
type Entry = { until: number; value: Promise<unknown> };
const lists = new Map<string, Entry>();
const endpoints = ["/api/gallery/albums", "/api/gallery/photos?offset=0"] as const;
export async function galleryJson<T>(url: string): Promise<T> {
  const isList = endpoints.some((path) => path === url) || /^\/api\/gallery\/albums\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(url);
  for (const [key, entry] of lists) if (entry.until <= Date.now()) lists.delete(key);
  const existing = lists.get(url);
  if (isList && existing && existing.until > Date.now()) return existing.value as Promise<T>;
  const value = fetch(url, { cache: "no-store" }).then(async (response) => {
    if (!response.ok) throw new Error("Unable to load gallery.");
    return response.json() as Promise<T>;
  });
  if (isList) {
    const entry = { until: Date.now() + 30_000, value };
    if (lists.size >= 40) lists.delete(lists.keys().next().value!);
    lists.set(url, entry);
    void value.catch(() => { if (lists.get(url) === entry) lists.delete(url); });
  }
  return value;
}
export function prefetchGallery() {
  if (typeof window === "undefined" || document.visibilityState !== "visible") return;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "")) return;
  void Promise.allSettled(endpoints.map((url) => galleryJson(url)));
}

export function prefetchAlbum(slug: string) {
  if (typeof window === "undefined" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return;
  void galleryJson("/api/gallery/albums/" + encodeURIComponent(slug)).catch(() => {});
}
const imageRequests = new Map<string, number>();
let activeImages = 0;
export function prefetchPhotoDetail(src: string) {
  if (typeof window === "undefined" || !/^\/api\/gallery\/photos\/[a-f0-9-]{36}\/image$/.test(src)) return;
  for (const [key, until] of imageRequests) if (until <= Date.now()) imageRequests.delete(key);
  if (activeImages >= 3 || imageRequests.has(src)) return;
  const image = new window.Image();
  activeImages++;
  imageRequests.set(src, Date.now() + 60_000);
  const release = () => { activeImages = Math.max(0, activeImages - 1); };
  image.onload = release;
  image.onerror = () => { imageRequests.delete(src); release(); };
  image.src = src + "?thumb=1&w=1600";
}