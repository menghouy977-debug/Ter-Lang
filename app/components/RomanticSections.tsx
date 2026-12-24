"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useLanguage } from "./LanguageContext";

const messages = [
  {
    km: "សូមថែរក្សាពេលវេលាដ៏ស្រស់ស្អាតទាំងអស់របស់យើង។",
    en: "May we always cherish every beautiful moment we share.",
  },
  {
    km: "រាល់ថ្ងៃដែលមានអ្នក គឺជាថ្ងៃដែលពិសេស។",
    en: "Every day with you is a day worth remembering.",
  },
  {
    km: "អនុស្សាវរីយ៍តូចៗបង្កើតរឿងរ៉ាវដ៏ធំ។",
    en: "The smallest memories create our greatest story.",
  },
];

export default function RomanticSections() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [letterOpen, setLetterOpen] = useState(false);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [surpriseIndex, setSurpriseIndex] = useState(0);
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
    const startDate = new Date("2025-07-14T00:00:00");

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
        dayIndex: Math.floor(now.getTime() / 86_400_000) % 3,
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

  const memories = [
    { src: "/images/trip.jpg", en: "A journey remembered", km: "ដំណើរដែលយើងចងចាំ" },
    { src: "/images1/graduation.jpg", en: "A milestone celebrated", km: "ថ្ងៃគោលដៅដែលបានរស់រាន" },
    { src: "/images2/future.jpg", en: "A future imagined", km: "អនាគតដែលយើងសុបិន" },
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
              {isEnglish ? "Since 14 July 2025" : "ចាប់ពី 14 កក្កដា 2025"}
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
                <button
                  type="button"
                  onClick={() => setSurpriseOpen(true)}
                  className="mt-7 self-start rounded-full border border-[#d8a7b1]/40 px-5 py-2.5 text-sm text-[#edc5cb] transition-colors hover:bg-rose-200/10"
                >
                  {isEnglish ? "Surprise me" : "បង្ហាញសំណើច"}
                </button>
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
              onClick={() => setLetterOpen(true)}
              className="relative mx-auto mt-8 grid h-32 w-44 place-items-center rounded-lg border border-[#d8a7b1]/40 bg-gradient-to-br from-rose-200/15 via-[#f5d77a]/10 to-transparent text-4xl text-[#edc5cb] transition-shadow hover:shadow-lg hover:shadow-rose-300/10"
              aria-label={isEnglish ? "Open love letter" : "បើកសំបុត្រស្នេហា"}
            >
              <span>♡</span>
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
            className="fixed inset-0 z-[200] grid place-items-center bg-[#07080b]/90 px-5 backdrop-blur-xl"
            onClick={() => setLetterOpen(false)}
          >
            <motion.article
              initial={{ y: 40, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 30, scale: 0.96 }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#d8a7b1]/30 bg-[#f8f1ef] p-8 text-[#21191d] shadow-2xl sm:p-12"
            >
              <p className="text-xs uppercase tracking-[0.28em] text-[#987d22]">
                {isEnglish ? "A letter for you" : "សំបុត្រមួយសម្រាប់អ្នក"}
              </p>
              <h3 className="mt-5 font-serif text-4xl">
                {isEnglish ? "My dearest," : "ទៅមនុស្សដែលខ្ញុំស្រឡាញ់"}
              </h3>
              <p className="mt-6 text-base leading-8">
                {isEnglish
                  ? "Thank you for every shared smile, every quiet moment, and every beautiful chapter of our story. May we continue to create memories we will cherish forever."
                  : "សូមអរគុណសម្រាប់ស្នាមញញឹម រាល់ពេលវេលាដ៏ស្ងប់សុខ និងជំពូកដ៏ស្រស់ស្អាតនៃរឿងរ៉ាវរបស់យើង។ សូមឲ្យពួកយើងបន្តបង្កើតអនុស្សាវរីយ៍ដែលនឹងនៅជាមួយយើងជានិច្ច។"}
              </p>
              <p className="mt-8 font-serif text-2xl italic text-[#a96f7b]">
                Forever, with love.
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

      <AnimatePresence>
        {surpriseOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Surprise"
            className="fixed inset-0 z-[200] grid place-items-center bg-[#07080b]/85 px-5 backdrop-blur-xl"
            onClick={() => setSurpriseOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-[#d8a7b1]/25 bg-[#171319] p-8 text-center"
            >
              <div className="text-4xl text-[#d8a7b1]">♡</div>
              <p className="mt-5 font-serif text-2xl text-[#f8f5f0]">
                {isEnglish ? messages[surpriseIndex].en : messages[surpriseIndex].km}
              </p>
              <button
                type="button"
                onClick={() =>
                  setSurpriseIndex((current) => (current + 1) % messages.length)
                }
                className="mt-7 rounded-full border border-[#d8a7b1]/40 px-5 py-2.5 text-sm text-[#edc5cb] transition-colors hover:bg-rose-200/10"
              >
                {isEnglish ? "Another surprise" : "ច្រើនទៀត"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
