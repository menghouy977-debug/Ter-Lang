"use client";

import { useEffect, useState } from "react";
import type { PhotoCategory } from "../../lib/supabase/database.types";

export type PublicMemoryPhoto = {
  id: string;
  title: string;
  description: string;
  memoryDate: string | null;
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
        const response = await fetch("/api/gallery/photos", {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("Unable to load published photos.");
        }

        const payload = (await response.json()) as {
          photos?: PublicMemoryPhoto[];
        };
        if (!Array.isArray(payload.photos)) {
          throw new Error("The published photo response was invalid.");
        }

        if (active) {
          setState({ photos: payload.photos, loading: false, error: false });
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
  }, []);

  return {
    ...state,
    photos: category
      ? state.photos.filter((photo) => photo.category === category)
      : state.photos,
  };
}
