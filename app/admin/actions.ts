"use server";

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
      stage?: "metadata" | "verification" | "finalize" | "cleanup";
    };

function failure<T = undefined>(
  error: string,
  stage?: "metadata" | "verification" | "finalize" | "cleanup",
): ActionResult<T> {
  return { ok: false, error, stage };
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

export async function beginPhotoUpload(
  input: PhotoMetadataInput & {
    contentType: string;
    fileSize: number;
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
    .select("id, storage_path, content_type, file_size")
    .eq("id", photoId)
    .eq("status", "pending")
    .maybeSingle();
  if (lookupError || !photo) {
    if (lookupError) console.error("Could not find pending photo metadata.", lookupError);
    return failure("The pending photo record could not be loaded.", "verification");
  }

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
    .eq("id", photo.id)
    .eq("status", "pending");
  if (updateError) {
    console.error("Could not mark uploaded photo as ready.", updateError);
    return failure("The image was uploaded, but its record could not be finalized.", "finalize");
  }

  revalidatePath("/gallery");
  revalidatePath("/admin/photos");
  return { ok: true };
}

export async function cancelPhotoUpload(photoId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!isPhotoId(photoId)) return failure("Invalid photo reference.");

  const { data: photo, error } = await admin.supabase
    .from("memory_photos")
    .select("id, storage_path")
    .eq("id", photoId)
    .eq("status", "pending")
    .maybeSingle();
  if (error || !photo) {
    if (error) console.error("Could not look up pending photo for cleanup.", error);
    return failure("The pending photo could not be found.");
  }

  if (!(await removePendingPhoto(admin.supabase, photo.id, photo.storage_path))) {
    return failure("Unable to remove the pending file and record.", "cleanup");
  }
  revalidatePath("/admin/photos");
  return { ok: true };
}

export async function updatePhoto(
  photoId: string,
  input: PhotoMetadataInput,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!isPhotoId(photoId)) return failure("Invalid photo reference.");
  const metadata = validatePhotoMetadata(input);
  if (!metadata.ok) return failure(metadata.error);

  const { error } = await admin.supabase
    .from("memory_photos")
    .update({
      title: metadata.value.title,
      description: metadata.value.description,
      memory_date: metadata.value.memoryDate,
      category: metadata.value.category,
      visibility: metadata.value.visibility,
      updated_at: new Date().toISOString(),
    })
    .eq("id", photoId);
  if (error) {
    console.error("Could not update photo metadata.", error);
    return failure("Unable to save photo details.");
  }

  revalidatePath("/gallery");
  revalidatePath("/admin/photos");
  return { ok: true };
}

export async function deletePhoto(photoId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!isPhotoId(photoId)) return failure("Invalid photo reference.");

  const { data: photo, error: lookupError } = await admin.supabase
    .from("memory_photos")
    .select("id, storage_path, status")
    .eq("id", photoId)
    .maybeSingle();
  if (lookupError || !photo) {
    if (lookupError) console.error("Could not find photo to delete.", lookupError);
    return failure("The photo could not be found.");
  }

  const { error: storageError } = await admin.supabase.storage
    .from("memories")
    .remove([photo.storage_path]);
  if (storageError) {
    console.error("Could not delete photo from storage.", storageError);
    return failure("Unable to remove the image from storage.");
  }

  const { error: rowError } = await admin.supabase
    .from("memory_photos")
    .delete()
    .eq("id", photoId);
  if (rowError) {
    console.error("Could not delete photo metadata.", rowError);
    return failure("The image was removed, but its record could not be deleted.");
  }

  revalidatePath("/gallery");
  revalidatePath("/admin/photos");
  return { ok: true };
}
