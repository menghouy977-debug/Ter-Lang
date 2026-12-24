"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "./components/LanguageContext";
import RomanticSections from "./components/RomanticSections";
import {
  FEATURED_COUPLE_PHOTO,
  formatStoryDate,
  RELATIONSHIP_START_DATE,
} from "./data/story";

const featured = [
  {
    href: "/gallery/trip",
    image: "/images/trip.jpg",
    index: "01",
    kmTitle: "ដំណើរកម្សាន្ត",
    enTitle: "Together Abroad",
    kmMeta: "រឿងរ៉ាវ និងវេលាពិសេស",
    enMeta: "Stories & shared moments",
  },
  {
    href: "/gallery/graduation",
    image: "/images1/graduation.jpg",
    index: "02",
    kmTitle: "បញ្ចប់ការសិក្សា",
    enTitle: "Graduation",
    kmMeta: "ភាពជោគជ័យ និងការចងចាំ",
    enMeta: "Achievement & remembrance",
  },
  {
    href: "/gallery/future",
    image: "/images2/future.jpg",
    index: "03",
    kmTitle: "អនាគតរួមគ្នា",
    enTitle: "Our Future",
    kmMeta: "ក្តីសុបិន និងគោលដៅ",
    enMeta: "Dreams & aspirations",
  },
];

export default function Home() {
  const { language } = useLanguage();
  const [daysTogether, setDaysTogether] = useState(0);
  const isEnglish = language === "en";

  useEffect(() => {
    const startDate = new Date(`${RELATIONSHIP_START_DATE}T00:00:00`);

    const updateCounter = () => {
      const now = new Date();
      const totalDays = Math.floor(
        (now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
      );
      setDaysTogether(Math.max(0, totalDays));
    };

    updateCounter();
    const timer = window.setInterval(updateCounter, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="min-h-screen bg-[#0b0d12] text-[#f4f1ea]">
      <section className="relative overflow-hidden px-5 pb-16 pt-32 sm:px-8 lg:min-h-[780px] lg:px-10 lg:pb-24 lg:pt-36">
        <div className="pointer-events-none absolute right-[-12rem] top-[-10rem] h-[32rem] w-[32rem] rounded-full bg-rose-300/[0.08] blur-[110px]" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="relative z-10"
          >
            <p className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.32em] text-[#d8a7b1]">
              <span className="h-px w-10 bg-[#d8a7b1]/70" />
              {isEnglish ? "Our story, close to heart" : "រឿងរ៉ាវរបស់យើងនៅជិតបេះដូង"}
            </p>

            <h1 className="max-w-3xl text-5xl font-semibold leading-[0.95] tracking-[-0.055em] sm:text-7xl lg:text-[6.5rem]">
              {isEnglish ? (
                <>
                  Ty Ratter
                  <span className="block font-serif italic text-[#e7b5bd]">& Chem Soklang</span>
                </>
              ) : (
                <>
                  ទី រ៉ាត់ទ័រ
                  <span className="block font-serif italic text-[#e7b5bd]">& ជីម សុខឡាង</span>
                </>
              )}
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              {isEnglish
                ? "A little space for the moments, laughter, and memories we share."
                : "កន្លែងតូចមួយសម្រាប់ពេលវេលា ស្នាមញញឹម និងអនុស្សាវរីយ៍ដែលយើងបានចែករំលែក។"}
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/gallery"
                className="rounded-full bg-[#f8f1ef] px-6 py-3 text-sm font-semibold text-[#25171d] transition-colors hover:bg-[#e7b5bd]"
              >
                {isEnglish ? "Explore our memories" : "ស្វែងយល់ពីអនុស្សាវរីយ៍របស់យើង"}
              </Link>
              <Link
                href="/about"
                className="rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-[#d8a7b1]/60 hover:text-[#e7b5bd]"
              >
                {isEnglish ? "Read our story" : "អានរឿងរ៉ាវរបស់យើង"}
              </Link>
            </div>

            <div className="mt-12 flex items-center gap-10 border-t border-white/10 pt-7">
              <div>
                <strong className="block text-2xl font-semibold">{daysTogether}</strong>
                <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  {isEnglish ? "Days together" : "ថ្ងៃរួមគ្នា"}
                </span>
              </div>
              <div>
                <strong className="block text-2xl font-semibold">3</strong>
                <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  {isEnglish ? "Collections" : "បណ្ដុំរូប"}
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.12 }}
            className="relative mx-auto w-full max-w-xl"
          >
            <div className="absolute -left-5 -top-5 h-full w-full rounded-[2rem] border border-[#d8a7b1]/20" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-slate-900">
              <span aria-hidden="true" className="floating-heart heart-one">♡</span>
              <span aria-hidden="true" className="floating-heart heart-two">♡</span>
              <Image
                src={FEATURED_COUPLE_PHOTO}
                alt={isEnglish
                  ? "Ty Ratter and Chem Soklang"
                  : "ទី រ៉ាត់ទ័រ និង ជីម សុខឡាង"}
                fill
                loading="eager"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d12]/70 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                <p className="text-xs uppercase tracking-[0.24em] text-white/70">
                  {isEnglish
                    ? `Est. ${formatStoryDate(RELATIONSHIP_START_DATE, language)}`
                    : `ចាប់ផ្តើម ${formatStoryDate(RELATIONSHIP_START_DATE, language)}`}
                </p>
                <span className="text-2xl text-[#e7b5bd]">♡</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-y border-white/10 px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-9 flex items-end justify-between">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.28em] text-[#d8a7b1]">
                {isEnglish ? "Featured collections" : "បណ្ដុំពិសេស"}
              </p>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {isEnglish ? "Our memories" : "អនុស្សាវរីយ៍របស់យើង"}
              </h2>
            </div>
            <Link
              href="/gallery"
              className="hidden text-sm text-slate-400 transition-colors hover:text-[#e7b5bd] sm:block"
            >
              {isEnglish ? "View all →" : "មើលទាំងអស់ →"}
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {featured.map((item) => (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: Number(item.index) * 0.08 }}
              >
                <Link
                  href={item.href}
                  className="group block overflow-hidden rounded-2xl border border-white/10 bg-[#11141b] transition-colors hover:border-[#d8a7b1]/40"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image
                      src={item.image}
                      alt={isEnglish ? item.enTitle : item.kmTitle}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d12]/90 via-transparent to-transparent" />
                    <span className="absolute right-5 top-5 text-xs tracking-[0.2em] text-white/70">
                      {item.index}
                    </span>
                    <div className="absolute bottom-5 left-5 right-5">
                      <p className="mb-2 text-xs uppercase tracking-[0.18em] text-[#d8a7b1]">
                        {isEnglish ? item.enMeta : item.kmMeta}
                      </p>
                      <h3 className="text-2xl font-semibold">
                        {isEnglish ? item.enTitle : item.kmTitle}
                      </h3>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <RomanticSections />

      <footer className="px-5 py-10 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 border-t border-white/10 pt-8">
          <div>
            <p className="text-sm font-medium text-[#f8f5f0]">
              Our Memories
            </p>
            <p className="mt-1 text-xs text-[#d8a7b1]">
              {isEnglish
                ? "Every Moment, Our Story"
                : "រាល់ពេលវេលា គឺជារឿងរ៉ាវរបស់យើង"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#d8a7b1]/35 text-[#e7b5bd] transition-colors hover:bg-rose-200/10"
            aria-label={isEnglish ? "Back to top" : "ត្រឡប់ទៅខាងលើ"}
          >
            ↑
          </button>
        </div>
      </footer>
    </main>
  );
}
