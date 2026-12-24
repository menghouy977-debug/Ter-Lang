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
    .select(
      "id, festival_id, name_en, name_km, start_date, end_date, applicable_year, source_url, verification_status, last_verified_at, theme_id, priority, enabled",
    )
    .eq("applicable_year", year)
    .eq("verification_status", "verified");

  if (error) {
    console.error("Could not load public festival calendar.", error);
    return Response.json(
      { error: "Festival calendar is temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json(
    { events: data },
    { headers: { "Cache-Control": "no-store" } },
  );
}
