"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import { createBrowserPreference } from "./browserPreference.mjs";

type Theme = "dark" | "light";

export const ThemeContext = createContext<Theme | null>(null);
const THEME_KEY = "our-memories-theme";
const THEME_CHANGE_EVENT = "our-memories-theme-change";
const themePreference = createBrowserPreference("localStorage", THEME_KEY);

function getThemeSnapshot(): Theme {
  return themePreference.read() === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): Theme {
  return "dark";
}

function subscribeToTheme(callback: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_KEY || event.key === null) callback();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return {
    theme,
    toggleTheme: () => {
      const nextTheme = theme === "dark" ? "light" : "dark";
      themePreference.write(nextTheme);
      window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
    },
  };
}
