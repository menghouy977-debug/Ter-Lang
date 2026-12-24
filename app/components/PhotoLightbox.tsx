"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";

export type LightboxPhoto = {
  src: string;
  alt: string;
  caption?: string;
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
  const [index, setIndex] = useState(initialIndex);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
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
      document.body.style.overflow = "";
    };
  }, [open, onClose, photos.length]);

  if (!open) return null;

  const photo = photos[index];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label="Photo viewer"
        className="fixed inset-0 z-[200] grid place-items-center bg-[#07080b]/95 px-4 py-16 backdrop-blur-xl"
        onClick={onClose}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-white/15 text-xl text-white"
          aria-label="Close photo viewer"
        >
          ×
        </button>

        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.94, opacity: 0 }}
          className="relative max-h-[78vh] max-w-5xl"
          onClick={(event) => event.stopPropagation()}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            width={1600}
            height={1200}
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
                setIndex((current) => (current - 1 + photos.length) % photos.length);
              }}
              className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/30 text-2xl"
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setIndex((current) => (current + 1) % photos.length);
              }}
              className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/30 text-2xl"
              aria-label="Next photo"
            >
              ›
            </button>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
