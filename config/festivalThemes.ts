export const FESTIVAL_TIME_ZONE = "Asia/Phnom_Penh";
export const FESTIVAL_PREFERENCES_KEY = "our-memories-festival-preferences";
export const FESTIVAL_PREFERENCES_EVENT =
  "our-memories-festival-preferences-change";

const KHMER_MONTHS = [
  "មករា",
  "កុម្ភៈ",
  "មីនា",
  "មេសា",
  "ឧសភា",
  "មិថុនា",
  "កក្កដា",
  "សីហា",
  "កញ្ញា",
  "តុលា",
  "វិច្ឆិកា",
  "ធ្នូ",
];
const KHMER_DIGITS = "០១២៣៤៥៦៧៨៩";

export const FESTIVAL_THEME_IDS = [
  "khmer-new-year",
  "pchum-ben",
  "visak-bochea",
  "meak-bochea",
  "water-festival",
  "royal-ploughing-ceremony",
  "valentines-day",
  "halloween",
  "christmas",
  "international-new-year",
] as const;

export type FestivalThemeId = (typeof FESTIVAL_THEME_IDS)[number];

type FestivalThemeDefinition = {
  id: FestivalThemeId;
  en: string;
  km: string;
  icon: string;
  priority: number;
  annual?: { start: string; end: string };
};

type AnnualFestivalTheme = FestivalThemeDefinition & {
  annual: { start: string; end: string };
};

function isAnnualFestival(
  festival: FestivalThemeDefinition,
): festival is AnnualFestivalTheme {
  return festival.annual !== undefined;
}

