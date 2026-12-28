"use server";

import {canPurge} from "../../lib/library";
import { MORE_MEMORIES_ALBUM_ID, MORE_MEMORIES_ALBUM_SLUG, MORE_MEMORIES_ALBUM_NAME, ensureStandaloneDestination } from "../../lib/photos/destinations";
import {writeFileData,readFileData} from "../../lib/privateData";
import {version,logChange} from "../../lib/activity";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "../../lib/supabase/admin";
import { ADMIN_USER_ID } from "../../lib/supabase/constants";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import {
  isPhotoId,
  MAX_PHOTO_BYTES,
  validatePhotoMetadata,
  type PhotoMetadataInput,
} from "../../lib/photos/validation";
import type { PhotoContentType } from "../../lib/supabase/database.types";
import type { AlbumVisibility } from "../../lib/supabase/database.types";

const MIME_EXTENSION: Record<PhotoContentType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | {
      ok: false;
      error: string;
      stage?:
        | "metadata"
        | "verification"
        | "finalize"
        | "cleanup"
        | "album"
        | "cover";
    };

function revalidateHomepageGalleryCounts() {
  revalidatePath("/", "page");
}

export type AlbumInput = {
  name: string;
  description: string;
  visibility: AlbumVisibility;
  coverPhotoId: string | null;
  coverUploadId: string | null;
};

function failure<T = undefined>(
  error: string,
  stage?:
    | "metadata"
    | "verification"
    | "finalize"
    | "cleanup"
    | "album"
    | "cover",
): ActionResult<T> {
  return { ok: false, error, stage };
}

function validateAlbumInput(value: AlbumInput) {
  const name = typeof value.name === "string" ? value.name.trim() : "";
  const description =
    typeof value.description === "string" ? value.description.trim() : "";
  if (!name || name.length > 120) {
    return { ok: false as const, error: "Album name must be between 1 and 120 characters." };
  }
  if (description.length > 2000) {
    return { ok: false as const, error: "Album description must be at most 2000 characters." };
  }
  if (value.visibility !== "public" && value.visibility !== "private") {
    return { ok: false as const, error: "Choose a valid album visibility." };
  }
  if (value.coverPhotoId !== null && !isPhotoId(value.coverPhotoId)) {
    return { ok: false as const, error: "Choose a valid cover photo." };
  }
  if (value.coverUploadId !== null && !isPhotoId(value.coverUploadId)) {
    return { ok: false as const, error: "Choose a valid uploaded cover." };
  }
  if (value.coverPhotoId && value.coverUploadId) {
    return { ok: false as const, error: "Choose one cover source." };
  }
  return {
    ok: true as const,
    value: {
      name,
      description,
      visibility: value.visibility,
      coverPhotoId: value.coverPhotoId,
      coverUploadId: value.coverUploadId,
    },
  };
}

function albumSlug(name: string, fallbackId: string) {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100)
    .replace(/-$/g, "");
  return slug || `album-${fallbackId.slice(0, 8)}`;
}

async function ensureMoreMemoriesAlbum(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>) {
  return ensureStandaloneDestination(
    () => supabase.from("memory_albums").select("slug, visibility").eq("id", MORE_MEMORIES_ALBUM_ID).maybeSingle(),
    () => supabase.from("memory_albums").insert({
      id: MORE_MEMORIES_ALBUM_ID, slug: MORE_MEMORIES_ALBUM_SLUG, name: MORE_MEMORIES_ALBUM_NAME,
      description: "Standalone photos shared to More memories", visibility: "public",
      cover_photo_id: null, cover_upload_id: null, sort_order: 0,
    }),
  );
}
async function validateAlbumCover(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  albumId: string,
  coverPhotoId: string | null,
  visibility: AlbumVisibility,
) {
  if (!coverPhotoId) return true;
  const { data: photo, error } = await supabase
    .from("memory_photos")
    .select("id, album_id, status, visibility")
    .eq("id", coverPhotoId)
    .maybeSingle();
  if (error || !photo || photo.album_id !== albumId || photo.status !== "ready") {
    return false;
  }
  return visibility !== "public" || photo.visibility === "public";
}

async function validateDedicatedAlbumCover(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  albumId: string,
  coverUploadId: string | null,
) {
  if (!coverUploadId) return true;
  const { data: cover, error } = await supabase
    .from("memory_album_covers")
    .select("id, album_id, status")
    .eq("id", coverUploadId)
    .maybeSingle();
  return !error && cover?.album_id === albumId && cover.status === "ready";
}

