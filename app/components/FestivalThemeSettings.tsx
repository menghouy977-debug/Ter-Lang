"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FESTIVAL_THEMES,
  formatFestivalEndDate,
  getRemainingFestivalDays,
  type ManualThemeId,
  type VisitorThemeMode,
} from "../../config/festivalThemes";
import { useFestivalTheme } from "./FestivalThemeContext";
import { useLanguage } from "./LanguageContext";

const modes: {
  id: VisitorThemeMode;
  en: string;
  km: string;
  descriptionEn: string;
  descriptionKm: string;
}[] = [
  {
    id: "auto",
    en: "Auto",
    km: "ស្វ័យប្រវត្តិ",
    descriptionEn: "Follow Cambodia's festival calendar",
    descriptionKm: "ប្តូរតាមប្រតិទិនពិធីបុណ្យកម្ពុជា",
  },
  {
    id: "original",
    en: "Original",
    km: "ដើម",
    descriptionEn: "Keep the original romantic design",
    descriptionKm: "រក្សារចនាបថរ៉ូមែនទិកដើម",
  },
  {
    id: "manual",
    en: "Manual",
    km: "ជ្រើសរើសដោយខ្លួនឯង",
    descriptionEn: "Choose a festival theme",
    descriptionKm: "ជ្រើសរើសរូបរាងពិធីបុណ្យ",
  },
];

