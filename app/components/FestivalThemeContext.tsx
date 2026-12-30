"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  DEFAULT_FESTIVAL_PREFERENCES,
  FESTIVAL_PREFERENCES_EVENT,
  FESTIVAL_PREFERENCES_KEY,
  FESTIVAL_CALENDAR_CACHE_KEY,
  FESTIVAL_CALENDAR_CACHE_MAX_AGE,
  readFestivalCalendarCache,
  verifiedFestivalRows,
  type CachedFestivalCalendar,
  DISPLAY_THEMES,
  FESTIVAL_THEMES,
  getCambodiaDate,
  getCambodiaYear,
  scheduledTheme,
  resolveWeekdayTheme,
  isWeekdayTheme,
  type WeekdayThemeId,
  type FestivalScheduleRow,
  type DisplayThemeId,
  type ManualThemeId,
  type VisitorThemeMode,
} from "../../config/festivalThemes";

type FestivalThemeContextValue = FestivalPreferences & {
  activeTheme: DisplayThemeId | null;
  activeWeekday: WeekdayThemeId | null;
  activeEvent: ReturnType<typeof scheduledTheme>;
  currentCambodiaDate: string | null;
  awaitingConfirmation: string[];
  calendarLoading: boolean;
  calendarError: boolean;
  setMode: (mode: VisitorThemeMode) => void;
  setManualTheme: (theme: ManualThemeId) => void;
  backToOriginal: () => void;
};

type FestivalPreferences = {
  mode: VisitorThemeMode;
  manualTheme: ManualThemeId;
};

const DEFAULT_SNAPSHOT = JSON.stringify(DEFAULT_FESTIVAL_PREFERENCES);
const FestivalThemeContext = createContext<FestivalThemeContextValue | null>(
  null,
);

// Preferences still work for the current page if browser storage is blocked.
let inMemorySnapshot = DEFAULT_SNAPSHOT;
let useMemorySnapshot = false;

function getPreferenceSnapshot() {
  if (useMemorySnapshot) return inMemorySnapshot;
  try { return window.localStorage.getItem(FESTIVAL_PREFERENCES_KEY) ?? DEFAULT_SNAPSHOT; }
  catch { return inMemorySnapshot; }
}

function getServerPreferenceSnapshot() {
  return DEFAULT_SNAPSHOT;
}

function subscribeToPreferences(callback: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === FESTIVAL_PREFERENCES_KEY || event.key === null)
      callback();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(FESTIVAL_PREFERENCES_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(FESTIVAL_PREFERENCES_EVENT, callback);
  };
}

function parsePreferences(value: string): FestivalPreferences {
  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null) {
      return DEFAULT_FESTIVAL_PREFERENCES;
    }

    const record = parsed as Record<string, unknown>;
    const mode: VisitorThemeMode =
      record.mode === "original" || record.mode === "manual"
        ? record.mode
        : "auto";
    const isKnownTheme =
      record.manualTheme === "original" ||
      isWeekdayTheme(record.manualTheme) || DISPLAY_THEMES.some((theme) => theme.id === record.manualTheme);

    return {
      mode,
      manualTheme: isKnownTheme
        ? (record.manualTheme as ManualThemeId)
        : "original",
    };
  } catch {
    return DEFAULT_FESTIVAL_PREFERENCES;
  }
}

function persistPreferences(preferences: FestivalPreferences) {
  inMemorySnapshot = JSON.stringify(preferences);
  try {
    window.localStorage.setItem(FESTIVAL_PREFERENCES_KEY, inMemorySnapshot);
    useMemorySnapshot = false;
  } catch { useMemorySnapshot = true; }
  window.dispatchEvent(new Event(FESTIVAL_PREFERENCES_EVENT));
}