async function removeStoredAlbumCover(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  coverId: string,
) {
  const { data: cover, error: lookupError } = await supabase
    .from("memory_album_covers")
    .select("id, storage_path")
    .eq("id", coverId)
    .maybeSingle();
  if (lookupError || !cover) {
    if (lookupError) console.error("Could not load stored album cover for cleanup.", lookupError);
    return false;
  }

  const { error: storageError } = await supabase.storage
    .from("memories")
    .remove([cover.storage_path]);
  if (storageError) {
    console.error("Could not remove stored album cover object.", storageError);
    return false;
  }

  const { error: rowError } = await supabase
    .from("memory_album_covers")
    .delete()
    .eq("id", cover.id);
  if (rowError) {
    console.error("Could not remove album cover metadata.", rowError);
    return false;
  }

  return true;
}

function detectImageType(bytes: Uint8Array): PhotoContentType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

async function removePendingPhoto(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  id: string,
  storagePath: string,
) {
  const { error: storageError } = await supabase.storage
    .from("memories")
    .remove([storagePath]);
  if (storageError) {
    console.error("Could not remove a pending photo object.", storageError);
    return false;
  }

  const { error: rowError } = await supabase
    .from("memory_photos")
    .delete()
    .eq("id", id)
    .eq("status", "pending");
  if (rowError) {
    console.error("Could not remove pending photo metadata.", rowError);
    return false;
  }

  return true;
}

export async function signInAdmin(formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return failure("Enter your email and password.");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    return failure("The email or password was not accepted. Please try again.");
  }
  if (!data.user || data.user.id !== ADMIN_USER_ID) {
    await supabase.auth.signOut();
    return failure("This account is not authorized to manage photos.");
  }

  revalidatePath("/", "layout");
  redirect("/admin/dashboard");
}

export async function signOutAdmin() {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Admin sign-out failed.", error);
    throw new Error("Unable to sign out.", { cause: error });
  }
  revalidatePath("/", "layout");
  redirect("/admin/login");
}

