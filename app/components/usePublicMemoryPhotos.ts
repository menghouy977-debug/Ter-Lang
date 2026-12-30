"use client";

import { useEffect, useState } from "react";
import { galleryJson } from "./galleryPrefetch";
import { isMoreMemoriesAlbum } from "../../lib/photos/destinations";
import type { PhotoCategory } from "../../lib/supabase/database.types";

export type PublicMemoryPhoto = {
  id: string;
  focus?:[number,number];title: string;
  description: string;
  memoryDate: string | null;
  albumId?: string;
  albumName: string;
  albumSlug: string;
  category: PhotoCategory;
  src: string;
};

type PublicPhotosState = {
  photos: PublicMemoryPhoto[];
  loading: boolean;
  error: boolean;
};

export function usePublicMemoryPhotos(category?: PhotoCategory) {
  const [state, setState] = useState<PublicPhotosState>({
    photos: [],
    loading: true,
    error: false,
  });

  const [attempt, setAttempt] = useState(0);
  function retry() {
    setState(previous => ({ ...previous, loading: true, error: false }));
    setAttempt(n => n + 1);
  }
  useEffect(() => {
    let active = true;

    async function loadPhotos() {
      try {
        const photos = new Map<string, PublicMemoryPhoto>();
        for (let offset = 0; active; offset += 100) {
          const payload = await galleryJson<{
            photos?: PublicMemoryPhoto[];
            more?: boolean;
          }>("/api/gallery/photos?offset=" + offset + (category ? "&category=" + category : ""), attempt > 0);
          if (!Array.isArray(payload.photos)) {
            throw new Error("The published photo response was invalid.");
          }

          for (const p of payload.photos) photos.set(p.id, p);
          if (active) setState({ photos: Array.from(photos.values()), loading: !!payload.more, error: false });
          if (!payload.more || payload.photos.length === 0) break;
        }
        if (active) {
          setState({
            photos: Array.from(photos.values()),
            loading: false,
            error: false,
          });
        }
      } catch {
        if (active) {
          setState((previous) => ({ ...previous, loading: false, error: true }));
        }
      }
    }

    void loadPhotos();
    return () => {
      active = false;
    };
  }, [category, attempt]);

  return {
    ...state,
    retry,
    photos: category
      ? state.photos.filter((photo) => photo.category === category && !isMoreMemoriesAlbum({ id: photo.albumId, slug: photo.albumSlug }))
      : state.photos,
  };
}
