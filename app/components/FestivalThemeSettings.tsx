"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import dynamic from "next/dynamic";
import { useLanguage } from "./LanguageContext";

const FestivalPanel = dynamic(() => import("./FestivalPanel"));

export default function FestivalThemeSettings() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const doc = trigger.current?.ownerDocument;
    if (!open || !doc) return;
    const containsTarget = (target: EventTarget | null) =>
      !!doc.defaultView && target instanceof doc.defaultView.Node &&
      (trigger.current?.contains(target) ||
        doc.getElementById("festival-theme-settings")?.contains(target));
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && containsTarget(event.target)) {
        event.preventDefault();
        close();
      }
    };
    const handleOutsidePointer = (event: PointerEvent) => {
      // Let an outside click focus its own target; never move focus back over it.
      if (!containsTarget(event.target)) setOpen(false);
    };
    doc.addEventListener("keydown", handleKeyDown);
    doc.addEventListener("pointerdown", handleOutsidePointer);
    return () => {
      doc.removeEventListener("keydown", handleKeyDown);
      doc.removeEventListener("pointerdown", handleOutsidePointer);
    };
  }, [open, close]);

  return (
    <>
      <button
        type="button"
        ref={trigger}
        aria-label={isEnglish ? "Theme settings" : "ការកំណត់រូបរាង"}
        aria-expanded={open}
        aria-controls="festival-theme-settings"
        title={isEnglish ? "Theme settings" : "ការកំណត់រូបរាង"}
        onClick={() => setOpen((value) => !value)}
        className="festival-theme-trigger grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-lg text-[#f4d8bd] transition hover:border-[#d8a7b1]/60 hover:bg-white/10 sm:h-10 sm:w-10"
      >
        <span aria-hidden="true">✦</span>
      </button>


        {open && <FestivalPanel onClose={close} />}

    </>
  );
}