export const FESTIVAL_THEMES: FestivalThemeDefinition[] = [
  {
    id: "khmer-new-year",
    en: "Khmer New Year",
    km: "បុណ្យចូលឆ្នាំខ្មែរ",
    icon: "🎊",
    priority: 100,
  },
  {
    id: "pchum-ben",
    en: "Pchum Ben",
    km: "បុណ្យភ្ជុំបិណ្ឌ",
    icon: "🪷",
    priority: 90,
  },
  {
    id: "visak-bochea",
    en: "Visak Bochea",
    km: "បុណ្យវិសាខបូជា",
    icon: "☸",
    priority: 85,
  },
  {
    id: "meak-bochea",
    en: "Meak Bochea",
    km: "បុណ្យមាឃបូជា",
    icon: "🪷",
    priority: 84,
  },
  {
    id: "water-festival",
    en: "Water Festival",
    km: "បុណ្យអុំទូក",
    icon: "🌊",
    priority: 80,
  },
  {
    id: "royal-ploughing-ceremony",
    en: "Royal Ploughing Ceremony",
    km: "ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល",
    icon: "🌾",
    priority: 79,
  },
  {
    id: "valentines-day",
    en: "Valentine's Day",
    km: "ទិវានៃក្តីស្រឡាញ់",
    icon: "♡",
    priority: 75,
    annual: { start: "02-14", end: "02-14" },
  },
  {
    id: "halloween",
    en: "Halloween",
    km: "ហាឡូវីន",
    icon: "🎃",
    priority: 70,
    annual: { start: "10-31", end: "10-31" },
  },
  {
    id: "christmas",
    en: "Christmas",
    km: "បុណ្យណូអែល",
    icon: "❄",
    priority: 65,
    annual: { start: "12-25", end: "12-25" },
  },
  {
    id: "international-new-year",
    en: "International New Year",
    km: "បុណ្យចូលឆ្នាំសកល",
    icon: "✦",
    priority: 60,
    annual: { start: "01-01", end: "01-01" },
  },
];
const milestones = [
  { id: "wedding", en: "Wedding", km: "អាពាហ៍ពិពាហ៍", icon: "💒" },
  { id: "engagement", en: "Engagement", km: "ពិធីភ្ជាប់ពាក្យ", icon: "💍" },
] as const;
const chineseNewYear = {
  id: "chinese-new-year",
  en: "Chinese New Year",
  km: "បុណ្យចូលឆ្នាំចិន",
  icon: "🏮",
} as const;
// ICU versions disagree on some lunar dates, including 2027 and 2030.
const lunarDates = [
  "2025-01-29",
  "2026-02-17",
  "2027-02-06",
  "2028-01-26",
  "2029-02-13",
  "2030-02-03",
  "2031-01-23",
  "2032-02-11",
  "2033-01-31",
  "2034-02-19",
  "2035-02-08",
];
export const DISPLAY_THEMES = [
  ...FESTIVAL_THEMES,
  chineseNewYear,
  ...milestones,
];
export type DisplayThemeId = (typeof DISPLAY_THEMES)[number]["id"];
export function resolveHomeEvent(
  date: Date,
  schedules: readonly FestivalScheduleRow[],
  dates: Record<"engagement" | "wedding", string>,
) {
  const today = getCambodiaDate(date);
  for (const { id, en, km } of milestones) {
    const first = dates[id];
    if (first && today >= first && today.slice(5) === first.slice(5)) {
      return {
        id,
        themeId: id,
        nameEn: en,
        nameKm: km,
        startDate: today,
        endDate: today,
        priority: 100,
        verified: true,
        sourceUrl: null,
      };
    }
  }
  if (lunarDates.includes(today)) {
    return {
      id: chineseNewYear.id,
      themeId: chineseNewYear.id,
      nameEn: chineseNewYear.en,
      nameKm: chineseNewYear.km,
      startDate: today,
      endDate: today,
      priority: 90,
      verified: true,
      sourceUrl: "https://www.chinesealmanac.com/chinese-new-year/",
    };
  }
  return resolveFestivalEvent(date, schedules);
}
export function scheduledTheme(
  date: Date,
  schedules: readonly FestivalScheduleRow[],
  story: {
    engagement: string;
    wedding: string;
    decor: { before: number; after: number };
  },
) {
  const current = resolveHomeEvent(date, schedules, story);
  if (current)
    return story.decor.after
      ? {
          ...current,
          endDate: new Date(
            Date.parse(current.endDate) + story.decor.after * 86400000,
          )
            .toISOString()
            .slice(0, 10),
        }
      : current;
  for (
    let delta = 1;
    delta <= Math.max(story.decor.before, story.decor.after);
    delta++
  ) {
    for (const shift of [delta, -delta]) {
      if (shift > story.decor.before || -shift > story.decor.after) continue;
      const match = resolveHomeEvent(
        new Date(+date + shift * 86400000),
        schedules,
        story,
      );
      if (match)
        return {
          ...match,
          endDate: new Date(
            Date.parse(match.endDate) + story.decor.after * 86400000,
          )
            .toISOString()
            .slice(0, 10),
        };
    }
  }
  return null;
}
/** Everyday looks are independent of the festival calendar and never appear as events. */
export const WEEKDAY_THEMES = [
  { id: "weekday-monday", en: "Monday · Golden Bouquet", km: "ថ្ងៃចន្ទ · បាច់ផ្កាពណ៌មាស", icon: "☀", swatch: "#f1c878" },
  { id: "weekday-tuesday", en: "Tuesday · Rose Reverie", km: "ថ្ងៃអង្គារ · ក្តីស្រមៃពណ៌ផ្កាឈូក", icon: "❀", swatch: "#eda8b7" },
  { id: "weekday-wednesday", en: "Wednesday · Blue Butterfly", km: "ថ្ងៃពុធ · មេអំបៅពណ៌ខៀវ", icon: "❦", swatch: "#88cddd" },
  { id: "weekday-thursday", en: "Thursday · Lavender Dusk", km: "ថ្ងៃព្រហស្បតិ៍ · ពន្លឺល្ងាចពណ៌ស្វាយ", icon: "☾", swatch: "#c5b2ed" },
  { id: "weekday-friday", en: "Friday · Moonlit Lotus", km: "ថ្ងៃសុក្រ · ផ្កាឈូកក្រោមពន្លឺចន្ទ", icon: "✿", swatch: "#c7d4f6" },
  { id: "weekday-saturday", en: "Saturday · Rose-Gold Orchid", km: "ថ្ងៃសៅរ៍ · ផ្កាអ័រគីដេពណ៌មាសផ្កាឈូក", icon: "❀", swatch: "#edbfaa" },
  { id: "weekday-sunday", en: "Sunday · Ivory Chandelier", km: "ថ្ងៃអាទិត្យ · ចង្កៀងគ្រីស្តាល់", icon: "✧", swatch: "#e8d7ba" },
] as const;
export type WeekdayThemeId = (typeof WEEKDAY_THEMES)[number]["id"];

