"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "./LanguageContext";
import { useStory } from "./StoryProvider";
import { nextDate, celebrationDate } from "../../lib/celebrationDates";
import Celebration from "./Celebration";
import { RELATIONSHIP_START_DATE, formatStoryDate } from "../data/story";
import { cambodiaMemoryDay } from "../../lib/dailyMemory";
import type { PublicMemoryPhoto } from "./usePublicMemoryPhotos";

type InstallEvent = Event & { prompt: () => Promise<void> };
export default function OurDates({ previewDay }: { previewDay?: string }) {
  const { language } = useLanguage();
  const en = language === "en";
  const { first, second, birthdays } = useStory();
  const [current, setToday] = useState("");
  const today = previewDay || current;
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [memories, setMemory] = useState<PublicMemoryPhoto[]>([]);
  const [index, choose] = useState(0);
  const memory = memories[index];
  useEffect(() => {
    if (previewDay) return;
    const update = () => setToday(cambodiaMemoryDay());
    update();
    const timer = setInterval(update, 1000);
    const ready = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", ready);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => {
      clearInterval(timer);
      window.removeEventListener("beforeinstallprompt", ready);
    };
  }, [previewDay]);
  useEffect(() => {
    if (!today) return;
    const controller = new AbortController();
    fetch("/api/gallery/photos?day=" + today, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        setMemory(data.photos ?? []);
        choose(0);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [today]);
  const elapsed =
    (Date.parse(today) - Date.parse(RELATIONSHIP_START_DATE)) / 86400000;
  const goals = [100, 500, 1000, 2000, 3000, 4000, 5000];
  const next = goals.find((n) => n > elapsed);
  const dates = [RELATIONSHIP_START_DATE.slice(5), ...birthdays];
  return (
    <section
      id="our-dates"
      className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10"
    >
      <div className="date-ribbon">
        {today &&
          dates.map((md, i) => {
            if (!md) return null;
            const date = nextDate(today, md);
            if (!date) return null;
            const days = (Date.parse(date) - Date.parse(today)) / 86400000;
            if (days === 0) {
              return (
                <Celebration
                  key={today + "-" + i}
                  date={date}
                  anniversary={i === 0}
                  name={
                    i === 0 ? first + " & " + second : i === 1 ? first : second
                  }
                />
              );
            }
            const title =
              i === 0
                ? en
                  ? "Our anniversary"
                  : "ខួបស្នេហារបស់យើង"
                : en
                  ? (i === 1 ? first : second) + "’s birthday"
                  : "ថ្ងៃកំណើត " + (i === 1 ? first : second);
            return (
              <div key={i}>
                <p className="text-sm">
                  {title} ·{" "}
                  {i === 0
                    ? celebrationDate(date)
                    : formatStoryDate(date, language)}
                </p>
                <h2 className="mt-2 font-serif text-3xl">
                  {en
                    ? days + (days === 1 ? " day to go" : " days to go")
                    : "នៅសល់ " +
                      days.toLocaleString("km-KH-u-nu-khmr") +
                      " ថ្ងៃ"}
                </h2>
              </div>
            );
          })}
        <Link className="account-pill" href="/surprise">
          {en ? "✉ A surprise for you" : "✉ កាដូសម្រាប់អ្នក"}
        </Link>
        {memory && (
          <div>
            <Link
              className="flex items-center gap-4"
              href={
                "/gallery/albums?slug=" + encodeURIComponent(memory.albumSlug)
              }
            >
              <Image
                src={memory.src + "?thumb=1&w=240"}
                alt={memory.title}
                unoptimized
                width={80}
                height={80}
                className="size-20 rounded-xl object-cover"
              />
              <span>
                {en ? "On this day" : "កាលពីថ្ងៃនេះ"} ·{" "}
                {memory.memoryDate?.slice(0, 4)}
                <br />
                {memory.title}
              </span>
            </Link>
            {memories.length > 1 && (
              <button
                className="account-pill mt-2"
                onClick={() => choose((index + 1) % memories.length)}
              >
                {en ? "Next memory" : "អនុស្សាវរីយ៍បន្ទាប់"} · {index + 1}/
                {memories.length} →
              </button>
            )}
          </div>
        )}
        <details className="max-w-sm text-sm">
          <summary className="cursor-pointer py-2">
            {en ? "Add to home screen" : "បន្ថែមទៅអេក្រង់ដើម"} ↗
          </summary>
          {install ? (
            <button
              className="account-pill"
              onClick={() => {
                void install.prompt();
                setInstall(null);
              }}
            >
              {en ? "Install" : "ដំឡើង"}
            </button>
          ) : (
            <p>
              {en
                ? "In Safari, choose Share → Add to Home Screen. In Chrome, open the menu and choose Install app or Add to Home screen."
                : "ក្នុង Safari ចុច Share → Add to Home Screen។ ក្នុង Chrome ចុចម៉ឺនុយ → Install app ឬ Add to Home screen។"}
            </p>
          )}
        </details>
      </div>
      {elapsed >= 0 && (
        <details
          className="my-5 rounded-2xl border border-current/15 px-5 py-4"
          open={goals.includes(elapsed)}
        >
          <summary data-relationship-milestone-days={elapsed} className="cursor-pointer font-serif text-xl">
            ♡ {en ? "Our milestones" : "ព្រឹត្តិការណ៍ស្នេហា"} · {elapsed}{" "}
            {en ? "days" : "ថ្ងៃ"}
          </summary>
          <div className="my-4 flex flex-wrap gap-3">
            {goals
              .filter((n) => n <= elapsed || n === next)
              .map((n) => (
                <div
                  className="rounded-xl border border-current/15 p-3"
                  key={n}
                >
                  <strong>
                    {n <= elapsed ? "🏅" : "☆"} {n} {en ? "days" : "ថ្ងៃ"}
                  </strong>
                  <p className="text-xs">
                    {formatStoryDate(
                      new Date(
                        Date.parse(RELATIONSHIP_START_DATE) + n * 86400000,
                      )
                        .toISOString()
                        .slice(0, 10),
                      language,
                    )}
                  </p>
                </div>
              ))}
          </div>
          {next && (
            <progress
              aria-label={en ? "Next milestone" : "គោលដៅបន្ទាប់"}
              max={next}
              value={elapsed}
              className="w-full accent-rose-400"
            />
          )}
        </details>
      )}
    </section>
  );
}
