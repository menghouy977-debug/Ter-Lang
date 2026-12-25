"use client";
import {useStory} from "./components/StoryProvider";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { useLanguage } from "./components/LanguageContext";
import OurDates from "./components/OurDates";
import RomanticSections from "./components/RomanticSections";
import PublicGalleryStats from "./components/PublicGalleryStats";
import WelcomeExperience from "./components/WelcomeExperience";
import { aboutUsConfig } from "../config/aboutUs";
import {
  formatStoryDate,
  RELATIONSHIP_START_DATE,
} from "./data/story";

export default function Home() {
  const { language } = useLanguage();
  const story = useStory();
  const collectionGrid = useRef<HTMLDivElement>(null);
  const nearCollections = useInView(collectionGrid, { once: true, margin: "160px" });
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
      <WelcomeExperience />
      <section className="story-hero" aria-labelledby="couple">
        <div className="story-spread">
          <div className="story-intro">
            <p className="story-date">
              {isEnglish ? "Our story" : "រឿងរ៉ាវរបស់យើង"}
              <span aria-hidden="true" />
              {formatStoryDate(RELATIONSHIP_START_DATE, language)}
            </p>
            <h1 id="couple" className="font-serif">
              {story.first}
              <span><i>&amp;</i> {story.second}</span>
            </h1>
            <p className="story-description">{story.description}</p>
            <div className="story-actions">
              <Link href="/gallery" className="story-button">
                {isEnglish ? "View gallery" : "មើលរូបថត"} <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/events" className="story-link">
                {isEnglish ? "Our timeline" : "ពេលវេលារបស់យើង"} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <PublicGalleryStats />
          </div>

          <figure className="story-frame">
            <Image src={story.portrait} fill preload
              alt={isEnglish ? "A portrait of us together" : "រូបថតយើងទាំងពីរ"}
              sizes="(max-width: 759px) 92vw, (max-width: 1400px) 48vw, 648px"
              className="object-cover" />
            <figcaption>
              <div>
                <strong className="font-serif">{daysTogether || "…"}</strong>
                <span>{isEnglish ? "days together" : "ថ្ងៃរួមគ្នា"}</span>
              </div>
              <Link href="/about">{isEnglish ? "Read our story" : "អានរឿងរ៉ាវរបស់យើង"} <span aria-hidden="true">↗</span></Link>
            </figcaption>
          </figure>
        </div>
        <a className="discover-link" href="#featured-collections">
          {isEnglish ? "Discover" : "ស្វែងយល់"} <span aria-hidden="true">↓</span>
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

          <div ref={collectionGrid} className="grid gap-5 md:grid-cols-3">
            {aboutUsConfig.favoriteMemories.map((item, index) => (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: (index + 1) * 0.08 }}
              >
                <Link
                  href={item.href}
                  className="group block overflow-hidden rounded-2xl border border-white/10 bg-[#11141b] transition-colors hover:border-[#d8a7b1]/40"
                >
                  <div className="memory-preview relative aspect-[4/5] overflow-hidden">
                    {nearCollections && <Image
                      src={item.image}
                      alt={item.title[language]}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                    />}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d12]/90 via-transparent to-transparent" />
                    <span className="absolute right-5 top-5 text-xs tracking-[0.2em] text-white/70">
                    {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="absolute bottom-5 left-5 right-5">
                      <p className="mb-2 text-xs uppercase tracking-[0.18em] text-[#d8a7b1]">
                      {item.description[language]}
                      </p>
                      <h3 className="text-2xl font-semibold">
                      {item.title[language]}
                      </h3>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <OurDates />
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
              onClick={() => window.scrollTo({ top: 0, behavior: "auto" })}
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
