"use client";
import { useStory, StoryReady } from "./components/StoryProvider";

import Link from "next/link";
import Image from "next/image";
import { useContext, useEffect, useState } from "react";
import { prefetchGallery } from "./components/galleryPrefetch";
import { useLanguage } from "./components/LanguageContext";
import OurDates from "./components/OurDates";
import RomanticSections from "./components/RomanticSections";
import PublicGalleryStats from "./components/PublicGalleryStats";
import DailyMemory from "./components/DailyMemory";
import NewYearCountdown from "./components/NewYearCountdown";
import { isNewYearDay } from "../lib/newYearCountdown";
import WelcomeExperience from "./components/WelcomeExperience";
import WeekdayScene from "./components/WeekdayScene";
import {FestivalHeroScene} from "./components/FestivalStage";
import { formatStoryDate, RELATIONSHIP_START_DATE } from "./data/story";
import { relationshipDuration } from "../lib/relationshipClock";
import { watchCambodiaDay } from "./components/watchCambodiaDay";
import { useFestivalTheme } from "./components/FestivalThemeContext";
import { WEEKDAY_THEMES, type WeekdayThemeId, type DisplayThemeId } from "../config/festivalThemes";

export default function Homepage({ previewDay, previewWeekday, previewFestival }: { previewDay?: string; previewWeekday?: WeekdayThemeId; previewFestival?: DisplayThemeId }) {
  const { language } = useLanguage();
  const story = useStory();
  const {activeWeekday,activeTheme,currentCambodiaDate} = useFestivalTheme();
  const festival=previewDay?previewFestival:activeTheme;
  const edition = WEEKDAY_THEMES.find(theme => theme.id === (previewDay ? previewWeekday : activeWeekday));
  const storyReady = useContext(StoryReady);
  const [daysTogether, setDaysTogether] = useState<number|null>(null);
  const isEnglish = language === "en";
  useEffect(() => {
    if (previewDay) return;
    const timeout = window.setTimeout(prefetchGallery, 1000);
    return () => window.clearTimeout(timeout);
  }, [previewDay]);
  useEffect(() => {
    return watchCambodiaDay(() => setDaysTogether(relationshipDuration(RELATIONSHIP_START_DATE).totalDays));
  }, []);

  return (
    <main className="min-h-screen bg-[#0b0d12] text-[#f4f1ea]">
      {!previewDay && <WelcomeExperience />}
      <section className="story-hero" aria-labelledby="couple">
        {festival ? <FestivalHeroScene key={festival} theme={festival} preview={!!previewDay}/> : edition && <WeekdayScene key={edition.id} theme={edition.id} preview={!!previewDay} />}
        <div className="story-spread">
          <div className="story-intro">
            {edition && <p className="weekday-edition" data-weekday-edition={edition.id}><span aria-hidden="true">{edition.icon}</span>{edition[language]}</p>}
            <p className="story-date">
              {isEnglish ? "Our story" : "រឿងរ៉ាវរបស់យើង"}
              <span aria-hidden="true" />
              {formatStoryDate(RELATIONSHIP_START_DATE, language)}
            </p>
            <h1 id="couple" data-long-names={isEnglish && Math.max(story.first.length, story.second.length) > 24 ? "true" : undefined} className="font-serif">
              {story.first}
              <span>
                <i>&amp;</i> {story.second}
              </span>
            </h1>
            <p className="story-description">{story.description}</p>
            <div className="story-actions">
              <Link href="/gallery" className="story-button">
                {isEnglish ? "View gallery" : "មើលរូបថត"}{" "}
                <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/journey" className="story-link">{isEnglish?"Love Journey":"ដំណើរស្នេហា"} ♡</Link>
              <Link href="/events" className="story-link">
                {isEnglish ? "Our timeline" : "ពេលវេលារបស់យើង"}{" "}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
            <PublicGalleryStats />
          </div>

          <figure className="story-frame">
            <Image
              src={story.portrait}
              fill
              preload
              alt={isEnglish ? "A portrait of us together" : "រូបថតយើងទាំងពីរ"}
              sizes="(max-width: 759px) 92vw, (max-width: 1400px) 48vw, 648px"
              className="object-cover"
            />
            <figcaption>
              <div>
                <strong data-relationship-days className="font-serif tabular-nums">{daysTogether ?? "…"}</strong>
                <span>{isEnglish ? "days together" : "ថ្ងៃរួមគ្នា"}</span>
              </div>
              <Link href="/about">
                {isEnglish ? "Read our story" : "អានរឿងរ៉ាវរបស់យើង"}{" "}
                <span aria-hidden="true">↗</span>
              </Link>
            </figcaption>
          </figure>
        </div>
        {story.sections.length > 0 && (
          <a className="discover-link" href="#home-sections">
            {isEnglish ? "Discover" : "ស្វែងយល់"}{" "}
            <span aria-hidden="true">↓</span>
          </a>
        )}
      </section>

      <div id="home-sections" className="scroll-mt-24">
        {!previewDay && storyReady && story.features.newYearCountdown && isNewYearDay(currentCambodiaDate) && <NewYearCountdown />}
        {!previewDay && storyReady && story.features.dailyMemory && <DailyMemory />}
        {story.sections.map((k) =>
          k === "dates" ? (
            <OurDates key={k} previewDay={previewDay} />
          ) : (
            <RomanticSections key={k} section={k} />
          ),
        )}
      </div>

      <footer className="relative overflow-hidden border-t border-white/10 px-5 py-14 sm:px-8 lg:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-[#d8b576]/[0.08] blur-[90px]"
        />
        <div className="relative mx-auto grid max-w-7xl gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <div className="max-w-2xl">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#d8b576]">
              {isEnglish
                ? "One more look" : "មើលម្តងទៀត"}
            </p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-[#fff7f4] sm:text-4xl">
              {story.visitorCopy.homeClosing}
            </h2>
            <p className="mt-4 text-sm text-slate-400">
              Our Memories <span className="mx-2 text-[#d8b576]">♡</span>
              {isEnglish
                ? "Every Moment, Our Story"
                : "រាល់ពេលវេលា គឺជារឿងរ៉ាវរបស់យើង"}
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
              onClick={(e) =>
                e.currentTarget.ownerDocument.defaultView?.scrollTo({
                  top: 0,
                  behavior: "auto",
                })
              }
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
