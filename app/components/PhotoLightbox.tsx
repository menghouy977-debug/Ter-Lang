"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageContext";

export type LightboxPhoto = {
  src: string;
  alt: string;
  caption?: string;
  unoptimized?: boolean;
};

export default function PhotoLightbox({
  photos,
  initialIndex = 0,
  open,
  onClose,
}: {
  photos: LightboxPhoto[];
  initialIndex?: number;
  open: boolean;
  onClose: () => void;
}) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [index, setIndex] = useState(initialIndex);
  const dialog = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!open || photos.length === 0) return;

    const trigger = document.activeElement;
    const controls = dialog.current?.querySelectorAll("button");
    controls?.[0]?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab" && controls?.length) {
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") {
        setIndex((current) => (current + 1) % photos.length);
      }
      if (event.key === "ArrowLeft") {
        setIndex((current) => (current - 1 + photos.length) % photos.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, [open, onClose, photos.length]);

  if (!open || photos.length === 0) return null;

  const photo = photos[index];
  const showPrevious = () => setIndex((current) => (current - 1 + photos.length) % photos.length);
  const showNext = () => setIndex((current) => (current + 1) % photos.length);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={isEnglish ? "Photo viewer" : "កម្មវិធីមើលរូបថត"}
        className="photo-lightbox fixed inset-0 z-[200] grid place-items-center bg-[#07080b]/95 px-4 py-16 backdrop-blur-xl"
        onClick={onClose}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-white/15 text-xl text-white"
          aria-label={isEnglish ? "Close photo viewer" : "បិទកម្មវិធីមើលរូបថត"}
        >
          ×
        </button>

        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.94, opacity: 0 }}
          className="relative max-h-[78vh] max-w-5xl"
          onClick={(event) => event.stopPropagation()}
          onTouchStart={(event) => {
            const touch = event.touches[0];
            touchStart.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            const touch = event.changedTouches[0];
            touchStart.current = null;
            if (!start || !touch) return;
            const deltaX = touch.clientX - start.x;
            const deltaY = touch.clientY - start.y;
            if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
              if (deltaX < 0) showNext();
              else showPrevious();
            }
          }}
        >
          <Image
            loading="eager" src={photo.src}
            alt={photo.alt}
            width={1600}
            height={1200}
            unoptimized={photo.unoptimized}
            sizes="(max-width: 768px) calc(100vw - 2rem), 80vw"
            className="max-h-[78vh] max-w-[calc(100vw-2rem)] rounded-lg object-contain shadow-2xl"
          />
          {photo.caption && (
            <p className="mt-4 text-center text-sm text-slate-300">{photo.caption}</p>
          )}
        </motion.div>

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/30 text-2xl"
              aria-label={isEnglish ? "Previous photo" : "រូបថតមុន"}
            >
              ‹
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/30 text-2xl"
              aria-label={isEnglish ? "Next photo" : "រូបថតបន្ទាប់"}
            >
              ›
            </button>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
