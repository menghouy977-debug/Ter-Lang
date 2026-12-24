"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "./LanguageContext";
import {
  FEATURED_COUPLE_PHOTO,
  formatStoryDate,
  loveLetter,
  RELATIONSHIP_START_DATE,
} from "../data/story";

const memories = [
  { src: "/images/trip.jpg", en: "A journey remembered", km: "ដំណើរដែលយើងចងចាំ" },
  { src: "/images1/graduation.jpg", en: "A milestone celebrated", km: "ពេលវេលាសំខាន់ដែលយើងបានអបអរ" },
  { src: FEATURED_COUPLE_PHOTO, en: "A moment together", km: "ពេលវេលារបស់យើងជាមួយគ្នា" },
];

export default function RomanticSections() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [letterOpen, setLetterOpen] = useState(false);
  const [time, setTime] = useState({
    years: 0,
    months: 0,
    days: 0,
    dayIndex: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const startDate = new Date(`${RELATIONSHIP_START_DATE}T00:00:00`);

    const update = () => {
      const now = new Date();
      let years = now.getFullYear() - startDate.getFullYear();
      let months = now.getMonth() - startDate.getMonth();
      let days = now.getDate() - startDate.getDate();

      if (days < 0) {
        months--;
        const previousMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += previousMonth.getDate();
      }
      if (months < 0) {
        years--;
        months += 12;
      }

      setTime({
        years,
        months,
        days,
        dayIndex:
          Math.floor(
            Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) /
              86_400_000,
          ) % memories.length,
        hours: now.getHours(),
        minutes: now.getMinutes(),
        seconds: now.getSeconds(),
      });
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const units = [
    { label: isEnglish ? "Years" : "ឆ្នាំ", value: time.years },
    { label: isEnglish ? "Months" : "ខែ", value: time.months },
    { label: isEnglish ? "Days" : "ថ្ងៃ", value: time.days },
    { label: isEnglish ? "Hours" : "ម៉ោង", value: time.hours },
    { label: isEnglish ? "Minutes" : "នាទី", value: time.minutes },
    { label: isEnglish ? "Seconds" : "វិនាទី", value: time.seconds },
  ];

  const memory = memories[time.dayIndex];

  return (
    <>
      <section className="px-5 py-20 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-xs uppercase tracking-[0.28em] text-[#d8a7b1]">
              {isEnglish ? "Our time together" : "ពេលវេលារបស់យើង"}
            </p>
            <h2 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">
              {isEnglish
                ? `Since ${formatStoryDate(RELATIONSHIP_START_DATE, language)}`
                : `ចាប់ពី ${formatStoryDate(RELATIONSHIP_START_DATE, language)}`}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {units.map((unit) => (
              <motion.div
                key={unit.label}
                whileHover={{ y: -6 }}
                className="rounded-2xl border border-[#d8a7b1]/20 bg-[#171319] px-3 py-7 text-center shadow-[0_20px_60px_rgba(0,0,0,.22)]"
              >
                <strong className="block font-serif text-4xl text-[#edc5cb] sm:text-5xl">
                  {unit.value}
                </strong>
                <span className="mt-2 block text-xs uppercase tracking-[0.18em] text-[#a9a9b3]">
                  {unit.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
          <article className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#15151b]">
            <div className="grid md:grid-cols-[0.9fr_1.1fr]">
              <Image
                src={memory.src}
                alt={isEnglish ? memory.en : memory.km}
                width={960}
                height={1280}
                sizes="(max-width: 768px) 100vw, 45vw"
                className="h-72 w-full object-cover md:h-full"
              />
              <div className="flex flex-col justify-center p-8">
                <p className="text-xs uppercase tracking-[0.25em] text-[#d8a7b1]">
                  {isEnglish ? "Today's memory" : "អនុស្សាវរីយ៍ថ្ងៃនេះ"}
                </p>
                <h3 className="mt-4 font-serif text-3xl">
                  {isEnglish ? memory.en : memory.km}
                </h3>
                <Link
                  href="/gallery"
                  className="mt-7 self-start rounded-full border border-[#d8a7b1]/40 px-5 py-2.5 text-sm text-[#edc5cb] transition-colors hover:bg-rose-200/10"
                >
                  {isEnglish ? "Explore more memories" : "ស្វែងយល់អនុស្សាវរីយ៍បន្ថែម"} →
                </Link>
              </div>
            </div>
          </article>

          <article className="relative overflow-hidden rounded-[2rem] border border-[#d8a7b1]/20 bg-[#171319] p-8 text-center sm:p-12">
            <div className="absolute left-1/2 top-0 h-32 w-32 -translate-x-1/2 rounded-full bg-rose-300/10 blur-[55px]" />
            <p className="relative text-xs uppercase tracking-[0.25em] text-[#d8a7b1]">
              {isEnglish ? "A Letter For You" : "សំបុត្រមួយសម្រាប់អ្នក"}
            </p>
            <motion.button
              type="button"
              whileHover={{ y: -5, rotate: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setLetterOpen(true)}
              className="relative mx-auto mt-8 flex h-36 w-52 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#d8a7b1]/40 bg-gradient-to-br from-[#4a2935] via-[#291a25] to-[#19141c] text-[#edc5cb] shadow-[0_20px_60px_rgba(0,0,0,.35)] transition-shadow hover:shadow-lg hover:shadow-rose-300/10"
              aria-label={isEnglish ? "Open love letter" : "បើកសំបុត្រស្នេហា"}
            >
              <motion.span
                aria-hidden="true"
                animate={{ rotateX: letterOpen ? 180 : 0 }}
                transition={{ duration: 0.45 }}
                className="absolute inset-x-0 top-0 h-1/2 origin-top border-b border-[#e7b5bd]/20 bg-gradient-to-b from-[#81505e] to-[#4a2935]"
                style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
              />
              <span className="relative text-3xl">♡</span>
              <span className="relative mt-2 text-[10px] uppercase tracking-[0.22em]">
                {isEnglish ? "Open your letter" : "បើកសំបុត្ររបស់អ្នក"}
              </span>
            </motion.button>
          </article>
        </div>
      </section>

      <AnimatePresence>
        {letterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={isEnglish ? "Love letter" : "សំបុត្រស្នេហា"}
            className="love-letter-overlay fixed inset-0 z-[200] grid place-items-center bg-[#07080b]/90 px-5 backdrop-blur-xl"
            onClick={() => setLetterOpen(false)}
          >
            <motion.article
              initial={{ y: 40, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 30, scale: 0.96 }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#d8a7b1]/30 bg-[#f8f1ef] p-8 text-[#21191d] shadow-2xl sm:p-12"
            >
              <button
                type="button"
                onClick={() => setLetterOpen(false)}
                className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full border border-[#21191d]/15 text-xl text-[#21191d]"
                aria-label={isEnglish ? "Close letter" : "បិទសំបុត្រ"}
              >
                ×
              </button>
              <p className="text-xs uppercase tracking-[0.28em] text-[#987d22]">
                {isEnglish ? "A letter for you" : "សំបុត្រមួយសម្រាប់អ្នក"}
              </p>
              <h3 className="mt-5 font-serif text-4xl">{loveLetter.greeting[language]}</h3>
              {loveLetter.image && (
                <div className="relative mt-6 aspect-[16/8] overflow-hidden rounded-xl">
                  <Image
                    src={loveLetter.image}
                    alt={isEnglish ? "A photograph from our memories" : "រូបថតពីអនុស្សាវរីយ៍របស់យើង"}
                    fill
                    sizes="(max-width: 640px) 80vw, 520px"
                    className="object-cover"
                  />
                </div>
              )}
              <p className="mt-6 text-base leading-8">{loveLetter.body[language]}</p>
              <p className="mt-8 font-serif text-2xl italic text-[#a96f7b]">
                {loveLetter.signoff[language]}
              </p>
              <button
                type="button"
                onClick={() => setLetterOpen(false)}
                className="mt-8 rounded-full bg-[#17151a] px-5 py-3 text-sm text-white"
              >
                {isEnglish ? "Close letter" : "បិទសំបុត្រ"}
              </button>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

    </>
  );
}
