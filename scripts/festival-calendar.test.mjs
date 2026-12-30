import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(
  new URL("../config/festivalThemes.ts", import.meta.url),
  "utf8",
);
const javascript = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ES2022,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
const calendar = await import(
  `data:text/javascript;base64,${Buffer.from(javascript).toString("base64")}`
);

function day(date) {
  return new Date(`${date}T12:00:00.000Z`);
}

function managedSchedule(overrides = {}) {
  return {
    id: "schedule-1",
    festival_id: "pchum-ben",
    name_en: "Pchum Ben",
    name_km: "បុណ្យភ្ជុំបិណ្ឌ",
    start_date: "2027-09-29",
    end_date: "2027-10-01",
    applicable_year: 2027,
    source_url: "https://example.gov.kh/calendar/2027",
    verification_status: "verified",
    last_verified_at: "2026-12-25T00:00:00.000Z",
    theme_id: "pchum-ben",
    priority: 90,
    enabled: true,
    ...overrides,
  };
}

test("Cambodia date conversion honors the Phnom Penh midnight boundary", () => {
  assert.equal(
    calendar.getCambodiaDate(new Date("2026-02-13T16:59:59.000Z")),
    "2026-02-13",
  );
  assert.equal(
    calendar.getCambodiaDate(new Date("2026-02-13T17:00:00.000Z")),
    "2026-02-14",
  );
  assert.equal(
    calendar.getCambodiaDate(new Date("2026-12-31T17:00:00.000Z")),
    "2027-01-01",
  );
  assert.equal(
    calendar.resolveFestivalEvent(new Date("2028-02-13T17:00:00.000Z"))?.id,
    "valentines-day",
  );
  assert.equal(
    calendar.resolveFestivalEvent(new Date("2028-02-14T17:00:00.000Z")),
    null,
  );
});

test("fixed Gregorian festivals recur across supported and future years", () => {
  for (const year of [2026, 2027, 2028, 2029, 2030, 2042]) {
    assert.equal(
      calendar.resolveFestivalEvent(day(`${year}-02-14`))?.id,
      "valentines-day",
    );
    assert.equal(
      calendar.resolveFestivalEvent(day(`${year}-10-31`))?.id,
      "halloween",
    );
    assert.equal(
      calendar.resolveFestivalEvent(day(`${year}-12-25`))?.id,
      "christmas",
    );
    assert.equal(
      calendar.resolveFestivalEvent(day(`${year}-01-01`))?.id,
      "international-new-year",
    );
  }
});

test("one-day fixed festivals do not remain active before or after their date", () => {
  for (const date of [
    "2026-02-13",
    "2026-02-15",
    "2026-10-30",
    "2026-11-01",
    "2026-12-24",
    "2026-12-26",
    "2026-12-31",
  ]) {
    assert.equal(calendar.resolveFestivalEvent(day(date)), null, date);
  }
});

test("February transitions, leap days, and unknown lunar dates do not guess festivals", () => {
  for (const date of [
    "2028-02-28",
    "2028-02-29",
    "2028-03-01",
    "2032-02-28",
    "2032-02-29",
    "2032-03-01",
    "2026-05-04",
    "2027-09-29",
    "2030-10-01",
  ]) {
    assert.equal(calendar.resolveFestivalEvent(day(date)), null, date);
  }
});

test("only verified enabled yearly schedules activate managed festivals", () => {
  assert.equal(
    calendar.resolveFestivalEvent(day("2027-09-29"), [managedSchedule()])?.id,
    "pchum-ben",
  );
  assert.equal(
    calendar.resolveFestivalEvent(day("2027-10-02"), [managedSchedule()]),
    null,
  );
  assert.equal(
    calendar.resolveFestivalEvent(day("2027-09-29"), [
      managedSchedule({ enabled: false }),
    ]),
    null,
  );
  assert.equal(
    calendar.resolveFestivalEvent(day("2027-09-29"), [
      managedSchedule({ verification_status: "awaiting_confirmation" }),
    ]),
    null,
  );
});

