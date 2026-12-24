export const FESTIVAL_TIME_ZONE = "Asia/Phnom_Penh";
export const FESTIVAL_PREFERENCES_KEY = "our-memories-festival-preferences";
export const FESTIVAL_PREFERENCES_EVENT = "our-memories-festival-preferences-change";

export type FestivalThemeId =
  | "khmer-new-year"
  | "pchum-ben"
  | "visak-bochea"
  | "water-festival"
  | "valentines-day"
  | "halloween"
  | "christmas"
  | "international-new-year";

type FestivalRange = { start: string; end: string };

export type FestivalThemeDefinition = {
  id: FestivalThemeId;
  en: string;
  km: string;
  icon: string;
  priority: number;
  annual?: FestivalRange;
  lunarByYear?: Record<number, FestivalRange>;
};

export const FESTIVAL_THEMES: FestivalThemeDefinition[] = [
  {
    id: "khmer-new-year",
    en: "Khmer New Year",
    km: "បុណ្យចូលឆ្នាំខ្មែរ",
    icon: "🎊",
    priority: 100,
    annual: { start: "04-14", end: "04-16" },
  },
  {
    id: "pchum-ben",
    en: "Pchum Ben",
    km: "បុណ្យភ្ជុំបិណ្ឌ",
    icon: "🪷",
    priority: 90,
    lunarByYear: {
      2026: { start: "2026-10-10", end: "2026-10-12" },
      2027: { start: "2027-09-29", end: "2027-10-01" },
    },
  },
  {
    id: "visak-bochea",
    en: "Visak Bochea",
    km: "បុណ្យវិសាខបូជា",
    icon: "☸",
    priority: 85,
    lunarByYear: {
      2026: { start: "2026-05-04", end: "2026-05-04" },
      2027: { start: "2027-05-20", end: "2027-05-20" },
    },
  },
  {
    id: "water-festival",
    en: "Water Festival",
    km: "បុណ្យអុំទូក",
    icon: "🌊",
    priority: 80,
    lunarByYear: {
      2026: { start: "2026-11-23", end: "2026-11-25" },
      2027: { start: "2027-11-12", end: "2027-11-14" },
    },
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
    annual: { start: "12-24", end: "12-26" },
  },
  {
    id: "international-new-year",
    en: "International New Year",
    km: "បុណ្យចូលឆ្នាំសកល",
    icon: "✦",
    priority: 60,
    annual: { start: "12-31", end: "01-01" },
  },
];

export const LUNAR_DATE_SOURCES = [
  "https://www.officeholidays.com/countries/cambodia/2026",
  "https://www.officeholidays.com/countries/cambodia/2027",
  "https://www.timeanddate.com/holidays/cambodia/2026",
  "https://www.timeanddate.com/holidays/cambodia/2027",
] as const;

export type VisitorThemeMode = "auto" | "original" | "manual";
export type ManualThemeId = FestivalThemeId | "original";

export type FestivalPreferences = {
  mode: VisitorThemeMode;
  manualTheme: ManualThemeId;
};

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
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isWithinRange(date: string, range: FestivalRange) {
  if (range.start.includes("-") && range.start.length === 10) {
    return date >= range.start && date <= range.end;
  }

  const monthDay = date.slice(5);
  return range.start <= range.end
    ? monthDay >= range.start && monthDay <= range.end
    : monthDay >= range.start || monthDay <= range.end;
}

export function resolveFestivalTheme(date: Date): FestivalThemeId | null {
  const cambodiaDate = getCambodiaDate(date);
  const year = Number(cambodiaDate.slice(0, 4));
  const matching = FESTIVAL_THEMES.filter((festival) => {
    const lunarRange = festival.lunarByYear?.[year];
    if (lunarRange && isWithinRange(cambodiaDate, lunarRange)) return true;
    return festival.annual
      ? isWithinRange(cambodiaDate, festival.annual)
      : false;
  }).sort((left, right) => right.priority - left.priority);

  return matching[0]?.id ?? null;
}

const BOOTSTRAP_CALENDAR = JSON.stringify(
  FESTIVAL_THEMES.map(({ id, priority, annual, lunarByYear }) => ({
    id,
    priority,
    annual,
    lunarByYear,
  })),
).replace(/</g, "\\u003c");

export const FESTIVAL_THEME_BOOTSTRAP = `(()=>{try{const key=${JSON.stringify(
  FESTIVAL_PREFERENCES_KEY,
)};const calendar=${BOOTSTRAP_CALENDAR};const root=document.documentElement;const ids=calendar.map(x=>x.id);let p={mode:"auto",manualTheme:"original"};const raw=localStorage.getItem(key);if(raw){const v=JSON.parse(raw);if(v&&["auto","original","manual"].includes(v.mode)&&((v.manualTheme==="original")||ids.includes(v.manualTheme))){p={mode:v.mode,manualTheme:v.manualTheme}}}const parts=new Intl.DateTimeFormat("en",{timeZone:${JSON.stringify(
  FESTIVAL_TIME_ZONE,
)},year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const d=parts.find(x=>x.type==="year").value+"-"+parts.find(x=>x.type==="month").value+"-"+parts.find(x=>x.type==="day").value;const y=Number(d.slice(0,4));const matches=(r)=>{if(r.start.length===10)return d>=r.start&&d<=r.end;const md=d.slice(5);return r.start<=r.end?md>=r.start&&md<=r.end:md>=r.start||md<=r.end};const active=p.mode==="original"?null:p.mode==="manual"?(p.manualTheme==="original"?null:p.manualTheme):(calendar.filter(x=>{const lunar=x.lunarByYear&&x.lunarByYear[y];return lunar?matches(lunar):x.annual?matches(x.annual):false}).sort((a,b)=>b.priority-a.priority)[0]?.id||null);root.dataset.festivalMode=p.mode;root.dataset.festivalTheme=active||"original"}catch{document.documentElement.dataset.festivalMode="auto";document.documentElement.dataset.festivalTheme="original"}})();`;
