"use server";
import { requireAdmin } from "../../lib/supabase/admin";
import { listAlbumOptions } from "../../lib/albums/admin";
import { writeEvents } from "../../lib/albums/eventStore";
import { validateEvents, type GalleryEvent } from "../../lib/albums/events";
import { revalidatePath } from "next/cache";

export async function saveEvents(input: GalleryEvent[]) {
  await requireAdmin();
  try {
    const events = validateEvents(input);
    const ids = new Set((await listAlbumOptions()).map((album) => album.id));
    if (events.some((e) => e.albums.some((id) => !ids.has(id)))) return false;
    await writeEvents(events);
  } catch {
    return false;
  }
  revalidatePath("/admin/events");
  revalidatePath("/gallery");
  return true;
}