test("overlapping verified schedules use their configured priority", () => {
  const overlap = managedSchedule({
    festival_id: "khmer-new-year",
    name_en: "Khmer New Year",
    name_km: "បុណ្យចូលឆ្នាំខ្មែរ",
    start_date: "2026-10-31",
    end_date: "2026-10-31",
    applicable_year: 2026,
    theme_id: "khmer-new-year",
    priority: 120,
  });
  assert.equal(
    calendar.resolveFestivalEvent(day("2026-10-31"), [overlap])?.id,
    "khmer-new-year",
  );
});

test("remaining days are measured as Cambodian calendar days", () => {
  assert.equal(
    calendar.getRemainingFestivalDays("2026-12-24", "2026-12-25"),
    1,
  );
  assert.equal(
    calendar.getRemainingFestivalDays("2026-12-25", "2026-12-25"),
    0,
  );
});

test("festival end dates use Khmer month names and digits when localized", () => {
  assert.equal(
    calendar.formatFestivalEndDate("2026-12-25", "km"),
    "២៥ ធ្នូ ២០២៦",
  );
  assert.equal(
    calendar.formatFestivalEndDate("2026-12-25", "en"),
    "December 25, 2026",
  );
});

test("annual celebrations follow Phnom Penh midnight and start year", () => {
  const event = (iso) =>
    calendar.resolveHomeEvent(new Date(iso), [], {
      engagement: "2027-04-06",
      wedding: "2027-12-25",
    })?.themeId;
  assert.equal(event("2026-12-25"), "christmas");
  assert.equal(event("2027-12-24T16:59Z"), undefined);
  assert.equal(event("2027-12-24T17:00Z"), "wedding");
  assert.equal(event("2027-12-25T17:00Z"), undefined);
  assert.equal(event("2028-04-06"), "engagement");
});

test("Chinese New Year uses Phnom Penh midnight and varies by year", () => {
  const theme = (date) =>
    calendar.resolveHomeEvent(new Date(date), [], {
      engagement: "",
      wedding: "",
    })?.themeId;
  assert.equal(theme("2027-02-05T16:59Z"), undefined);
  assert.equal(theme("2027-02-05T17:00Z"), "chinese-new-year");
  assert.equal(theme("2027-02-06T17:00Z"), undefined);
  assert.equal(theme("2030-02-03"), "chinese-new-year");
  assert.equal(theme("2028-01-26"), "chinese-new-year");
});

test("admin lead and extension preserve the actual celebration date", () => {
  const story = {
    engagement: "2027-06-09",
    wedding: "",
    decor: { before: 2, after: 1 },
  };
  const get = (date) => calendar.scheduledTheme(day(date), [], story);
  assert.equal(get("2027-06-06"), null);
  assert.equal(get("2027-06-07").startDate, "2027-06-09");
  assert.equal(get("2027-06-09").endDate, "2027-06-10");
  assert.equal(get("2027-06-10").themeId, "engagement");
  assert.equal(get("2027-06-11"), null);
  assert.equal(get("2026-12-31").themeId, "international-new-year");
});

test("ordinary days cycle through seven distinct Khmer-time weekday designs", () => {
  const options = { enabled: true, hasEvent: false, birthdays: [], relationshipStart: "2025-07-14" };
  const week = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  for (const [index, name] of week.entries()) {
    const date = new Date(Date.UTC(2026, 11, 14 + index));
    assert.equal(calendar.resolveWeekdayTheme(calendar.getCambodiaDate(date), options), "weekday-" + name);
  }
  assert.equal(calendar.resolveWeekdayTheme(calendar.getCambodiaDate(new Date("2026-12-13T16:59:59Z")), options), "weekday-sunday");
  assert.equal(calendar.resolveWeekdayTheme(calendar.getCambodiaDate(new Date("2026-12-13T17:00:00Z")), options), "weekday-monday");
  assert.equal(calendar.resolveWeekdayTheme("2026-12-14", {...options, enabled:false}), null);
  assert.equal(calendar.resolveWeekdayTheme("2026-12-14", {...options, hasEvent:true}), null);
  assert.equal(calendar.resolveWeekdayTheme("2026-12-14", {...options, birthdays:["12-14"]}), null);
  assert.equal(calendar.resolveWeekdayTheme("2026-07-14", options), null);
  assert.equal(calendar.resolveWeekdayTheme("2025-10-22", options), null);
  assert.equal(calendar.resolveWeekdayTheme("2026-02-30", options), null);
  assert.equal(new Set(calendar.WEEKDAY_THEMES.map(v=>v.swatch)).size, 7);
});

