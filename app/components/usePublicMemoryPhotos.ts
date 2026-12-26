"use client";

import { useEffect, useState } from "react";
import type { PhotoCategory } from "../../lib/supabase/database.types";

export type PublicMemoryPhoto = {
  id: string;
  focus?:[number,number];title: string;
  description: string;
  memoryDate: string | null;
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

  useEffect(() => {
    let active = true;

    async function loadPhotos() {
      try {
        const photos = new Map<string, PublicMemoryPhoto>();
        for (let offset = 0; active; offset += 100) {
          const response = await fetch(
            "/api/gallery/photos?offset=" +
              offset +
              (category ? "&category=" + category : ""),
            {
              cache: "no-store",
            },
          );
          if (!response.ok) {
            throw new Error("Unable to load published photos.");
          }

          const payload = (await response.json()) as {
            photos?: PublicMemoryPhoto[];
            more?: boolean;
          };
          if (!Array.isArray(payload.photos)) {
            throw new Error("The published photo response was invalid.");
          }

          for (const p of payload.photos) photos.set(p.id, p);
          if (!payload.more) break;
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
          setState({ photos: [], loading: false, error: true });
        }
      }
    }

    void loadPhotos();
    return () => {
      active = false;
    };
  }, [category]);

  return {
    ...state,
    photos: category
      ? state.photos.filter((photo) => photo.category === category)
      : state.photos,
  };
}
