"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { createBrowserPreference } from "./browserPreference.mjs";

export type Language = "km" | "en";

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
};

export const LanguageContext = createContext<LanguageContextValue | null>(null);

const LANGUAGE_CHANGE_EVENT = "language-change";
const languagePreference = createBrowserPreference("localStorage", "language");

function getLanguageSnapshot(): Language {
  const savedLanguage = languagePreference.read();
  return savedLanguage === "en" || savedLanguage === "km" ? savedLanguage : "km";
}

function getServerLanguageSnapshot(): Language {
  return "km";
}

function subscribeToLanguage(callback: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === "language" || event.key === null) callback();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(LANGUAGE_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, callback);
  };
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(
    subscribeToLanguage,
    getLanguageSnapshot,
    getServerLanguageSnapshot,
  );

  useEffect(() => {
    document.documentElement.lang = language === "km" ? "km" : "en";
  }, [language]);

  const setLanguage = (nextLanguage: Language) => {
    languagePreference.write(nextLanguage);
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}
