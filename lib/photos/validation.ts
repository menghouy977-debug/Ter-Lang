import type {
  PhotoCategory,
  PhotoVisibility,
} from "../supabase/database.types";

export const PHOTO_CATEGORIES: PhotoCategory[] = [
  "trip",
  "graduation",
  "future",
  "other",
];
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
export const MAX_PHOTO_TITLE_LENGTH = 160;
export const MAX_PHOTO_DESCRIPTION_LENGTH = 2000;

export type PhotoMetadataInput = {
  title: string;
  description: string;
  memoryDate: string | null;
  category: PhotoCategory;
  visibility: PhotoVisibility;
};

export type PhotoMetadataResult =
  | { ok: true; value: PhotoMetadataInput }
  | { ok: false; error: string };

export function validatePhotoMetadata(value: unknown): PhotoMetadataResult {
  if (!value || typeof value !== "object") {
    return { ok: false, error: "Photo details are missing." };
  }

  const input = value as Record<string, unknown>;
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  const memoryDate =
    input.memoryDate === "" || input.memoryDate === null
      ? null
      : typeof input.memoryDate === "string"
        ? input.memoryDate
        : undefined;
  const parsedDate =
    typeof memoryDate === "string"
      ? new Date(`${memoryDate}T00:00:00.000Z`)
      : null;

  if (!title || title.length > MAX_PHOTO_TITLE_LENGTH) {
    return {
      ok: false,
      error: `Title must be between 1 and ${MAX_PHOTO_TITLE_LENGTH} characters.`,
    };
  }
  if (description.length > MAX_PHOTO_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: `Description must be at most ${MAX_PHOTO_DESCRIPTION_LENGTH} characters.`,
    };
  }
  if (
    memoryDate === undefined ||
    (memoryDate !== null &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(memoryDate) ||
        !parsedDate ||
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== memoryDate))
  ) {
    return { ok: false, error: "Choose a valid memory date." };
  }
  if (
    typeof input.category !== "string" ||
    !PHOTO_CATEGORIES.includes(input.category as PhotoCategory)
  ) {
    return { ok: false, error: "Choose a valid photo category." };
  }
  if (input.visibility !== "public" && input.visibility !== "private") {
    return { ok: false, error: "Choose a valid visibility setting." };
  }

  return {
    ok: true,
    value: {
      title,
      description,
      memoryDate,
      category: input.category as PhotoCategory,
      visibility: input.visibility,
    },
  };
}

export function isPhotoId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}
