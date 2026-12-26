import "server-only";
import { publishFile } from "../activity";
import { readFileData } from "../privateData";
import { FESTIVAL_THEMES } from "../../config/festivalThemes";
import type { FestivalCalendarEvent as Row } from "../supabase/database.types";
const file = "calendar-overrides.json";
const overrides = () => readFileData<Row[]>(file, []);
export async function storedCalendar(year: number) {
  return (await overrides()).filter((r) => r.applicable_year === year);
}
export async function changeCalendar(
  records: Omit<Row, "id" | "created_at">[],
  clear?: [string, number],
) {
  try {
    const rows = await overrides();
    for (const record of records) {
      const i = rows.findIndex(
        (r) =>
          r.festival_id === record.festival_id &&
          r.applicable_year === record.applicable_year,
      );
      const next = {
        ...record,
        id: rows[i]?.id ?? crypto.randomUUID(),
        created_at: rows[i]?.created_at ?? record.updated_at,
      };
      if (i < 0) rows.push(next);
      else rows[i] = next;
    }
    await publishFile(
      file,
      rows.filter(
        (r) =>
          !clear ||
          r.festival_id !== clear[0] ||
          r.applicable_year !== clear[1],
      ),
      [],
      "Festival schedule",
    );
    return { ok: true as const };
  } catch {
    return {
      ok: false as const,
      error: "Calendar storage unavailable. Please retry.",
    };
  }
}
const references: Record<number, string> = {
  2026: "https://lrc.gov.kh/en/annual-holiday-calendar-2026/",
  2027: "https://commerce-cambodia.com/2026/10/06/sub-decree-on-public-holiday-for-civil-servants-workers-and-employees-for-2027-kh-en/",
};
const dates: Record<number, string[][]> = {
  2026: [
    ["meak-bochea", "02-02"],
    ["visak-bochea", "05-01"],
    ["royal-ploughing-ceremony", "05-05"],
    ["khmer-new-year", "04-14", "04-16"],
    ["pchum-ben", "10-10", "10-12"],
    ["water-festival", "11-23", "11-25"],
  ],
  2027: [
    ["khmer-new-year", "04-14", "04-16"],
    ["visak-bochea", "05-20"],
    ["royal-ploughing-ceremony", "05-24"],
    ["pchum-ben", "09-29", "10-01"],
    ["water-festival", "11-12", "11-14"],
  ],
};
export function withPublishedDates(year: number, rows: Row[]) {
  const defaults = (dates[year] ?? []).flatMap(([id, start, end = start]) => {
    const theme = FESTIVAL_THEMES.find((f) => f.id === id);
    if (!theme || rows.some((r) => r.festival_id === id)) return [];
    return [
      {
        id: id + year,
        festival_id: id,
        theme_id: id,
        name_en: theme.en,
        name_km: theme.km,
        applicable_year: year,
        start_date: year + "-" + start,
        end_date: year + "-" + end,
        source_url:
          id === "meak-bochea"
            ? "https://www.akp.gov.kh/index.php/post/detail/360734"
            : references[year],
        verification_status: "verified" as const,
        enabled: true,
        priority: theme.priority,
        last_verified_at: null,
        created_at: "",
        updated_at: "",
        created_by: "",
      },
    ];
  });
  return [...rows, ...defaults];
}