export async function createAlbum(
  input: AlbumInput,
): Promise<ActionResult<{ id: string }>> {
  const { supabase } = await requireAdmin();
  const validated = validateAlbumInput(input);
  if (!validated.ok) return failure(validated.error, "album");

  const id = crypto.randomUUID();
  if (albumSlug(validated.value.name, id) === MORE_MEMORIES_ALBUM_SLUG) return failure("This album name is reserved for More memories.", "album");
  const { data: lastAlbum, error: orderError } = await supabase
    .from("memory_albums")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (orderError) {
    console.error("Could not determine the new album sort order.", orderError);
    return failure("Unable to create the album.", "album");
  }
  const { error } = await supabase.from("memory_albums").insert({
    id,
    name: validated.value.name,
    slug: albumSlug(validated.value.name, id),
    description: validated.value.description,
    visibility: validated.value.visibility,
    cover_photo_id: null,
    cover_upload_id: null,
    sort_order: (lastAlbum?.sort_order ?? -1) + 1,
  });
  if (error) {
    console.error("Could not create photo album.", error);
    return failure(
      error.code === "23505"
        ? "An album with that name already exists. Rename it to make its URL unique."
        : "Unable to create the album.",
      "album",
    );
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/photos");
  revalidatePath("/gallery");
  revalidateHomepageGalleryCounts();
  await logChange("Album created");
  return { ok: true, data: { id } };
}

export async function updateAlbum(
  albumId: string,
  input: AlbumInput,
): Promise<ActionResult<{ cleanupWarning?: string }>> {
  const { supabase } = await requireAdmin();
  if (!isPhotoId(albumId)) return failure("Invalid album reference.", "album");
  const validated = validateAlbumInput(input);
  if (!validated.ok) return failure(validated.error, "album");
  if (albumId === MORE_MEMORIES_ALBUM_ID || albumSlug(validated.value.name, albumId) === MORE_MEMORIES_ALBUM_SLUG) return failure("More memories is a separate upload destination, not an editable album.", "album");
  if (
    !(await validateAlbumCover(
      supabase,
      albumId,
      validated.value.coverPhotoId,
      validated.value.visibility,
    ))
  ) {
    return failure(
      "The cover must be a ready photo in this album; public albums need a public cover photo.",
      "album",
    );
  }
  if (
    !(await validateDedicatedAlbumCover(
      supabase,
      albumId,
      validated.value.coverUploadId,
    ))
  ) {
    return failure("The uploaded cover must be verified and belong to this album.", "album");
  }

  const { data: currentAlbum, error: currentAlbumError } = await supabase
    .from("memory_albums")
    .select("cover_upload_id")
    .eq("id", albumId)
    .maybeSingle();
  if (currentAlbumError || !currentAlbum) {
    if (currentAlbumError) console.error("Could not load album cover assignment.", currentAlbumError);
    return failure("Unable to load this album.", "album");
  }

  const { error } = await supabase
    .from("memory_albums")
    .update({
      name: validated.value.name,
      slug: albumSlug(validated.value.name, albumId),
      description: validated.value.description,
      visibility: validated.value.visibility,
      cover_photo_id: validated.value.coverPhotoId,
      cover_upload_id: validated.value.coverUploadId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", albumId);
  if (error) {
    console.error("Could not update photo album.", error);
    return failure(
      error.code === "23505"
        ? "An album with that name already exists. Rename it to make its URL unique."
        : "Unable to save album changes.",
      "album",
    );
  }

  if (
    currentAlbum.cover_upload_id &&
    currentAlbum.cover_upload_id !== validated.value.coverUploadId &&
    !(await removeStoredAlbumCover(supabase, currentAlbum.cover_upload_id))
  ) {
    revalidatePath("/admin/dashboard");
    revalidatePath("/gallery");
    revalidateHomepageGalleryCounts();
    return {
      ok: true,
      data: { cleanupWarning: "Album saved, but the previous cover file could not be removed." },
    };
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/photos");
  revalidatePath("/gallery");
  revalidatePath(`/gallery/albums/${albumSlug(validated.value.name, albumId)}`);
  revalidateHomepageGalleryCounts();
  await logChange("Album edited");
  return { ok: true };
}

export async function beginAlbumCoverUpload(
  albumId: string,
  input: { contentType: string; fileSize: number },
): Promise<ActionResult<{ id: string; storagePath: string; userId: string }>> {
  const admin = await requireAdmin();
  if (albumId === MORE_MEMORIES_ALBUM_ID) return failure("More memories does not have an album cover.", "cover");
  if (!isPhotoId(albumId)) return failure("Invalid album reference.", "cover");
  if (
    !Object.prototype.hasOwnProperty.call(MIME_EXTENSION, input.contentType) ||
    !Number.isInteger(input.fileSize) ||
    input.fileSize < 1 ||
    input.fileSize > MAX_PHOTO_BYTES
  ) {
    return failure("Use a JPG, PNG, or WebP cover up to 10 MB.", "cover");
  }

  const { data: album, error: albumError } = await admin.supabase
    .from("memory_albums")
    .select("id")
    .eq("id", albumId)
    .maybeSingle();
  if (albumError || !album) {
    if (albumError) console.error("Could not verify album for cover upload.", albumError);
    return failure("The selected album is unavailable.", "cover");
  }

  const contentType = input.contentType as PhotoContentType;
  const id = crypto.randomUUID();
  const storagePath = `admin/covers/${id}.${MIME_EXTENSION[contentType]}`;
  const { error } = await admin.supabase.from("memory_album_covers").insert({
    id,
    album_id: album.id,
    storage_path: storagePath,
    content_type: contentType,
    file_size: input.fileSize,
    status: "pending",
    created_by: admin.user.id,
  });
  if (error) {
    console.error("Could not create pending album cover metadata.", error);
    return failure("Unable to prepare the cover upload.", "cover");
  }

  return { ok: true, data: { id, storagePath, userId: admin.user.id } };
}

export async function cancelAlbumCoverUpload(
  coverId: string,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!isPhotoId(coverId)) return failure("Invalid cover reference.", "cover");

  const { data: cover, error } = await admin.supabase
    .from("memory_album_covers")
    .select("id, album_id, storage_path")
    .eq("id", coverId)
    .maybeSingle();
  if (error) {
    console.error("Could not find pending cover for cleanup.", error);
    return failure("The pending cover record could not be loaded.", "cleanup");
  }
  if (!cover) return { ok: true };

  const { data: album, error: albumError } = await admin.supabase
    .from("memory_albums")
    .select("cover_upload_id")
    .eq("id", cover.album_id)
    .maybeSingle();
  if (albumError) {
    console.error("Could not verify cover assignment during cleanup.", albumError);
    return failure("The cover assignment could not be verified for cleanup.", "cleanup");
  }
  if (album?.cover_upload_id === cover.id) {
    return failure("This cover is already assigned and cannot be cancelled.", "cleanup");
  }

  const { error: storageError } = await admin.supabase.storage
    .from("memories")
    .remove([cover.storage_path]);
  if (storageError) {
    console.error("Could not remove pending album cover object.", storageError);
    return failure("The pending cover file could not be removed.", "cleanup");
  }

  const { error: rowError } = await admin.supabase
    .from("memory_album_covers")
    .delete()
    .eq("id", cover.id);
  if (rowError) {
    console.error("Could not remove pending album cover record.", rowError);
    return failure("The pending cover record could not be removed.", "cleanup");
  }

  return { ok: true };
}

export async function completeAlbumCoverUpload(
  coverId: string,
): Promise<ActionResult<{ cleanupWarning?: string }>> {
  const admin = await requireAdmin();
  if (!isPhotoId(coverId)) return failure("Invalid cover reference.", "cover");

  const { data: cover, error: coverError } = await admin.supabase
    .from("memory_album_covers")
    .select("id, album_id, storage_path, content_type, file_size")
    .eq("id", coverId)
    .eq("status", "pending")
    .maybeSingle();
  if (coverError || !cover) {
    if (coverError) console.error("Could not load pending album cover.", coverError);
    return failure("The pending cover record could not be loaded.", "verification");
  }

  const { data: file, error: downloadError } = await admin.supabase.storage
    .from("memories")
    .download(cover.storage_path);
  if (downloadError || !file) {
    if (downloadError) console.error("Could not read uploaded album cover.", downloadError);
    return failure("The uploaded cover could not be read for verification.", "verification");
  }

  const detectedType = detectImageType(
    new Uint8Array(await file.slice(0, 12).arrayBuffer()),
  );
  if (
    file.size !== cover.file_size ||
    file.size > MAX_PHOTO_BYTES ||
    detectedType !== cover.content_type
  ) {
    return failure("The uploaded cover failed its file-size or image-type check.", "verification");
  }

  const { data: album, error: albumError } = await admin.supabase
    .from("memory_albums")
    .select("id, cover_upload_id")
    .eq("id", cover.album_id)
    .maybeSingle();
  if (albumError || !album) {
    if (albumError) console.error("Could not load album for cover assignment.", albumError);
    return failure("The target album could not be loaded.", "finalize");
  }

  const { error: readyError } = await admin.supabase
    .from("memory_album_covers")
    .update({ status: "ready", updated_at: new Date().toISOString() })
    .eq("id", cover.id)
    .eq("status", "pending");
  if (readyError) {
    console.error("Could not mark album cover as verified.", readyError);
    return failure("The cover passed checks but could not be finalized.", "finalize");
  }

  const { error: albumUpdateError } = await admin.supabase
    .from("memory_albums")
    .update({
      cover_photo_id: null,
      cover_upload_id: cover.id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", album.id);
  if (albumUpdateError) {
    console.error("Could not assign uploaded cover to album.", albumUpdateError);
    const removed = await removeStoredAlbumCover(admin.supabase, cover.id);
    return failure(
      removed
        ? "The verified cover could not be assigned to the album."
        : "The cover could not be assigned and its file cleanup did not finish.",
      removed ? "finalize" : "cleanup",
    );
  }

  let cleanupWarning: string | undefined;
  if (
    album.cover_upload_id &&
    album.cover_upload_id !== cover.id &&
    !(await removeStoredAlbumCover(admin.supabase, album.cover_upload_id))
  ) {
    cleanupWarning = "New cover saved, but the previous cover file could not be removed.";
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/gallery");
  await logChange("Cover uploaded");
  return { ok: true, data: { cleanupWarning } };
}

export async function removeAlbumCover(albumId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (albumId === MORE_MEMORIES_ALBUM_ID) return failure("More memories does not have an album cover.", "cover");
  if (!isPhotoId(albumId)) return failure("Invalid album reference.", "cover");

  const { data: album, error } = await admin.supabase
    .from("memory_albums")
    .select("id, cover_upload_id")
    .eq("id", albumId)
    .maybeSingle();
  if (error || !album) {
    if (error) console.error("Could not load album cover assignment.", error);
    return failure("The album could not be loaded.", "cover");
  }

  const { error: updateError } = await admin.supabase
    .from("memory_albums")
    .update({
      cover_photo_id: null,
      cover_upload_id: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", album.id);
  if (updateError) {
    console.error("Could not detach album cover.", updateError);
    return failure("Unable to remove the album cover.", "cover");
  }

  if (
    album.cover_upload_id &&
    !(await removeStoredAlbumCover(admin.supabase, album.cover_upload_id))
  ) {
    revalidatePath("/admin/dashboard");
    revalidatePath("/gallery");
    return failure("Cover removed from the album, but secure file cleanup did not finish.", "cleanup");
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/gallery");
  await logChange("Cover removed");
  return { ok: true };
}

export async function deleteAlbum(albumId: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isPhotoId(albumId)) return failure("Invalid album reference.", "album");
  if (albumId === MORE_MEMORIES_ALBUM_ID) return failure("More memories is a protected upload destination.", "album");

  const { count, error: countError } = await supabase
    .from("memory_photos")
    .select("id", { count: "exact", head: true })
    .eq("album_id", albumId);
  if (countError) {
    console.error("Could not check whether album is empty.", countError);
    return failure("Unable to check album photos.", "album");
  }
  if ((count ?? 0) > 0) {
    return failure("Move or delete this album's photos before deleting the album.", "album");
  }
  const { data: album, error: albumLookupError } = await supabase
    .from("memory_albums")
    .select("cover_upload_id")
    .eq("id", albumId)
    .maybeSingle();
  if (albumLookupError || !album) {
    if (albumLookupError) console.error("Could not load album before deletion.", albumLookupError);
    return failure("The album could not be loaded.", "album");
  }
  if (album.cover_upload_id) {
    return failure("Remove this album's uploaded cover before deleting the album.", "album");
  }

  const { error } = await supabase.from("memory_albums").delete().eq("id", albumId);
  if (error) {
    console.error("Could not delete empty photo album.", error);
    return failure("Unable to delete this album.", "album");
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/photos");
  revalidatePath("/gallery");
  revalidateHomepageGalleryCounts();
  await logChange("Empty album removed");
  return { ok: true };
}

export async function reorderAlbums(albumIds: string[]): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (
    !Array.isArray(albumIds) ||
    albumIds.some((id) => !isPhotoId(id)) ||
    new Set(albumIds).size !== albumIds.length
  ) {
    return failure("Invalid album order.", "album");
  }

  const {data:prior}=await supabase.from("memory_albums").select("id").order("sort_order").order("created_at")
  if(!prior)return failure("Cannot read previous album order.","album")
  const fullOrder = albumIds.filter(id => id !== MORE_MEMORIES_ALBUM_ID);
  if (prior.some(a=>a.id===MORE_MEMORIES_ALBUM_ID)) fullOrder.push(MORE_MEMORIES_ALBUM_ID);
  const { error } = await supabase.rpc("admin_reorder_memory_albums", {
    album_ids: fullOrder,
  });
  if (error) {
    console.error("Could not reorder photo albums.", error);
    return failure("Unable to reorder albums.", "album");
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/gallery");
  await logChange("Albums reordered",{albumOrder:prior.map(a=>a.id),version:version(fullOrder)});
  return { ok: true };
}

export async function beginPhotoUpload(
  input: PhotoMetadataInput & {
    contentType: string;
    fileSize: number;
    albumId: string;
  },
): Promise<
  ActionResult<{ id: string; storagePath: string; userId: string }>
> {
  const admin = await requireAdmin();
  const metadata = validatePhotoMetadata(input);
  if (!metadata.ok) return failure(metadata.error);
  if (
    !Object.prototype.hasOwnProperty.call(MIME_EXTENSION, input.contentType) ||
    !Number.isInteger(input.fileSize) ||
    input.fileSize < 1 ||
    input.fileSize > MAX_PHOTO_BYTES
  ) {
    return failure("Use a JPG, PNG, or WebP image up to 10 MB.");
  }
  if (!isPhotoId(input.albumId)) {
    return failure("Choose a valid album.", "metadata");
  }
  if (input.albumId === MORE_MEMORIES_ALBUM_ID && !(await ensureMoreMemoriesAlbum(admin.supabase))) {
    return failure("Unable to prepare More memories for upload.", "metadata");
  }
  const { data: album, error: albumError } = await admin.supabase
    .from("memory_albums")
    .select("id")
    .eq("id", input.albumId)
    .maybeSingle();
  if (albumError || !album) {
    if (albumError) console.error("Could not verify the selected photo album.", albumError);
    return failure("The selected album is unavailable.", "metadata");
  }

  const contentType = input.contentType as PhotoContentType;
  const id = crypto.randomUUID();
  const storagePath = `admin/${id}.${MIME_EXTENSION[contentType]}`;
  const { error } = await admin.supabase.from("memory_photos").insert({
    id,
    storage_path: storagePath,
    title: metadata.value.title,
    description: metadata.value.description,
    memory_date: metadata.value.memoryDate,
    category: metadata.value.category,
    album_id: album.id,
    visibility: metadata.value.visibility,
    content_type: contentType,
    file_size: input.fileSize,
    status: "pending",
    created_by: admin.user.id,
  });

  if (error) {
    console.error("Could not create pending photo metadata.", error);
    return failure("Unable to create the pending photo record.", "metadata");
  }

  return {
    ok: true,
    data: { id, storagePath, userId: admin.user.id },
  };
}

export async function completePhotoUpload(
  photoId: string,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!isPhotoId(photoId)) return failure("Invalid photo reference.");

  const { data: photo, error: lookupError } = await admin.supabase
    .from("memory_photos")
    .select("id, storage_path, content_type, file_size, created_at, updated_at")
    .eq("id", photoId)
    .eq("status", "pending")
    .maybeSingle();
  if (lookupError || !photo) {
    if (lookupError) console.error("Could not find pending photo metadata.", lookupError);
    return failure("The pending photo record could not be loaded.", "verification");
  }

  if(photo.created_at!==photo.updated_at)return failure("Upload closed.");
  const { data: file, error: downloadError } = await admin.supabase.storage
    .from("memories")
    .download(photo.storage_path);
  if (downloadError || !file) {
    if (downloadError) console.error("Could not verify uploaded photo bytes.", downloadError);
    return failure("The stored file could not be read for verification.", "verification");
  }

  const detectedType = detectImageType(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
  if (
    file.size !== photo.file_size ||
    file.size > MAX_PHOTO_BYTES ||
    detectedType !== photo.content_type
  ) {
    const cleaned = await removePendingPhoto(
      admin.supabase,
      photo.id,
      photo.storage_path,
    );
    return failure(
      cleaned
        ? "The file content did not match a supported image format."
        : "The image failed verification and cleanup could not finish. Remove this pending item from Manage Photos.",
      cleaned ? "verification" : "cleanup",
    );
  }

  const { error: updateError } = await admin.supabase
    .from("memory_photos")
    .update({ status: "ready", updated_at: new Date().toISOString() })
    .eq("id", photo.id).eq("updated_at",photo.updated_at)
    .eq("status", "pending");
  if (updateError) {
    console.error("Could not mark uploaded photo as ready.", updateError);
    return failure("The image was uploaded, but its record could not be finalized.", "finalize");
  }

  revalidatePath("/gallery");
  revalidatePath("/admin/photos");
  revalidateHomepageGalleryCounts();
  await logChange("Photo uploaded");
  return { ok: true };
}

export async function cancelPhotoUpload(photoId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!isPhotoId(photoId)) return failure("Invalid photo reference.");

  const { data: photo, error } = await admin.supabase
    .from("memory_photos")
    .select("id, storage_path, created_at, updated_at")
    .eq("id", photoId)
    .eq("status", "pending")
    .maybeSingle();
  if (error || !photo) {
    if (error) console.error("Could not look up pending photo for cleanup.", error);
    return failure("The pending photo could not be found.");
  }

  if(photo.created_at!==photo.updated_at)return failure("Upload closed.");
  if (!(await removePendingPhoto(admin.supabase, photo.id, photo.storage_path))) {
    return failure("Unable to remove the pending file and record.", "cleanup");
  }
  revalidatePath("/admin/photos");
  return { ok: true };
}

export async function updatePhoto(
  photoId: string,
  input: PhotoMetadataInput & { albumId: string },
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!isPhotoId(photoId)) return failure("Invalid photo reference.");
  const metadata = validatePhotoMetadata(input);
  if (!metadata.ok) return failure(metadata.error);
  if (!isPhotoId(input.albumId)) {
    return failure("Choose a valid album.", "metadata");
  }

  if (input.albumId === MORE_MEMORIES_ALBUM_ID && !(await ensureMoreMemoriesAlbum(admin.supabase))) {
    return failure("Unable to prepare More memories.", "metadata");
  }
  const { data: targetAlbum, error: albumError } = await admin.supabase
    .from("memory_albums")
    .select("id")
    .eq("id", input.albumId)
    .maybeSingle();
  if (albumError || !targetAlbum) {
    if (albumError) console.error("Could not verify the selected photo album.", albumError);
    return failure("The selected album is unavailable.", "metadata");
  }

  const { data: existingPhoto, error: photoLookupError } = await admin.supabase
    .from("memory_photos")
    .select("album_id").eq("status","ready")
    .eq("id", photoId)
    .maybeSingle();
  if (photoLookupError || !existingPhoto) {
    if (photoLookupError) console.error("Could not load photo album assignment.", photoLookupError);
    return failure("The photo record could not be loaded.", "metadata");
  }

  const { error } = await admin.supabase
    .from("memory_photos")
    .update({
      title: metadata.value.title,
      description: metadata.value.description,
      memory_date: metadata.value.memoryDate,
      category: metadata.value.category,
      album_id: targetAlbum.id,
      visibility: metadata.value.visibility,
      updated_at: new Date().toISOString(),
    })
    .eq("id", photoId).eq("status","ready");
  if (error) {
    console.error("Could not update photo metadata.", error);
    return failure("Unable to save photo details.");
  }

  if (existingPhoto.album_id !== targetAlbum.id) {
    const { error: coverError } = await admin.supabase
      .from("memory_albums")
      .update({ cover_photo_id: null, updated_at: new Date().toISOString() })
      .eq("id", existingPhoto.album_id)
      .eq("cover_photo_id", photoId);
    if (coverError) {
      console.error("Could not clear the previous album cover after moving a photo.", coverError);
      return failure("The photo moved, but its previous album cover could not be cleared.", "album");
    }
  }

  revalidatePath("/gallery");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/photos");
  revalidateHomepageGalleryCounts();
  await logChange("Photo edited");
  return { ok: true };
}


// Pending uploads start with equal database timestamps. A recycled row has a new timestamp
// and a matching private receipt, so an unfinished upload can never be restored as verified.
function receipt(id:string,at:string){return "trash-"+id+"-"+Date.parse(at)+".json"}
export async function deletePhoto(photoId:string):Promise<ActionResult>{
const {supabase}=await requireAdmin()
if(!isPhotoId(photoId))return failure("Invalid photo.")
const at=new Date().toISOString()
try{await writeFileData(receipt(photoId,at),{id:photoId})}catch{return failure("Could not prepare recycle bin.")}
const {data,error}=await supabase.from("memory_photos").update({status:"pending",updated_at:at}).eq("id",photoId).eq("status","ready").select("id").single()
if(error||!data)return failure("Unable to move photo.")
return refreshLibrary("Photo moved to recycle bin")
}
async function refreshLibrary(label:string):Promise<ActionResult>{
revalidatePath("/gallery")
revalidatePath("/admin/photos")
revalidatePath("/admin/dashboard")
revalidateHomepageGalleryCounts()
await logChange(label)
return {ok:true}
}
export async function binAction(id:string,at:string,action:"restore"|"purge"):Promise<ActionResult>{
const {supabase}=await requireAdmin()
if(!isPhotoId(id)||!Number.isFinite(Date.parse(at)))return failure("Invalid record.")
const {data:row}=await supabase.from("memory_photos").select("id,storage_path,updated_at").eq("id",id).eq("status","pending").eq("updated_at",at).single()
if(!row||(await readFileData(receipt(id,row.updated_at),{id:""})).id!==id)return failure("Unavailable.")
if(action==="restore"){
const {error}=await supabase.from("memory_photos").update({status:"ready",updated_at:new Date().toISOString()}).eq("id",id).eq("status","pending").eq("updated_at",at).select("id").single()
if(error)return failure("Unable to restore.")
return refreshLibrary("Photo restored")
}
if(action!=="purge"||!canPurge(row.updated_at,Date.now()))return failure("Protected for 30 days.")
const {error}=await supabase.from("memory_photos").delete().eq("id",id).eq("status","pending").eq("updated_at",at).select("id").single()
if(error)return failure("Deletion failed.")
const removed=await supabase.storage.from("memories").remove([row.storage_path])
if(removed.error)return failure("Record removed. Storage cleanup failed.")
return refreshLibrary("Photo permanently removed")
}