export function resolveWeekdayTheme(day: string, options: {
  enabled: boolean; hasEvent: boolean; birthdays: readonly string[]; relationshipStart: string;
}): WeekdayThemeId | null {
  if (!options.enabled || options.hasEvent || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const date = new Date(day + "T00:00:00Z");
  if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== day) return null;
  const md = day.slice(5);
  const elapsed = (date.valueOf() - Date.parse(options.relationshipStart)) / 86_400_000;
  if (options.birthdays.includes(md) ||
      (day > options.relationshipStart && md === options.relationshipStart.slice(5)) ||
      [100, 500, 1000, 2000, 3000, 4000, 5000].includes(elapsed)) return null;
  return WEEKDAY_THEMES[(date.getUTCDay() + 6) % 7].id;
}

export function isWeekdayTheme(value: unknown): value is WeekdayThemeId {
  return WEEKDAY_THEMES.some(theme => theme.id === value);
}
export type ManualThemeId = DisplayThemeId | WeekdayThemeId | "original";
export type VisitorThemeMode = "auto" | "original" | "manual";

export type FestivalPreferences = {
  mode: VisitorThemeMode;
  manualTheme: ManualThemeId;
};

export type FestivalScheduleRow = {
  id: string;
  festival_id: FestivalThemeId;
  name_en: string;
  name_km: string;
  start_date: string | null;
  end_date: string | null;
  applicable_year: number;
  source_url: string | null;
  verification_status: "awaiting_confirmation" | "verified";
  last_verified_at: string | null;
  theme_id: FestivalThemeId;
  priority: number;
  enabled: boolean;
};

// Only the already-public verified calendar is cached. Refresh it on every
// visit; the bounded cache bridges slow or temporarily unavailable networks.
export const FESTIVAL_CALENDAR_CACHE_KEY = "our-memories-festival-calendar-v1";
export const FESTIVAL_CALENDAR_CACHE_MAX_AGE = 6 * 60 * 60_000;

export function verifiedFestivalRows(value: unknown, year: number): FestivalScheduleRow[] | null {
  if (!Array.isArray(value) || value.length > 50) return null;
  const valid = value.every((item: unknown) => {
    if (typeof item !== "object" || item === null) return false;
    const row = item as Record<string, unknown>;
    return (
      typeof row.id === "string" &&
      FESTIVAL_THEMES.some(theme => theme.id === row.festival_id) &&
      row.theme_id === row.festival_id &&
      typeof row.name_en === "string" && typeof row.name_km === "string" &&
      (row.start_date === null || typeof row.start_date === "string") &&
      (row.end_date === null || typeof row.end_date === "string") &&
      row.applicable_year === year &&
      (row.source_url === null || typeof row.source_url === "string") &&
      row.verification_status === "verified" &&
      (row.last_verified_at === null || typeof row.last_verified_at === "string") &&
      typeof row.priority === "number" && Number.isFinite(row.priority) &&
      typeof row.enabled === "boolean"
    );
  });
  if (!valid) return null;
  // Copy only public calendar fields, not unexpected values in the response.
  return (value as FestivalScheduleRow[]).map(row => ({
    id: row.id, festival_id: row.festival_id, theme_id: row.theme_id,
    name_en: row.name_en, name_km: row.name_km, applicable_year: row.applicable_year,
    start_date: row.start_date, end_date: row.end_date, source_url: row.source_url,
    priority: row.priority, verification_status: row.verification_status,
    last_verified_at: row.last_verified_at, enabled: row.enabled,
  }));
}

