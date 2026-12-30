import type { FestivalCalendarEvent } from "../supabase/database.types";

export function calendarMatchesYear(rows: readonly FestivalCalendarEvent[], year: number) {
  return Array.isArray(rows) && rows.every(row => row.applicable_year === year);
}

export function hasCustomFestivalSchedule(row: FestivalCalendarEvent | undefined, festivalId: string, year: number) {
  // Built-in dates have deterministic IDs, persisted custom rows have UUIDs.
  return Boolean(row && row.id !== festivalId + year);
}

export function calendarDraftKey(year: number, festivalId: string, draft: object, row?: FestivalCalendarEvent) {
  // Remount only the editor whose authoritative date/source/status changed.
  // Other in-progress cards retain their unsaved draft.
  return JSON.stringify([year, festivalId, draft, row?.id, row?.verification_status, row?.enabled, row?.last_verified_at]);
}