export default function FestivalThemeSettings() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const {
    mode,
    manualTheme,
    activeTheme,
    activeEvent,
    currentCambodiaDate,
    awaitingConfirmation,
    calendarLoading,
    calendarError,
    setMode,
    setManualTheme,
    backToOriginal,
  } = useFestivalTheme();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const selectedTheme: ManualThemeId = activeTheme ?? "original";
  const currentName =
    FESTIVAL_THEMES.find((theme) => theme.id === activeTheme)?.[
      isEnglish ? "en" : "km"
    ] ?? (isEnglish ? "Original Romantic Design" : "រចនាបថរ៉ូមែនទិកដើម");
  const activeFestivalName = activeEvent
    ? isEnglish
      ? activeEvent.nameEn
      : activeEvent.nameKm
    : isEnglish
      ? "No active festival"
      : "មិនមានពិធីបុណ្យកំពុងប្រារព្ធ";
  const formattedEndDate = activeEvent
    ? formatFestivalEndDate(activeEvent.endDate, isEnglish ? "en" : "km")
    : "—";
  const remainingDays =
    activeEvent && currentCambodiaDate
      ? getRemainingFestivalDays(currentCambodiaDate, activeEvent.endDate)
      : null;
  const awaitingNames = FESTIVAL_THEMES.filter((theme) =>
    awaitingConfirmation.includes(theme.id),
  ).map((theme) => (isEnglish ? theme.en : theme.km));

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
        {open && (
          <motion.div
            id="festival-theme-settings"
            role="dialog"
            aria-modal="false"
            aria-label={isEnglish ? "Theme settings" : "ការកំណត់រូបរាង"}
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="festival-theme-panel fixed right-3 top-[5.5rem] z-[70] max-h-[calc(100svh-7rem)] w-[min(24rem,calc(100vw-2.25rem))] overflow-y-auto rounded-2xl border border-white/15 bg-[#11141b]/95 p-4 text-[#f4f1ea] shadow-2xl backdrop-blur-2xl sm:right-6 sm:p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl">
                  {isEnglish ? "Theme Settings" : "ការកំណត់រូបរាង"}
                </h2>
                <p className="mt-1 text-xs text-white/65">
                  {isEnglish ? "Current look:" : "រូបរាងបច្ចុប្បន្ន៖"} {currentName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={isEnglish ? "Close theme settings" : "បិទការកំណត់រូបរាង"}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 text-lg text-white/75 hover:bg-white/10"
              >
                ×
              </button>
            </div>

            <fieldset className="mt-4 space-y-2">
              <legend className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-[#d8b576]">
                {isEnglish ? "Choose a mode" : "ជ្រើសរើសរបៀប"}
              </legend>
              {modes.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  aria-pressed={mode === option.id}
                  onClick={() => setMode(option.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    mode === option.id
                      ? "border-[#d8b576]/50 bg-[#d8b576]/[0.09]"
                      : "border-white/10 bg-white/[0.025] hover:border-white/20"
                  }`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">
                      {isEnglish ? option.en : option.km}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`grid h-4 w-4 place-items-center rounded-full border ${
                        mode === option.id
                          ? "border-[#e8c66d] text-[9px] text-[#e8c66d]"
                          : "border-white/30"
                      }`}
                    >
                      {mode === option.id ? "●" : ""}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-white/60">
                    {isEnglish ? option.descriptionEn : option.descriptionKm}
                  </span>
                </button>
              ))}
            </fieldset>

            {mode === "manual" && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-[#d8b576]">
                  {isEnglish ? "Festival themes" : "រូបរាងពិធីបុណ្យ"}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={manualTheme === "original"}
                    onClick={() => setManualTheme("original")}
                    className={`min-h-12 rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                      manualTheme === "original"
                        ? "border-[#d8b576]/50 bg-[#d8b576]/[0.09] text-[#f0d7bc]"
                        : "border-white/10 bg-white/[0.025] text-white/80 hover:border-white/20"
                    }`}
                  >
                    {isEnglish ? "Original Romantic" : "រចនាបថរ៉ូមែនទិកដើម"}
                  </button>
                  {FESTIVAL_THEMES.map((theme) => (
                    <button
                      type="button"
                      key={theme.id}
                      aria-pressed={manualTheme === theme.id}
                      onClick={() => setManualTheme(theme.id)}
                      className={`min-h-12 rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                        manualTheme === theme.id
                          ? "border-[#d8b576]/50 bg-[#d8b576]/[0.09] text-[#f0d7bc]"
                          : "border-white/10 bg-white/[0.025] text-white/80 hover:border-white/20"
                      }`}
                    >
                      <span className="mr-1.5" aria-hidden="true">{theme.icon}</span>
                      {isEnglish ? theme.en : theme.km}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <section
              aria-labelledby="festival-status-heading"
              className="mt-4 rounded-xl border border-white/10 bg-white/[0.035] p-3"
            >
              <h3
                id="festival-status-heading"
                className="text-xs font-medium uppercase tracking-[0.14em] text-[#d8b576]"
              >
                {isEnglish ? "Festival status" : "ស្ថានភាពពិធីបុណ្យ"}
              </h3>
              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                <dt className="text-white/55">{isEnglish ? "Festival" : "ពិធីបុណ្យ"}</dt>
                <dd className="text-right text-white/90">
                  {mode === "manual"
                    ? isEnglish
                      ? `Preview · ${currentName}`
                      : `មើលជាមុន · ${currentName}`
                    : activeFestivalName}
                </dd>
                <dt className="text-white/55">{isEnglish ? "Current theme" : "រូបរាងបច្ចុប្បន្ន"}</dt>
                <dd className="text-right text-white/90">{currentName}</dd>
                <dt className="text-white/55">{isEnglish ? "Mode" : "របៀប"}</dt>
                <dd className="text-right text-white/90">
                  {isEnglish
                    ? modes.find((option) => option.id === mode)?.en
                    : modes.find((option) => option.id === mode)?.km}
                </dd>
                <dt className="text-white/55">{isEnglish ? "Festival end date" : "ថ្ងៃបញ្ចប់ពិធីបុណ្យ"}</dt>
                <dd className="text-right text-white/90">{formattedEndDate}</dd>
                <dt className="text-white/55">{isEnglish ? "Days remaining" : "ថ្ងៃនៅសល់"}</dt>
                <dd className="text-right text-white/90">
                  {remainingDays ?? "—"}
                </dd>
              </dl>
              {calendarError && (
                <p role="status" className="mt-3 text-xs leading-5 text-amber-100">
                  {isEnglish
                    ? "Verified Cambodian dates are temporarily unavailable. Recurring fixed-date festivals still work."
                    : "កាលបរិច្ឆេទពិធីបុណ្យកម្ពុជាដែលបានផ្ទៀងផ្ទាត់ មិនអាចប្រើបានបណ្ដោះអាសន្នទេ។ ពិធីបុណ្យដែលមានកាលបរិច្ឆេទថេរ នៅតែដំណើរការ។"}
                </p>
              )}
              {!calendarError && !calendarLoading && awaitingNames.length > 0 && (
                <p className="mt-3 text-xs leading-5 text-amber-100/80">
                  {isEnglish ? "Dates awaiting confirmation:" : "កាលបរិច្ឆេទកំពុងរង់ចាំការបញ្ជាក់៖"}{" "}
                  {awaitingNames.join(" · ")}
                </p>
              )}
            </section>

            <button
              type="button"
              onClick={backToOriginal}
              className={`mt-4 w-full rounded-full border px-4 py-2.5 text-sm transition ${
                selectedTheme === "original"
                  ? "border-[#d8a7b1]/30 text-[#edc5cb]"
                  : "border-[#d8a7b1]/50 text-[#edc5cb] hover:bg-rose-200/10"
              }`}
            >
              {isEnglish ? "Back to Original" : "ត្រឡប់ទៅរចនាបថដើម"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