export type CachedFestivalCalendar = {
  year: number; savedAt: number; events: FestivalScheduleRow[];
};

export function readFestivalCalendarCache(raw: string | null, year: number, now: number): CachedFestivalCalendar | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const cache = value as Record<string, unknown>;
    if (cache.year !== year || typeof cache.savedAt !== "number" ||
        !Number.isFinite(cache.savedAt) || cache.savedAt > now ||
        now - cache.savedAt > FESTIVAL_CALENDAR_CACHE_MAX_AGE) return null;
    const events = verifiedFestivalRows(cache.events, year);
    return events === null ? null : { year, savedAt: cache.savedAt, events };
  } catch { return null; }
}

export type FestivalOccurrence = {
  id: FestivalThemeId;
  themeId: FestivalThemeId;
  nameEn: string;
  nameKm: string;
  startDate: string;
  endDate: string;
  priority: number;
  sourceUrl: string | null;
  verified: boolean;
};

export function formatFestivalEndDate(date: string, language: "en" | "km") {
  if (language === "km") {
    const [year, month, day] = date.split("-").map(Number);
    const formatKhmerNumber = (value: number) =>
      String(value).replace(/\d/g, (digit) => KHMER_DIGITS[Number(digit)]);
    return `${formatKhmerNumber(day)} ${KHMER_MONTHS[month - 1]} ${formatKhmerNumber(year)}`;
  }

  return new Intl.DateTimeFormat("en", {
    timeZone: FESTIVAL_TIME_ZONE,
    dateStyle: "long",
  }).format(new Date(`${date}T12:00:00Z`));
}

export const DEFAULT_FESTIVAL_PREFERENCES: FestivalPreferences = {
  mode: "auto",
  manualTheme: "original",
};

export function getCambodiaDate(date: Date): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: FESTIVAL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
}

export function getCambodiaYear(date: Date): number {
  return Number(getCambodiaDate(date).slice(0, 4));
}

function isWithinRange(date: string, start: string, end: string): boolean {
  return date >= start && date <= end;
}

function fixedOccurrence(
  festival: AnnualFestivalTheme,
  year: number,
): FestivalOccurrence {
  return {
    id: festival.id,
    themeId: festival.id,
    nameEn: festival.en,
    nameKm: festival.km,
    startDate: `${year}-${festival.annual.start}`,
    endDate: `${year}-${festival.annual.end}`,
    priority: festival.priority,
    sourceUrl: null,
    verified: true,
  };
}

export function getFixedFestivalSchedule(year: number): FestivalOccurrence[] {
  return FESTIVAL_THEMES.filter(isAnnualFestival).map((festival) =>
    fixedOccurrence(festival, year),
  );
}

