"use server";
import { requireAdmin } from "../../lib/supabase/admin";
import { audioFiles, validateMp3 } from "../../lib/audioStorage";
import { logChange, publishFile } from "../../lib/activity";
import { readFileData } from "../../lib/privateData";
import { original } from "../../lib/site";
import { parseContent, parseWebsiteFeatures, portraits, type Content, type WebsiteFeatures } from "../../lib/site";

export async function saveProfile(name: string, portrait: string) {
  const { supabase } = await requireAdmin();
  if (!name.trim() || name.length > 40 || !portraits.includes(portrait))
    return false;
  const { error } = await supabase.auth.updateUser({
    data: { display_name: name.trim(), portrait },
  });
  if (!error) await logChange("Admin profile edited");
  return !error;
}

export async function loadEditor() {
  await requireAdmin();
  return parseContent(await readFileData("published.json", original));
}
export async function prepareMusic() {
  await requireAdmin();
  const id = crypto.randomUUID();
  const { data, error } = await (
    await audioFiles(true)
  ).createSignedUploadUrl(id + ".mp3", { upsert: false });
  if (error) return null;
  return { id, token: data.token };
}
export async function checkMusic(id: string) {
  await requireAdmin();
  return validateMp3(id);
}
export async function previewMusic(id: string) {
  await requireAdmin();
  if (!/^[a-f0-9-]{36}$/.test(id)) return null;
  const { data } = await (await audioFiles()).createSignedUrl(id + ".mp3", 300);
  return data?.signedUrl ?? null;
}
export async function publishStory(input: Content) {
  const existing = await loadEditor();
  try {
    const value = { ...parseContent(input), features: existing.features, ...(input.visitorCopy === undefined ? {visitorCopy: existing.visitorCopy} : {}) };
    for (const track of value.uploads) {
      if (
        !existing.uploads.some((u) => u.id === track.id) &&
        !(await validateMp3(track.id))
      )
        return false;
    }
    await publishFile(
      "published.json",
      value,
      original,
      "Website, homepage & playlist",
    );
    return true;
  } catch {
    return false;
  }
}

// Save only these controls, never an unrelated story, photo, or playlist draft.
export async function publishWebsiteFeatures(input: WebsiteFeatures) {
  const existing = await loadEditor();
  try {
    if (!input || ["dailyMemory", "galleryShortcuts", "photoFilmstrip", "dailyMemoryPhotoId"].some(key => !Object.hasOwn(input, key))) return false;
    const features = { ...parseWebsiteFeatures(input), ...(input.galleryLayout === undefined ? { galleryLayout: existing.features.galleryLayout } : {}), ...(input.favoritesShelf === undefined ? { favoritesShelf: existing.features.favoritesShelf } : {}), ...(input.memoryCalendar === undefined ? { memoryCalendar: existing.features.memoryCalendar } : {}), ...(input.newYearCountdown === undefined ? { newYearCountdown: existing.features.newYearCountdown } : {}), ...(input.newYearGreetingEn === undefined ? { newYearGreetingEn: existing.features.newYearGreetingEn } : {}), ...(input.newYearGreetingKm === undefined ? { newYearGreetingKm: existing.features.newYearGreetingKm } : {}) };
    await publishFile("published.json", { ...existing, features }, original, "Website feature controls");
    return true;
  } catch {
    return false;
  }
}
