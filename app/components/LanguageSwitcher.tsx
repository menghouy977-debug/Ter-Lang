"use client";

import { usePathname } from "next/navigation";
import { useLanguage } from "./LanguageContext";

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const pathname = usePathname();
  if (pathname.startsWith("/admin") && pathname !== "/admin/login" || pathname === "/preview-admin") return null;

  return (
    <div
      className="language-switcher fixed bottom-4 right-4 z-[100] flex rounded-full border border-[#d4af37]/30 bg-[#11141b]/95 p-1 shadow-2xl md:backdrop-blur-xl"
      role="group"
      aria-label={language === "en" ? "Language selector" : "ជ្រើសរើសភាសា"}
    >
      <button
        type="button"
        onClick={() => setLanguage("km")}
        className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
          language === "km"
            ? "bg-gradient-to-r from-[#d8a7b1] to-[#f0c7ad] text-[#25171d]"
            : "text-gray-300 hover:text-[#fff1f4]"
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
            ? "bg-gradient-to-r from-[#d8a7b1] to-[#f0c7ad] text-[#25171d]"
            : "text-gray-300 hover:text-[#fff1f4]"
        }`}
        aria-pressed={language === "en"}
      >
        EN
      </button>
    </div>
  );
}
