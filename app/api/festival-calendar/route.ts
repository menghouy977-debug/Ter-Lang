import {
  storedCalendar,
  withPublishedDates,
} from "../../../lib/festivals/store";
import { createClient } from "@supabase/supabase-js";
import { getPublicSupabaseConfig } from "../../../lib/supabase/env";
import type { Database } from "../../../lib/supabase/database.types";

export async function GET(request: Request) {
  const rawYear = new URL(request.url).searchParams.get("year");
  const year = Number(rawYear);
  if (!Number.isInteger(year) || year < 2000 || year > 2200) {
    return Response.json(
      { error: "A valid festival calendar year is required." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { url, publishableKey } = getPublicSupabaseConfig();
  const supabase = createClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const { data, error } = await supabase
    .from("festival_calendar_events")
    .select("*")
    .eq("applicable_year", year)
    .eq("verification_status", "verified");

  if (error && error.code !== "PGRST205") {
    console.error("Could not load public festival calendar.", error);
    return Response.json(
      { error: "Festival calendar is temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const rows = data ?? (await storedCalendar(year).catch(() => null));
  if (!rows)
    return Response.json({ error: "Calendar unavailable" }, { status: 503 });
  const events = withPublishedDates(year, rows)
    .filter((r) => r.verification_status === "verified")
    .map((r) => ({
      id: r.id,
      festival_id: r.festival_id,
      theme_id: r.theme_id,
      name_en: r.name_en,
      name_km: r.name_km,
      applicable_year: r.applicable_year,
      start_date: r.start_date,
      end_date: r.end_date,
      source_url: r.source_url,
      priority: r.priority,
      verification_status: r.verification_status,
      last_verified_at: r.last_verified_at,
      enabled: r.enabled,
    }));
  return Response.json(
    { events, source: data ? "database" : "storage" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
