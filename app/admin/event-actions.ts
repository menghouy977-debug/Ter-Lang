"use server";
import { isMoreMemoriesAlbum } from "../../lib/photos/destinations";
import { requireAdmin } from "../../lib/supabase/admin";
import { listAlbumOptions } from "../../lib/albums/admin";
import { writeEvents } from "../../lib/albums/eventStore";
import { validateEvents, type GalleryEvent } from "../../lib/albums/events";
import { revalidatePath } from "next/cache";

export async function saveEvents(input: GalleryEvent[]) {
  await requireAdmin();
  try {
    const events = validateEvents(input);
    const ids = new Set((await listAlbumOptions()).filter(album=>!isMoreMemoriesAlbum(album)).map((album) => album.id));
    if (events.some((e) => e.albums.some((id) => !ids.has(id)))) return false;
    await writeEvents(events);
  } catch {
    return false;
  }
  revalidatePath("/admin/events");
  revalidatePath("/gallery");
  return true;
}

import { publishFile } from "../../lib/activity";
import { readFileData } from "../../lib/privateData";
const valid = (id: string) =>
  typeof id === "string" && /^[0-9a-f-]{36}$/.test(id);
export async function readOrder(album: string) {
  await requireAdmin();
  if (!valid(album)) throw Error();
  return readFileData<string[]>("order-" + album + ".json", []);
}
export async function saveOrder(album: string, ids: string[]) {
  const { supabase } = await requireAdmin();
  if (
    !valid(album) ||
    !Array.isArray(ids) ||
    !ids.length ||
    !ids.every(valid) ||
    ids.length !== new Set(ids).size
  )
    return false;
  const { data, error } = await supabase
    .from("memory_photos")
    .select("id")
    .eq("album_id", album)
    .eq("status", "ready");
  if (
    error ||
    data.length !== ids.length ||
    data.some((p) => !ids.includes(p.id))
  )
    return false;
  await publishFile("order-" + album + ".json", ids, [], "Photo order");
  return true;
}
