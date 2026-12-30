"use client";
import Image from "next/image";
import type { Letter } from "../../lib/library";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useStory } from "../components/StoryProvider";
import { useLanguage } from "../components/LanguageContext";
import { usePublicMemoryPhotos } from "../components/usePublicMemoryPhotos";
import GalleryRetryButton from "../components/GalleryRetryButton";
import { useFestivalTheme } from "../components/FestivalThemeContext";
import { RELATIONSHIP_START_DATE } from "../data/story";
import dynamic from "next/dynamic";
const Viewer = dynamic(() => import("../components/PhotoLightbox"));
function Recap() {
  const { language } = useLanguage(),
    en = language === "en";
  const { currentCambodiaDate: today } = useFestivalTheme();
  const { photos, loading, error, retry } = usePublicMemoryPhotos();
  const [show, set] = useState(false);
  if (loading || !today) return <div data-skeleton="" />;
  if (error)
    return (
      <div className="flex flex-wrap items-center gap-3"><p role="status">{en ? "Photos are temporarily unavailable." : "មិនអាចផ្ទុករូបថតបានបណ្ដោះអាសន្ន។"}</p><GalleryRetryButton kind="recap" onRetry={retry} en={en}/></div>
    );
  const year = Number(today.slice(0, 4)),
    anniversary = RELATIONSHIP_START_DATE.slice(4);
  const end = year + anniversary <= today ? year : year - 1;
  const dated = photos.filter((p) => p.memoryDate && p.memoryDate <= today);
  const lastYear = dated.filter(
    (p) => p.memoryDate! > year - 1 + today.slice(4),
  );
  const cycle = dated.filter(
    (p) =>
      p.memoryDate! > end - 1 + anniversary &&
      p.memoryDate! <= end + anniversary,
  );
  const [annual, switchAnnual] = [
    cycle.length > 0 && today.slice(4) === anniversary,
    cycle.length > 0,
  ];
  return (
    <Reel
      key={today}
      annual={annual}
      hasCycle={switchAnnual}
      year={end}
      cycle={cycle}
      recent={lastYear}
      all={photos}
      show={show}
      set={set}
    />
  );
}
type Photos = ReturnType<typeof usePublicMemoryPhotos>["photos"];
function Reel({
  annual,
  hasCycle,
  year,
  cycle,
  recent,
  all,
  show,
  set,
}: {
  annual: boolean;
  hasCycle: boolean;
  year: number;
  cycle: Photos;
  recent: Photos;
  all: Photos;
  show: boolean;
  set: (v: boolean) => void;
}) {
  const en = useLanguage().language === "en";
  const [mode, choose] = useState(
    annual ? "cycle" : recent.length ? "recent" : "all",
  );
  const list = (mode === "cycle" ? cycle : mode === "recent" ? recent : all)
    .slice()
    .reverse();
  if (!list.length) return null;
  return (
    <section className="space-y-6 py-12">
      <h2 className="font-serif text-4xl">
        {en ? "Our year in photographs" : "មួយឆ្នាំនៃរូបថតរបស់យើង"}
      </h2>
      <select
        className="rounded-full bg-[#30212b] px-4 py-3 text-white"
        value={mode}
        onChange={(e) => choose(e.target.value)}
      >
        {hasCycle && (
          <option value="cycle">
            {year} · {en ? "Anniversary recap" : "រំលឹកខួបស្នេហា"}
          </option>
        )}
        {!!recent.length && (
          <option value="recent">
            {en ? "Past 12 months" : "១២ខែចុងក្រោយ"}
          </option>
        )}
        <option value="all">{en ? "All memories" : "គ្រប់អនុស្សាវរីយ៍"}</option>
      </select>
      <div className="flex justify-center gap-2">
        {list.slice(0, 4).map((p, i) => (
          <Image
            key={p.id}
            src={p.src + "?thumb=1"}
            alt={p.title}
            width={180}
            height={230}
            unoptimized
            className={
              "w-1/5 aspect-[3/4] object-cover rounded border-4 border-[#fff2db] " +
              (i % 2 ? "rotate-3" : "-rotate-3")
            }
          />
        ))}
      </div>
      <button className="account-pill" onClick={() => set(true)}>
        ▶ {en ? "Watch together" : "មើលជាមួយគ្នា"} · {list.length}
      </button>
      {show && (
        <Viewer
          open
          autoStart
          onClose={() => set(false)}
          photos={list.map((p) => ({
            src: p.src,
            alt: p.title,
            caption: [p.memoryDate, p.title].filter(Boolean).join(" · "),
            unoptimized: true,
          }))}
        />
      )}
    </section>
  );
}
export default function Surprise() {
  const story = useStory(),
    en = useLanguage().language === "en",
    reduce = useReducedMotion();
  const [opened, open] = useState(false);
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 pb-32 pt-44 text-center">
      <h1 className="font-serif text-5xl leading-relaxed">
        {story.first} ♡ {story.second}
      </h1>
      {!opened ? (
        <button
          className="my-16 w-full max-w-sm rounded-2xl border border-amber-200/50 bg-gradient-to-br from-[#623144] to-[#2c1625] py-16 text-rose-100 shadow-xl"
          onClick={() => open(true)}
        >
          <span className="block text-6xl">💌</span>
          {en ? "Open your surprise" : "បើកកាដូរបស់អ្នក"}
        </button>
      ) : (
        <>
          <motion.article
            initial={reduce ? false : { opacity: 0, y: 35, rotate: -3 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            className="my-10 whitespace-pre-line rounded-xl bg-[#fff3df] p-8 font-serif text-xl leading-loose text-[#502d39] shadow-xl"
          >
            {story.letter}
          </motion.article>
          <Revealed en={en} />
          <Recap />
        </>
      )}
    </main>
  );
}

function Revealed({ en }: { en: boolean }) {
  const [items, set] = useState<Letter[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    const refresh = () => {
      if (!document.hidden)
        fetch("/api/letters", { signal: controller.signal, cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((v) => {
            if (Array.isArray(v)) set(v);
          })
          .catch(() => {});
    };
    refresh();
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return items.map((l) => (
    <article
      key={l.day}
      className="my-8 whitespace-pre-wrap break-words rounded-2xl border border-rose-300/40 p-6 text-left font-serif text-xl leading-loose"
    >
      <time className="block text-sm">💌 {l.day}</time>
      {en ? l.en || l.km : l.km || l.en}
    </article>
  ));
}
