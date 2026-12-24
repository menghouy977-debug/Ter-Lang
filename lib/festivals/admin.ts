import "server-only";
import { requireAdmin } from "../supabase/admin";
import type { FestivalCalendarEvent } from "../supabase/database.types";
import { FESTIVAL_THEMES, type FestivalThemeId } from "../../config/festivalThemes";

export async function listAdminFestivalSchedules(year: number) {
  if (!Number.isInteger(year) || year < 2000 || year > 2200) {
    return {
      events: [] as FestivalCalendarEvent[],
      error: "Choose a valid calendar year.",
    };
  }

  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("festival_calendar_events")
    .select("*")
    .eq("applicable_year", year)
    .order("priority", { ascending: false });

  if (error) {
    console.error("Could not load festival calendar schedules.", error);
    return {
      events: [] as FestivalCalendarEvent[],
      error: "Festival calendar is unavailable. Apply the festival calendar migration, then reload.",
    };
  }

  return { events: data, error: null };
}

export function isFestivalThemeId(value: unknown): value is FestivalThemeId {
  return FESTIVAL_THEMES.some((festival) => festival.id === value);
}
