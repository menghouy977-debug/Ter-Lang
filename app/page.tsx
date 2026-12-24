"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "./components/LanguageContext";
import RomanticSections from "./components/RomanticSections";
import WelcomeExperience from "./components/WelcomeExperience";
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
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImageOffset = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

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
      <WelcomeExperience />
      <section
        ref={heroRef}
        className="cinematic-hero relative isolate flex min-h-[min(900px,100svh)] overflow-hidden bg-[#080d16] px-5 pb-24 pt-32 sm:px-8 lg:px-10 lg:pb-28 lg:pt-36"
      >
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 -top-[12%] h-[124%]"
          style={{ y: heroImageOffset }}
        >
          <Image
            src={FEATURED_COUPLE_PHOTO}
            alt=""
            fill
            priority
            sizes="100vw"
            className="hero-photo object-cover"
          />
        </motion.div>
        <div aria-hidden="true" className="hero-image-shade absolute inset-0" />
        <div aria-hidden="true" className="hero-spotlight absolute inset-0" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-end gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-4xl"
          >
            <p className="mb-7 flex items-center gap-4 text-[10px] font-medium uppercase tracking-[0.34em] text-[#f0d7bc] sm:text-xs">
              <span className="h-px w-10 bg-[#d8b576]" />
              {isEnglish
                ? `A story held close · ${formatStoryDate(RELATIONSHIP_START_DATE, language)}`
                : `រឿងរ៉ាវក្នុងបេះដូង · ${formatStoryDate(RELATIONSHIP_START_DATE, language)}`}
            </p>

            <h1 className="max-w-5xl font-serif text-5xl font-medium leading-[0.92] tracking-[-0.045em] text-[#fffaf4] sm:text-7xl lg:text-[6.8rem]">
              {isEnglish ? (
                <>
                  Ty Ratter
                  <span className="block pl-1 italic text-[#f0d7bc]">&amp; Chem Soklang</span>
                </>
              ) : (
                <>
                  ទី រ៉ាត់ទ័រ
                  <span className="mt-3 block text-[#f0d7bc]">&amp; ជីម សុខឡាង</span>
                </>
              )}
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/80 sm:text-lg">
              {isEnglish
                ? "A little world for the photographs, milestones, and moments we keep."
                : "ពិភពតូចមួយសម្រាប់រូបថត ព្រឹត្តិការណ៍ និងពេលវេលាដែលយើងរក្សាទុក។"}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/gallery"
                className="hero-cta-primary group inline-flex items-center gap-3 rounded-full bg-[#f0d7bc] px-6 py-3.5 text-sm font-semibold text-[#17151a] shadow-[0_12px_42px_rgba(216,181,118,.2)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#fae9d1] hover:shadow-[0_18px_50px_rgba(216,181,118,.32)]"
              >
                {isEnglish ? "Explore our memories" : "ស្វែងយល់ពីអនុស្សាវរីយ៍របស់យើង"}
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/[0.07] px-6 py-3.5 text-sm font-medium text-white backdrop-blur-md transition hover:border-[#f0d7bc]/70 hover:bg-white/[0.12]"
              >
                {isEnglish ? "Our timeline" : "ពេលវេលារបស់យើង"}
              </Link>
            </div>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="hero-glass-panel hidden rounded-3xl border border-white/20 bg-[#0b1220]/45 p-6 shadow-[0_24px_70px_rgba(0,0,0,.24)] backdrop-blur-xl lg:block"
          >
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#f0d7bc]">
              {isEnglish ? "Every moment, our story" : "រាល់ពេលវេលា គឺជារឿងរ៉ាវរបស់យើង"}
            </p>
            <div className="mt-5 flex items-end gap-3">
              <span className="font-serif text-6xl leading-none text-[#fffaf4]">{daysTogether}</span>
              <span className="pb-1 text-xs uppercase tracking-[0.2em] text-white/65">
                {isEnglish ? "days together" : "ថ្ងៃរួមគ្នា"}
              </span>
            </div>
            <div className="my-5 h-px bg-gradient-to-r from-[#d8b576]/70 to-transparent" />
            <p className="text-sm leading-6 text-white/70">
              {isEnglish
                ? `Since ${formatStoryDate(RELATIONSHIP_START_DATE, language)}`
                : `ចាប់ពី ${formatStoryDate(RELATIONSHIP_START_DATE, language)}`}
            </p>
            <Link
              href="/about"
              className="mt-5 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#f0d7bc] transition hover:text-white"
            >
              {isEnglish ? "Read our story" : "អានរឿងរ៉ាវរបស់យើង"} <span aria-hidden="true">↗</span>
            </Link>
          </motion.aside>
        </div>

        <a
          href="#featured-collections"
          className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[9px] uppercase tracking-[0.3em] text-white/60 transition hover:text-white"
        >
          {isEnglish ? "Discover" : "ស្វែងយល់"}
          <motion.span
            aria-hidden="true"
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="text-lg text-[#f0d7bc]"
          >
            ↓
          </motion.span>
        </a>
      </section>

      <section id="featured-collections" className="border-y border-white/10 px-5 py-16 sm:px-8 lg:px-10">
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

      <footer className="relative overflow-hidden border-t border-white/10 px-5 py-14 sm:px-8 lg:px-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-[#d8b576]/[0.08] blur-[90px]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <div className="max-w-2xl">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#d8b576]">
              {isEnglish ? "Our story, still unfolding" : "រឿងរ៉ាវរបស់យើងនៅតែបន្ត"}
            </p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-[#fff7f4] sm:text-4xl">
              {isEnglish
                ? "Some moments are too precious to leave in a camera roll."
                : "ពេលវេលាខ្លះមានតម្លៃខ្លាំងពេកក្នុងការទុកត្រឹមតែក្នុងទូរស័ព្ទ។"}
            </h2>
            <p className="mt-4 text-sm text-slate-400">
              Our Memories <span className="mx-2 text-[#d8b576]">♡</span>
              {isEnglish ? "Every Moment, Our Story" : "រាល់ពេលវេលា គឺជារឿងរ៉ាវរបស់យើង"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/gallery"
              className="rounded-full bg-[#f0d7bc] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#17151a] transition hover:-translate-y-0.5 hover:bg-[#fae9d1]"
            >
              {isEnglish ? "Revisit the memories" : "ត្រឡប់ទៅអនុស្សាវរីយ៍"} →
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#d8a7b1]/35 text-[#e7b5bd] transition-colors hover:bg-rose-200/10"
              aria-label={isEnglish ? "Back to top" : "ត្រឡប់ទៅខាងលើ"}
            >
              ↑
            </button>
          </div>
        </div>
      </footer>
    </main>
  );
}
