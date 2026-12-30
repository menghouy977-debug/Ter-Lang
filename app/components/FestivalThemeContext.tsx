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

function getPreferenceSnapshot() {
  return (
    window.localStorage.getItem(FESTIVAL_PREFERENCES_KEY) ?? DEFAULT_SNAPSHOT
  );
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

function isScheduleRow(value: unknown): value is FestivalScheduleRow {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.festival_id === "string" &&
    FESTIVAL_THEMES.some((theme) => theme.id === record.festival_id) &&
    record.theme_id === record.festival_id &&
    typeof record.name_en === "string" &&
    typeof record.name_km === "string" &&
    (record.start_date === null || typeof record.start_date === "string") &&
    (record.end_date === null || typeof record.end_date === "string") &&
    typeof record.applicable_year === "number" &&
    (record.source_url === null || typeof record.source_url === "string") &&
    record.verification_status === "verified" &&
    (record.last_verified_at === null ||
      typeof record.last_verified_at === "string") &&
    typeof record.priority === "number" &&
    typeof record.enabled === "boolean"
  );
}

function persistPreferences(preferences: FestivalPreferences) {
  window.localStorage.setItem(
    FESTIVAL_PREFERENCES_KEY,
    JSON.stringify(preferences),
  );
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

    let sequence = 0;
    async function loadCalendar() {
      const request = ++sequence;
      try {
        const response = await fetch(
          `/api/festival-calendar?year=${currentYear}`,
          { cache: "no-store" },
        );
        if (!response.ok) throw new Error("Festival calendar request failed.");
        const result: unknown = await response.json();
        if (
          typeof result !== "object" ||
          result === null ||
          !Array.isArray((result as { events?: unknown }).events) ||
          !(result as { events: unknown[] }).events.every(isScheduleRow)
        ) {
          throw new Error("Festival calendar response was invalid.");
        }
        if (!active || request !== sequence) return;
        setCalendarEvents((result as { events: FestivalScheduleRow[] }).events);
        setCalendarErrorYear(null);
      } catch {
        if (!active || request !== sequence) return;
        // Retain the last successfully verified schedule during transient failures.
        setCalendarErrorYear(currentYear);
      } finally {
        if (active && request === sequence) setCalendarYearLoaded(currentYear);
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
      document.removeEventListener("visibilitychange", wake);
      window.clearInterval(refresh);
    };
  }, [currentYear]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.festivalMode = preferences.mode;
    if (preferences.mode === "auto" && now === null) return;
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
