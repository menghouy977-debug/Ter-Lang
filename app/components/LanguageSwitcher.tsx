"use client";

import { useLanguage } from "./LanguageContext";

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      className="fixed bottom-4 right-4 z-[100] flex rounded-full border border-[#d4af37]/30 bg-[#11141b]/95 p-1 shadow-2xl backdrop-blur-xl"
      role="group"
      aria-label="Language selector"
    >
      <button
        type="button"
        onClick={() => setLanguage("km")}
        className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
          language === "km"
            ? "bg-blue-500 text-white"
            : "text-gray-300 hover:text-white"
        }`}
        aria-pressed={language === "km"}
      >
        KM
      </button>
      <button
        type="button"
        onClick={() => setLanguage("en")}
        className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
          language === "en"
            ? "bg-blue-500 text-white"
            : "text-gray-300 hover:text-white"
        }`}
        aria-pressed={language === "en"}
      >
        EN
      </button>
    </div>
  );
}
