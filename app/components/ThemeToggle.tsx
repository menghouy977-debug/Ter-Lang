"use client";

import { useTheme } from "./ThemeContext";
import { useLanguage } from "./LanguageContext";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { language } = useLanguage();
  const isEnglish = language === "en";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === "dark"
          ? isEnglish
            ? "Switch to light mode"
            : "ប្តូរទៅពន្លឺថ្ងៃ"
          : isEnglish
            ? "Switch to dark mode"
            : "ប្តូរទៅពន្លឺយប់"
      }
      title={
        theme === "dark"
          ? isEnglish
            ? "Light mode"
            : "ពន្លឺថ្ងៃ"
          : isEnglish
            ? "Dark mode"
            : "ពន្លឺយប់"
      }
      className="theme-toggle grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 text-lg text-[#f4d8bd] transition hover:border-[#d8a7b1]/60 hover:bg-white/10 sm:h-10 sm:w-10"
    >
      <span aria-hidden="true">{theme === "dark" ? "☼" : "◐"}</span>
    </button>
  );
}
