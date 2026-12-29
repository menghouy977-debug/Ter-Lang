import {focusPoints} from "../focus";
import "server-only";

import { requireAdmin } from "../supabase/admin";
import type { MemoryPhoto } from "../supabase/database.types";

export type AdminPhotoView = Omit<MemoryPhoto, "storage_path"> & {
  focus?:[number,number];imageUrl: string | null;
};

export async function listAdminPhotos(): Promise<AdminPhotoView[]> {
  const { supabase } = await requireAdmin();
  const [{ data, error }, focus] = await Promise.all([supabase
    .from("memory_photos")
    .select(
      "id, title, description, memory_date, category, album_id, visibility, content_type, file_size, status, created_by, created_at, updated_at",
    )
    .order("created_at", { ascending: false }), focusPoints()]);

  if (error) {
    throw new Error("Unable to load photo records.", { cause: error });
  }

  return data.map((photo) => ({
    ...photo,focus:focus[photo.id],
    imageUrl:
      photo.status === "ready" ? `/api/admin/photos/${photo.id}/image` : null,
  }));
}

export async function getAdminPhotoCounts() {
  const { supabase } = await requireAdmin();
  const [totalResult, publicResult, privateResult] = await Promise.all([
    supabase
      .from("memory_photos")
      .select("id", { count: "exact", head: true })
      .eq("status", "ready"),
    supabase
      .from("memory_photos")
      .select("id", { count: "exact", head: true })
      .eq("status", "ready")
      .eq("visibility", "public"),
    supabase
      .from("memory_photos")
      .select("id", { count: "exact", head: true })
      .eq("status", "ready")
      .eq("visibility", "private"),
  ]);

  const error = totalResult.error ?? publicResult.error ?? privateResult.error;
  if (error) {
    throw new Error("Unable to load photo totals.", { cause: error });
  }

  return {
    total: totalResult.count ?? 0,
    public: publicResult.count ?? 0,
    private: privateResult.count ?? 0,
  };
}
