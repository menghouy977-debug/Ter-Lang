"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useLanguage } from "./LanguageContext";

type GalleryCounts = {
  albums: number;
  photos: number;
};

function AnimatedCount({ value }: { value: number }) {
  const count = useMotionValue(0);
  const spring = useSpring(count, { damping: 26, stiffness: 90 });
  const display = useTransform(spring, (latest) =>
    Math.round(latest).toLocaleString(),
  );

  useEffect(() => {
    count.set(value);
  }, [count, value]);

  return <motion.span>{display}</motion.span>;
}

export default function PublicGalleryStats() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [counts, setCounts] = useState<GalleryCounts | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadCounts() {
      try {
        const response = await fetch("/api/gallery/counts", { cache: "no-store" });
        if (!response.ok) throw new Error("Gallery counts are unavailable.");

        const data = (await response.json()) as Partial<GalleryCounts>;
        const albumCount = data.albums;
        const photoCount = data.photos;
        if (
          typeof albumCount !== "number" ||
          !Number.isSafeInteger(albumCount) ||
          albumCount < 0 ||
          typeof photoCount !== "number" ||
          !Number.isSafeInteger(photoCount) ||
          photoCount < 0
        ) {
          throw new Error("Gallery counts response is invalid.");
        }

        if (active) {
          setCounts({ albums: albumCount, photos: photoCount });
          setUnavailable(false);
        }
      } catch {
        if (active) {
          setCounts(null);
          setUnavailable(true);
        }
      }
    }

    void loadCounts();
    const timer = window.setInterval(() => void loadCounts(), 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const cards = [
    { key: "albums", label: isEnglish ? "Albums" : "អាល់ប៊ុម" },
    { key: "photos", label: isEnglish ? "Photos" : "រូបថត" },
  ] as const;

  return (
    <div
      className="grid w-full grid-cols-2 gap-2 sm:gap-3"
      aria-live="polite"
      aria-busy={!counts && !unavailable}
    >
      {cards.map(({ key, label }, index) => {
        const value = counts?.[key];
        return (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.08 }}
            className="min-w-0 rounded-2xl border border-white/15 bg-[#10141b]/65 px-3 py-3 shadow-[0_10px_35px_rgba(0,0,0,.18)] backdrop-blur-md sm:px-4 sm:py-3.5"
          >
            <p className="text-xs font-medium tracking-wide text-[#f0d7bc]">
              {label}
            </p>
            <p className="mt-1 font-serif text-2xl leading-none text-[#fffaf4] sm:text-3xl">
              {value === undefined ? (
                <span aria-label={unavailable ? label : isEnglish ? "Loading" : "កំពុងផ្ទុក"}>
                  {unavailable ? "—" : "…"}
                </span>
              ) : (
                <AnimatedCount value={value} />
              )}
            </p>
          </motion.div>
        );
      })}
      {unavailable && (
        <p role="status" className="col-span-2 text-xs leading-5 text-white/65">
          {isEnglish
            ? "Album and photo counts are temporarily unavailable."
            : "ចំនួនអាល់ប៊ុម និងរូបថតមិនអាចបង្ហាញបានបណ្ដោះអាសន្នទេ។"}
        </p>
      )}
    </div>
  );
}
