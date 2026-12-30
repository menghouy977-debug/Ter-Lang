"use client";

import type { DailyPhoto, DailyAlbum } from "../../lib/dailyMemory";
import { isMoreMemoriesAlbum } from "../../lib/photos/destinations";
import { galleryJson } from "./galleryPrefetch";

export type DailyMemoryLedger = { photos: DailyPhoto[]; albums: DailyAlbum[]; events: { albums: string[] }[] };
export async function loadDailyMemoryLedger(fresh = false): Promise<DailyMemoryLedger> {
  const [photos, albums] = await Promise.all([
    galleryJson<{ photos?: DailyPhoto[] }>("/api/gallery/photos?offset=0", fresh),
    galleryJson<{ albums?: DailyAlbum[]; events?: { albums: string[] }[] }>("/api/gallery/albums", fresh),
  ]);
  if (!Array.isArray(photos.photos) || !Array.isArray(albums.albums)) throw Error("Public gallery unavailable");
  return { photos: photos.photos, albums: albums.albums.filter(a => a && !isMoreMemoriesAlbum(a)), events: Array.isArray(albums.events) ? albums.events : [] };
}