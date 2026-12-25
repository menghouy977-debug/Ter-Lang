"use server";

import { revalidatePath } from "next/cache";
import { changeCalendar } from "../../lib/festivals/store";
import { requireAdmin } from "../../lib/supabase/admin";
import type {
  FestivalCalendarEvent,
  FestivalVerificationStatus,
} from "../../lib/supabase/database.types";
import {
  listAdminFestivalSchedules,
  isFestivalThemeId,
} from "../../lib/festivals/admin";
import type { FestivalThemeId } from "../../config/festivalThemes";

type FestivalActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

export type FestivalScheduleInput = {
  festivalId: string;
  year: number;
  nameEn: string;
  nameKm: string;
  startDate: string | null;
  endDate: string | null;
  sourceUrl: string | null;
  verificationStatus: FestivalVerificationStatus;
  enabled: boolean;
  priority: number;
  confirmPublish: boolean;
};

type ValidatedSchedule = {
  festivalId: FestivalThemeId;
  year: number;
  nameEn: string;
  nameKm: string;
  startDate: string | null;
  endDate: string | null;
  sourceUrl: string | null;
  verificationStatus: FestivalVerificationStatus;
  enabled: boolean;
  priority: number;
  confirmPublish: boolean;
};

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsed.valueOf()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function validHttpsUrl(value: string | null): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function validateScheduleInput(
  value: unknown,
): { ok: true; schedule: ValidatedSchedule } | { ok: false; error: string } {
  if (typeof value !== "object" || value === null) {
    return { ok: false, error: "The festival schedule input is invalid." };
  }
  const input = value as Record<string, unknown>;
  if (
    !isFestivalThemeId(input.festivalId) ||
    !Number.isInteger(input.year) ||
    (input.year as number) < 2000 ||
    (input.year as number) > 2200 ||
    (input.startDate !== null && typeof input.startDate !== "string") ||
    (input.endDate !== null && typeof input.endDate !== "string") ||
    (input.sourceUrl !== null && typeof input.sourceUrl !== "string") ||
    typeof input.nameEn !== "string" ||
    typeof input.nameKm !== "string" ||
    typeof input.enabled !== "boolean" ||
    typeof input.confirmPublish !== "boolean" ||
    !Number.isInteger(input.priority) ||
    (input.priority as number) < 0 ||
    (input.priority as number) > 1000 ||
    (input.verificationStatus !== "verified" &&
      input.verificationStatus !== "awaiting_confirmation")
  ) {
    return { ok: false, error: "The festival schedule input is invalid." };
  }

  const year = input.year as number;
  const festivalId = input.festivalId;
  const nameEn = input.nameEn.trim();
  const nameKm = input.nameKm.trim();
  if (!nameEn || nameEn.length > 120 || !nameKm || nameKm.length > 120) {
    return {
      ok: false,
      error: "Festival names must be between 1 and 120 characters.",
    };
  }

  const startDate = input.startDate as string | null;
  const endDate = input.endDate as string | null;
  if (
    (startDate === null) !== (endDate === null) ||
    (startDate !== null &&
      (!isValidDate(startDate) ||
        !isValidDate(endDate!) ||
        startDate > endDate! ||
        Number(startDate.slice(0, 4)) !== year ||
        Number(endDate!.slice(0, 4)) !== year))
  ) {
    return {
      ok: false,
      error: "Enter a valid start and end date within the selected year.",
    };
  }

  const sourceUrl =
    typeof input.sourceUrl === "string" && input.sourceUrl.trim()
      ? input.sourceUrl.trim()
      : null;
  if (sourceUrl && !validHttpsUrl(sourceUrl)) {
    return {
      ok: false,
      error: "Festival sources must use a valid HTTPS URL.",
    };
  }

  const enabled = input.enabled;
  const verificationStatus = input.verificationStatus;
  const confirmPublish = input.confirmPublish;
  if (verificationStatus === "awaiting_confirmation" && enabled) {
    return {
      ok: false,
      error: "Unverified festival dates cannot be enabled.",
    };
  }
  if (enabled && (startDate === null || endDate === null)) {
    return {
      ok: false,
      error: "Dates are required before enabling a festival.",
    };
  }
  if (
    enabled &&
    (verificationStatus !== "verified" ||
      !confirmPublish ||
      !validHttpsUrl(sourceUrl))
  ) {
    return {
      ok: false,
      error:
        "Verify the dates, provide an HTTPS source, and confirm publishing.",
    };
  }

  return {
    ok: true,
    schedule: {
      festivalId,
      year,
      nameEn,
      nameKm,
      startDate,
      endDate,
      sourceUrl,
      verificationStatus,
      enabled,
      priority: input.priority as number,
      confirmPublish,
    },
  };
}

function revalidateFestivalViews() {
  revalidatePath("/", "layout");
  revalidatePath("/admin/dashboard");
}

function formatImportRecord(
  schedule: ValidatedSchedule,
  userId: string,
  verifiedAt: string,
) {
  return {
    festival_id: schedule.festivalId,
    name_en: schedule.nameEn,
    name_km: schedule.nameKm,
    start_date: schedule.startDate,
    end_date: schedule.endDate,
    applicable_year: schedule.year,
    source_url: schedule.sourceUrl,
    verification_status: schedule.verificationStatus,
    last_verified_at: schedule.enabled ? verifiedAt : null,
    theme_id: schedule.festivalId,
    priority: schedule.priority,
    enabled: schedule.enabled,
    created_by: userId,
    updated_at: verifiedAt,
  };
}

