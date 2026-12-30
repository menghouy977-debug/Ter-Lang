"use client";

// Only the two public, unfiltered gallery lists. Keep results in memory for
// a short time, never in localStorage; don't keep failed requests.
type Entry = { until: number; value: Promise<unknown> };
const lists = new Map<string, Entry>();
const endpoints = ["/api/gallery/albums", "/api/gallery/photos?offset=0"] as const;
export class GalleryRequestError extends Error {
  status: number | null;
  constructor(status: number | null, message = "Unable to load gallery.") {
    super(message);
    this.name = "GalleryRequestError";
    this.status = status;
  }
}

export function isGalleryNotFound(error: unknown) {
  return error instanceof GalleryRequestError && (error.status === 404 || error.status === 403);
}

// A brief transient failure gets one automatic retry. A hard deadline covers
// both attempts, so a slow connection never leaves the gallery stuck spinning.
export async function fetchGalleryData<T>(url: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    for (let attempt = 0; ; attempt++) {
      try {
        const response = await fetch(url, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new GalleryRequestError(response.status);
        return await response.json() as T;
      } catch (error) {
        if (controller.signal.aborted) throw new GalleryRequestError(null, "Gallery request timed out.");
        const transient = error instanceof TypeError ||
          (error instanceof GalleryRequestError && [408, 500, 502, 503, 504].includes(error.status ?? 0));
        if (attempt > 0 || !transient) throw error;
        await new Promise<void>(resolve => setTimeout(resolve, 350));
      }
    }
  } finally { clearTimeout(timeout); }
}

export async function galleryJson<T>(url: string, fresh = false): Promise<T> {
  const isList = endpoints.some((path) => path === url) || /^\/api\/gallery\/albums\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(url);
  for (const [key, entry] of lists) if (entry.until <= Date.now()) lists.delete(key);
  const existing = lists.get(url);
  if (isList && !fresh && existing && existing.until > Date.now()) return existing.value as Promise<T>;
  const value = fetchGalleryData<T>(url);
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
  if (typeof window === "undefined" || document.visibilityState !== "visible" || !/^\/api\/gallery\/photos\/[a-f0-9-]{36}\/image$/.test(src)) return;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "")) return;
  for (const [key, until] of imageRequests) if (until <= Date.now()) imageRequests.delete(key);
  if (activeImages >= 3 || imageRequests.has(src)) return;
  const image = new window.Image();
  activeImages++;
  imageRequests.set(src, Date.now() + 60_000);
  let settled = false;
  const release = (success: boolean) => {
    if (settled) return;
    settled = true;
    clearTimeout(deadline);
    image.onload = null;
    image.onerror = null;
    activeImages--;
    if (!success) imageRequests.delete(src);
  };
  const deadline = setTimeout(() => {
    release(false);
    // Stop speculative work when it takes too long; actual viewers may still load independently.
    image.removeAttribute("src");
  }, 8000);
  image.onload = () => release(true);
  image.onerror = () => release(false);
  image.src = src + "?thumb=1&w=1600";
}