import { StoryReady, useStory } from "./StoryProvider";
import { RELATIONSHIP_START_DATE } from "../data/story";
import { usePathname } from "next/navigation";
import { watchCambodiaDay } from "./watchCambodiaDay";
export function FestivalThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { engagement, wedding, birthdays, decor } = useStory();
  const storyReady = useContext(StoryReady);
  const path = usePathname();
  const admin = path.startsWith("/admin") || path === "/preview-admin";
  const snapshot = useSyncExternalStore(
    subscribeToPreferences,
    getPreferenceSnapshot,
    getServerPreferenceSnapshot,
  );
  const preferences = useMemo(() => parsePreferences(snapshot), [snapshot]);
  const [now, setNow] = useState<number | null>(null);
  const [calendarEvents, setCalendarEvents] = useState<FestivalScheduleRow[]>(
    [],
  );
  const [calendarYearLoaded, setCalendarYearLoaded] = useState<number | null>(
    null,
  );
  const [calendarErrorYear, setCalendarErrorYear] = useState<number | null>(
    null,
  );
  const currentCambodiaDate =
    now === null ? null : getCambodiaDate(new Date(now));
  const currentYear = now === null ? null : getCambodiaYear(new Date(now));
  const calendarLoading =
    currentYear === null || calendarYearLoaded !== currentYear;
  const calendarError =
    currentYear !== null && calendarErrorYear === currentYear;

  const activeEvent =
    preferences.mode === "auto" && now !== null
      ? scheduledTheme(new Date(now), calendarEvents, {
          engagement,
          wedding,
          decor,
        })
      : null;
  const activeTheme =
    preferences.mode === "original"
      ? null
      : preferences.mode === "manual"
        ? preferences.manualTheme === "original" || isWeekdayTheme(preferences.manualTheme)
          ? null
          : preferences.manualTheme
        : (activeEvent?.themeId ?? null);
  const activeWeekday =
    preferences.mode === "manual" && isWeekdayTheme(preferences.manualTheme) ? preferences.manualTheme :
    preferences.mode === "auto" && currentCambodiaDate && storyReady && !calendarLoading
      ? resolveWeekdayTheme(currentCambodiaDate, { enabled: decor.weekly, hasEvent: !!activeEvent, birthdays, relationshipStart: RELATIONSHIP_START_DATE })
      : null;

  useEffect(() => {
    const visibility = () => document.documentElement.toggleAttribute("data-tab-hidden", document.hidden);
    document.addEventListener("visibilitychange", visibility);
    visibility();
    const stop = watchCambodiaDay(() => setNow(Date.now()));
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      stop();
    };
  }, []);

  useEffect(() => {
    if (currentYear === null) return;
    let active = true;
    let latest: CachedFestivalCalendar | null = null;
    try {
      latest = readFestivalCalendarCache(window.localStorage.getItem(FESTIVAL_CALENDAR_CACHE_KEY), currentYear, Date.now());
    } catch { /* Browser storage may be unavailable. */ }
    const cached = latest;
    if (cached) queueMicrotask(() => {
      if (!active) return;
      setCalendarEvents(cached.events);
      setCalendarYearLoaded(currentYear);
      setCalendarErrorYear(null);
    });

    let sequence = 0;
    let pending: AbortController | null = null;
    async function loadCalendar() {
      const request = ++sequence;
      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      const timeout = window.setTimeout(() => controller.abort(), 5000);
      try {
        const response = await fetch(
          `/api/festival-calendar?year=${currentYear}`,
          { cache: "no-store", signal: controller.signal },
        );
        if (!response.ok) throw new Error("Festival calendar request failed.");
        const result: unknown = await response.json();
        const events = result && typeof result === "object"
          ? verifiedFestivalRows((result as { events?: unknown }).events, currentYear!)
          : null;
        if (events === null) throw new Error("Festival calendar response was invalid.");
        if (!active || request !== sequence) return;
        latest = { year: currentYear!, savedAt: Date.now(), events };
        setCalendarEvents(events);
        setCalendarErrorYear(null);
        try { window.localStorage.setItem(FESTIVAL_CALENDAR_CACHE_KEY, JSON.stringify(latest)); } catch {}
      } catch {
        if (!active || request !== sequence) return;
        // A recent verified response is safe as a short bridge. Never guess
        // a managed celebration or continue using an expired cached schedule.
        const now = Date.now();
        if (!latest || latest.savedAt > now || now - latest.savedAt > FESTIVAL_CALENDAR_CACHE_MAX_AGE) {
          latest = null;
          setCalendarEvents([]);
        }
        setCalendarErrorYear(currentYear);
      } finally {
        window.clearTimeout(timeout);
        if (active && request === sequence) {
          pending = null;
          setCalendarYearLoaded(currentYear);
        }
      }
    }

    void loadCalendar();
    const wake = () => {
      if (!document.hidden) void loadCalendar();
    };
    document.addEventListener("visibilitychange", wake);
    const refresh = window.setInterval(() => {
      wake();
    }, 5 * 60_000);
    return () => {
      active = false;
      pending?.abort();
      document.removeEventListener("visibilitychange", wake);
      window.clearInterval(refresh);
    };
  }, [currentYear]);

  useEffect(() => {
    // The inline script already restored the saved preference. Wait until
    // the client clock is initialized instead of flashing the SSR default.
    if (now === null) return;
    const root = document.documentElement;
    root.dataset.festivalMode = preferences.mode;
    root.dataset.festivalTheme = activeTheme ?? "original";
    if (activeWeekday && !admin) root.dataset.weekdayTheme = activeWeekday;
    else delete root.dataset.weekdayTheme;
  }, [activeTheme, activeWeekday, admin, now, preferences.mode]);

  const awaitingConfirmation = useMemo(
    () =>
      FESTIVAL_THEMES.filter(
        (festival) =>
          !festival.annual &&
          !calendarEvents.some(
            (event) =>
              event.applicable_year === currentYear &&
              event.festival_id === festival.id &&
              event.verification_status === "verified",
          ),
      ).map((festival) => festival.id),
    [calendarEvents, currentYear],
  );

  const value = useMemo<FestivalThemeContextValue>(
    () => ({
      ...preferences,
      activeTheme,
      activeWeekday,
      activeEvent,
      currentCambodiaDate,
      awaitingConfirmation,
      calendarLoading,
      calendarError,
      setMode: (mode) => persistPreferences({ ...preferences, mode }),
      setManualTheme: (manualTheme) =>
        persistPreferences({ mode: "manual", manualTheme }),
      backToOriginal: () =>
        persistPreferences({ mode: "original", manualTheme: "original" }),
    }),
    [
      activeEvent,
      activeTheme,
      activeWeekday,
      awaitingConfirmation,
      calendarError,
      calendarLoading,
      currentCambodiaDate,
      preferences,
    ],
  );

  return (
    <FestivalThemeContext.Provider value={value}>
      {children}
    </FestivalThemeContext.Provider>
  );
}

export function useFestivalTheme() {
  const context = useContext(FestivalThemeContext);
  if (!context) {
    throw new Error(
      "useFestivalTheme must be used inside FestivalThemeProvider",
    );
  }
  return context;
}
