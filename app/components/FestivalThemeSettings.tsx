"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { useLanguage } from "./LanguageContext";

const FestivalPanel = dynamic(() => import("./FestivalPanel"));

export default function FestivalThemeSettings() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label={isEnglish ? "Theme settings" : "ការកំណត់រូបរាង"}
        aria-expanded={open}
        aria-controls="festival-theme-settings"
        title={isEnglish ? "Theme settings" : "ការកំណត់រូបរាង"}
        onClick={() => setOpen((value) => !value)}
        className="festival-theme-trigger grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-lg text-[#f4d8bd] transition hover:border-[#d8a7b1]/60 hover:bg-white/10 sm:h-10 sm:w-10"
      >
        <span aria-hidden="true">✦</span>
      </button>

      <AnimatePresence>
        {open && <FestivalPanel setOpen={setOpen} />}
      </AnimatePresence>
    </>
  );
}
