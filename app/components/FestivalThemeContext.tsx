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
  FESTIVAL_THEMES,
  resolveFestivalTheme,
  type FestivalPreferences,
  type FestivalThemeId,
  type ManualThemeId,
  type VisitorThemeMode,
} from "../../config/festivalThemes";

type FestivalThemeContextValue = FestivalPreferences & {
  activeTheme: FestivalThemeId | null;
  setMode: (mode: VisitorThemeMode) => void;
  setManualTheme: (theme: ManualThemeId) => void;
  backToOriginal: () => void;
};

const DEFAULT_SNAPSHOT = JSON.stringify(DEFAULT_FESTIVAL_PREFERENCES);
const FestivalThemeContext = createContext<FestivalThemeContextValue | null>(null);

function getPreferenceSnapshot() {
  return window.localStorage.getItem(FESTIVAL_PREFERENCES_KEY) ?? DEFAULT_SNAPSHOT;
}

function getServerPreferenceSnapshot() {
  return DEFAULT_SNAPSHOT;
}

function subscribeToPreferences(callback: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === FESTIVAL_PREFERENCES_KEY || event.key === null) callback();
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
      FESTIVAL_THEMES.some((theme) => theme.id === record.manualTheme);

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
  window.localStorage.setItem(
    FESTIVAL_PREFERENCES_KEY,
    JSON.stringify(preferences),
  );
  window.dispatchEvent(new Event(FESTIVAL_PREFERENCES_EVENT));
}

export function FestivalThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const snapshot = useSyncExternalStore(
    subscribeToPreferences,
    getPreferenceSnapshot,
    getServerPreferenceSnapshot,
  );
  const preferences = useMemo(() => parsePreferences(snapshot), [snapshot]);
  const [now, setNow] = useState<number | null>(null);
  const activeTheme =
    preferences.mode === "original"
      ? null
      : preferences.mode === "manual"
        ? preferences.manualTheme === "original"
          ? null
          : preferences.manualTheme
        : now === null
          ? null
          : resolveFestivalTheme(new Date(now));

  useEffect(() => {
    const updateTime = () => setNow(Date.now());
    updateTime();
    const timer = window.setInterval(updateTime, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.festivalMode = preferences.mode;
    if (preferences.mode === "auto" && now === null) return;
    root.dataset.festivalTheme = activeTheme ?? "original";
  }, [activeTheme, now, preferences.mode]);

  const value = useMemo<FestivalThemeContextValue>(
    () => ({
      ...preferences,
      activeTheme,
      setMode: (mode) => persistPreferences({ ...preferences, mode }),
      setManualTheme: (manualTheme) =>
        persistPreferences({ mode: "manual", manualTheme }),
      backToOriginal: () =>
        persistPreferences({ mode: "original", manualTheme: "original" }),
    }),
    [activeTheme, preferences],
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
    throw new Error("useFestivalTheme must be used inside FestivalThemeProvider");
  }
  return context;
}