function validateImportRows(
  rows: unknown,
): { ok: true; schedules: ValidatedSchedule[] } | { ok: false; error: string } {
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 50) {
    return {
      ok: false,
      error: "Import between 1 and 50 verified schedule rows.",
    };
  }

  const schedules: ValidatedSchedule[] = [];
  for (const row of rows) {
    const validated = validateScheduleInput({
      ...(typeof row === "object" && row !== null
        ? (row as Record<string, unknown>)
        : {}),
      verificationStatus: "verified",
      enabled: true,
      confirmPublish: true,
    });
    if (!validated.ok) return validated;
    schedules.push(validated.schedule);
  }

  const keys = schedules.map(
    (schedule) => `${schedule.festivalId}:${schedule.year}`,
  );
  if (new Set(keys).size !== keys.length) {
    return {
      ok: false,
      error: "An import can contain only one schedule per festival and year.",
    };
  }

  return { ok: true, schedules };
}

export async function getFestivalSchedules(
  year: number,
): Promise<FestivalActionResult<{ events: FestivalCalendarEvent[] }>> {
  await requireAdmin();
  const result = await listAdminFestivalSchedules(year);
  if (result.error) return { ok: false, error: result.error };
  return { ok: true, data: { events: result.events } };
}

export async function validateFestivalImport(
  rows: unknown,
): Promise<FestivalActionResult<{ schedules: FestivalScheduleInput[] }>> {
  await requireAdmin();
  const result = validateImportRows(rows);
  if (!result.ok) return result;

  return {
    ok: true,
    data: {
      schedules: result.schedules.map((schedule) => ({
        ...schedule,
        verificationStatus: "verified",
        enabled: true,
        confirmPublish: true,
      })),
    },
  };
}

export async function importFestivalSchedules(
  rows: unknown,
  confirmPublish: boolean,
): Promise<FestivalActionResult> {
  const { supabase, user } = await requireAdmin();
  if (!confirmPublish) {
    return {
      ok: false,
      error: "Confirm the verified schedule import before publishing.",
    };
  }
  const validatedImport = validateImportRows(rows);
  if (!validatedImport.ok) return validatedImport;

  const verifiedAt = new Date().toISOString();
  const records = validatedImport.schedules.map((schedule) =>
    formatImportRecord(schedule, user.id, verifiedAt),
  );
  const { error } = await supabase
    .from("festival_calendar_events")
    .upsert(records, { onConflict: "festival_id,applicable_year" });
  if (error?.code === "PGRST205") return changeCalendar(records);
  if (error) {
    console.error("Could not import verified festival schedules.", error);
    return { ok: false, error: "Unable to import the festival schedules." };
  }

  revalidateFestivalViews();
  return { ok: true };
}

export async function saveFestivalSchedule(
  input: FestivalScheduleInput,
): Promise<FestivalActionResult> {
  const { supabase, user } = await requireAdmin();
  const validated = validateScheduleInput(input);
  if (!validated.ok) return { ok: false, error: validated.error };

  const schedule = validated.schedule;
  const { data: existing, error: lookupError } = await supabase
    .from("festival_calendar_events")
    .select("last_verified_at")
    .eq("festival_id", schedule.festivalId)
    .eq("applicable_year", schedule.year)
    .maybeSingle();
  if (lookupError?.code === "PGRST205")
    return changeCalendar([
      formatImportRecord(schedule, user.id, new Date().toISOString()),
    ]);
  if (lookupError) {
    console.error(
      "Could not load festival schedule before saving.",
      lookupError,
    );
    return { ok: false, error: "The festival schedule could not be loaded." };
  }

  const verifiedAt =
    schedule.enabled && schedule.verificationStatus === "verified"
      ? new Date().toISOString()
      : (existing?.last_verified_at ?? null);
  const record = formatImportRecord(
    schedule,
    user.id,
    new Date().toISOString(),
  );
  record.last_verified_at = verifiedAt;
  const { error } = await supabase
    .from("festival_calendar_events")
    .upsert(record, { onConflict: "festival_id,applicable_year" });
  if (error) {
    console.error("Could not save festival calendar schedule.", error);
    return { ok: false, error: "Unable to save the festival schedule." };
  }

  revalidateFestivalViews();
  return { ok: true };
}

export async function clearFestivalSchedule(
  festivalId: string,
  year: number,
): Promise<FestivalActionResult> {
  const { supabase } = await requireAdmin();
  if (
    !isFestivalThemeId(festivalId) ||
    !Number.isInteger(year) ||
    year < 2000 ||
    year > 2200
  ) {
    return { ok: false, error: "The festival schedule reference is invalid." };
  }

  const { error } = await supabase
    .from("festival_calendar_events")
    .delete()
    .eq("festival_id", festivalId)
    .eq("applicable_year", year);
  if (error?.code === "PGRST205") return changeCalendar([], [festivalId, year]);
  if (error) {
    console.error("Could not clear festival calendar override.", error);
    return { ok: false, error: "Unable to restore the default schedule." };
  }

  revalidateFestivalViews();
  return { ok: true };
}
