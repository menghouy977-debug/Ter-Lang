import "server-only";
import { isMoreMemoriesAlbum } from "../photos/destinations";

import { requireAdmin } from "../supabase/admin";
import type { MemoryAlbum, PhotoVisibility } from "../supabase/database.types";

export type AdminAlbumView = MemoryAlbum & {
  photoCount: number;
  coverPhotoTitle: string | null;
};

export type AdminAlbumOption = Pick<
  MemoryAlbum,
  "id" | "name" | "slug" | "visibility"
>;

export type AdminAlbumPhoto = {
  id: string;
  album_id: string;
  memory_date?: string|null;
  title: string;
  visibility: PhotoVisibility;
  status: "pending" | "ready";
};

export async function listAdminAlbums() {
  const { supabase } = await requireAdmin();
  const [albumResult, photoResult] = await Promise.all([
    supabase
      .from("memory_albums")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("memory_photos")
      .select("id, album_id, title, visibility, status, memory_date"),
  ]);

  const error = albumResult.error ?? photoResult.error;
  if (error) {
    throw new Error("Unable to load album management data.", { cause: error });
  }
  if (!albumResult.data || !photoResult.data) {
    throw new Error("Album management data was unexpectedly empty.");
  }

  const photoById = new Map(photoResult.data.map((photo) => [photo.id, photo]));
  const counts = new Map<string, number>();
  for (const photo of photoResult.data) {
    counts.set(photo.album_id, (counts.get(photo.album_id) ?? 0) + 1);
  }

  return {
    albums: albumResult.data.filter(album=>!isMoreMemoriesAlbum(album)).map((album) => ({
      ...album,
      photoCount: counts.get(album.id) ?? 0,
      coverPhotoTitle: album.cover_photo_id
        ? photoById.get(album.cover_photo_id)?.title ?? null
        : null,
    })),
    photos: photoResult.data,
  } satisfies { albums: AdminAlbumView[]; photos: AdminAlbumPhoto[] };
}

export async function listAlbumOptions(): Promise<AdminAlbumOption[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("memory_albums")
    .select("id, name, slug, visibility")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error("Unable to load photo album options.", { cause: error });
  }
  return data;
}