export function resolveFestivalEvent(
  date: Date,
  schedules: readonly FestivalScheduleRow[] = [],
): FestivalOccurrence | null {
  const cambodiaDate = getCambodiaDate(date);
  const year = Number(cambodiaDate.slice(0, 4));
  const verifiedSchedules = schedules.filter(
    (schedule) =>
      schedule.applicable_year === year &&
      schedule.verification_status === "verified" &&
      schedule.start_date !== null &&
      schedule.end_date !== null,
  );
  const byFestival = new Map(
    verifiedSchedules.map((schedule) => [schedule.festival_id, schedule]),
  );

  const matches = FESTIVAL_THEMES.flatMap((festival) => {
    const override = byFestival.get(festival.id);
    if (override) {
      if (!override.enabled) return [];
      return isWithinRange(
        cambodiaDate,
        override.start_date!,
        override.end_date!,
      )
        ? [
            {
              id: festival.id,
              themeId: override.theme_id,
              nameEn: override.name_en,
              nameKm: override.name_km,
              startDate: override.start_date!,
              endDate: override.end_date!,
              priority: override.priority,
              sourceUrl: override.source_url,
              verified: true,
            },
          ]
        : [];
    }

    if (!isAnnualFestival(festival)) return [];
    const fallback = fixedOccurrence(festival, year);
    return isWithinRange(cambodiaDate, fallback.startDate, fallback.endDate)
      ? [fallback]
      : [];
  }).sort((left, right) => right.priority - left.priority);

  return matches[0] ?? null;
}

export function getRemainingFestivalDays(
  currentCambodiaDate: string,
  endDate: string,
): number {
  const current = Date.parse(`${currentCambodiaDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  return Math.max(0, Math.floor((end - current) / 86_400_000));
}

const FIXED_CALENDAR = getFixedFestivalSchedule(2000).map((event) => ({
  id: event.id,
  start: event.startDate.slice(5),
  end: event.endDate.slice(5),
  priority: event.priority,
}));

const BOOTSTRAP_CALENDAR = JSON.stringify(FIXED_CALENDAR).replace(
  /</g,
  "\\u003c",
);

export const FESTIVAL_THEME_BOOTSTRAP = `(() => {
  const root = document.documentElement;
  try {
    const key = ${JSON.stringify(FESTIVAL_PREFERENCES_KEY)};
    const calendar = ${BOOTSTRAP_CALENDAR};
    const festivalIds = ${JSON.stringify(DISPLAY_THEMES.map(festival => festival.id))};
    const weekdayIds = ${JSON.stringify(WEEKDAY_THEMES.map(theme => theme.id))};
    let mode = "auto", manualTheme = "original";
    // Storage can be unavailable or contain an old preference. That must not
    // prevent a known recurring celebration from activating at first paint.
    try {
      const raw = localStorage.getItem(key);
      const saved = raw ? JSON.parse(raw) : null;
      if (saved && typeof saved === "object") {
        mode = saved.mode === "manual" || saved.mode === "original" ? saved.mode : "auto";
        manualTheme = saved.manualTheme === "original" || festivalIds.includes(saved.manualTheme) || weekdayIds.includes(saved.manualTheme) ? saved.manualTheme : "original";
      }
    } catch {}
    const parts = new Intl.DateTimeFormat("en", {timeZone:${JSON.stringify(FESTIVAL_TIME_ZONE)}, year:"numeric", month:"2-digit", day:"2-digit"}).formatToParts(new Date());
    const date = parts.find(x => x.type === "year").value + "-" + parts.find(x => x.type === "month").value + "-" + parts.find(x => x.type === "day").value;
    const md = date.slice(5);
    const manualWeekday = mode === "manual" && weekdayIds.includes(manualTheme);
    const active = mode === "original" ? null : mode === "manual" ? (festivalIds.includes(manualTheme) ? manualTheme : null) : (${JSON.stringify(lunarDates)}.includes(date) ? "chinese-new-year" : calendar.filter(x => x.start <= md && x.end >= md).sort((a,b) => b.priority-a.priority)[0]?.id || null);
    root.dataset.festivalMode = mode;
    root.dataset.festivalTheme = active || "original";
    const admin = location.pathname.startsWith("/admin") || location.pathname === "/preview-admin";
    if (manualWeekday && !admin) root.dataset.weekdayTheme = manualTheme;
    else delete root.dataset.weekdayTheme;
  } catch {
    root.dataset.festivalMode = "auto";
    root.dataset.festivalTheme = "original";
    delete root.dataset.weekdayTheme;
  }
})();`;