test("manual weekday identifiers are separate from real festival identifiers", () => {
  for (const theme of calendar.WEEKDAY_THEMES) {
    assert.equal(calendar.isWeekdayTheme(theme.id), true);
    assert.equal(calendar.DISPLAY_THEMES.some(f => f.id === theme.id), false);
  }
  for (const invalid of ["original", "christmas", "weekday-fake", null, 4]) assert.equal(calendar.isWeekdayTheme(invalid), false);
});

test("only recent, verified public schedules can be reused while offline", () => {
  const now = 100 * 3600_000;
  const row = managedSchedule({ unexpectedPrivateField: "not public" });
  const raw = JSON.stringify({ year: 2027, savedAt: now - 1000, events: [row] });
  const cache = calendar.readFestivalCalendarCache(raw, 2027, now);
  assert(cache);
  assert.equal(cache.events[0].unexpectedPrivateField, undefined);
  assert.equal(calendar.resolveFestivalEvent(day("2027-09-29"), cache.events)?.id, "pchum-ben");
  assert.equal(calendar.readFestivalCalendarCache(raw, 2028, now), null);
  assert.equal(calendar.readFestivalCalendarCache(raw, 2027, now + 7 * 3600_000), null);
  assert.equal(calendar.readFestivalCalendarCache(raw, 2027, now - 2000), null);
  assert.equal(calendar.readFestivalCalendarCache("invalid", 2027, now), null);
  assert.equal(calendar.verifiedFestivalRows([managedSchedule({ verification_status:"awaiting_confirmation" })], 2027), null);
  assert.equal(calendar.verifiedFestivalRows([managedSchedule({ applicable_year: 2026 })], 2027), null);
});
test("fresh disabled or empty schedules can replace a cached event", () => {
  const now = Date.now();
  const raw = JSON.stringify({ year: 2027, savedAt: now, events: [managedSchedule({ enabled:false })] });
  const cache = calendar.readFestivalCalendarCache(raw, 2027, now);
  assert.equal(calendar.resolveFestivalEvent(day("2027-09-29"), cache.events), null);
  assert.deepEqual(calendar.readFestivalCalendarCache(JSON.stringify({ year:2027,savedAt:now,events:[] }), 2027, now).events, []);
});

function bootstrapFestival(preferences, path = "/", storageFails = false) {
  const dataset = {};
  class FixedDate extends Date {
    constructor(...args) { super(...(args.length ? args : ["2027-01-01T04:00:00Z"])); }
  }
  new Function("document", "location", "localStorage", "Date", calendar.FESTIVAL_THEME_BOOTSTRAP)(
    { documentElement: { dataset } },
    { pathname: path },
    { getItem() { if (storageFails) throw Error("Storage unavailable"); return preferences; } },
    FixedDate,
  );
  return dataset;
}

test("first paint respects each saved weekday theme even on a fixed festival date", () => {
  for (const {id} of calendar.WEEKDAY_THEMES) {
    assert.deepEqual(bootstrapFestival(JSON.stringify({mode:"manual",manualTheme:id})), {
      festivalMode:"manual",festivalTheme:"original",weekdayTheme:id,
    });
  }
});

test("first paint handles manual festival, original and unusable preferences consistently", () => {
  assert.deepEqual(bootstrapFestival(JSON.stringify({mode:"manual",manualTheme:"christmas"})), {festivalMode:"manual",festivalTheme:"christmas"});
  assert.deepEqual(bootstrapFestival(JSON.stringify({mode:"original",manualTheme:"weekday-friday"})), {festivalMode:"original",festivalTheme:"original"});
  assert.deepEqual(bootstrapFestival(JSON.stringify({mode:"manual",manualTheme:"unknown"})), {festivalMode:"manual",festivalTheme:"original"});
  for (const invalid of ["malformed", null, "{}"]) assert.deepEqual(bootstrapFestival(invalid), {festivalMode:"auto",festivalTheme:"international-new-year"});
  assert.deepEqual(bootstrapFestival(null, "/", true), {festivalMode:"auto",festivalTheme:"international-new-year"});
  assert.deepEqual(bootstrapFestival(JSON.stringify({mode:"manual",manualTheme:"weekday-friday"}), "/admin/editor"), {festivalMode:"manual",festivalTheme:"original"});
});
