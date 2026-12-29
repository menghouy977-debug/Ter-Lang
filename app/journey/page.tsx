"use client";
import { useContext, useState } from "react";
import { useLanguage } from "../components/LanguageContext";
import { useStory } from "../components/StoryProvider";
import { usePublicMemoryPhotos } from "../components/usePublicMemoryPhotos";
import { ExperienceContext } from "../components/Experience";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
export default function Journey() {
  const { chapters } = useContext(ExperienceContext),
    en = useLanguage().language === "en",
    story = useStory();
  const { photos } = usePublicMemoryPhotos();
  const [position, slide] = useState(50);
  const chosen = chapters.flatMap((c) =>
    photos.filter((p) => p.id === c.photo),
  );
  const dated = photos
    .filter((p) => p.memoryDate)
    .sort((a, b) => a.memoryDate!.localeCompare(b.memoryDate!));
  const [left, chooseLeft] = useState(""),
    [right, chooseRight] = useState("");
  const samples = Array.from(
    new Set([...chosen, ...dated.slice(-3), ...photos]),
  ).slice(0, 3);
  const preferred =
    chosen.length > 1 && chosen[0] !== chosen.at(-1) ? chosen : dated;
  const defaults = preferred.length > 1 ? preferred : photos;
  const first = photos.find((p) => p.id === left) ?? defaults[0];
  const last = photos.find((p) => p.id === right) ?? defaults.at(-1);
  const pair = first && last ? [first, last] : [];
  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-32 pt-36">
      <header className="mb-20 text-center">
        <p className="tracking-widest">
          {story.first} ♡ {story.second}
        </p>
        <h1 className="my-6 font-serif text-6xl sm:text-8xl">
          {en ? "Love Journey" : "ដំណើរស្នេហា"}
        </h1>
        <p>{story.visitorCopy.journey}</p>
      </header>
      {chapters.map((ch, i) => {
        const p = photos.find((p) => p.id === ch.photo);
        const title = (en ? ch.en : ch.km) || ch.en || ch.km;
        return (
          <motion.article
            key={i}
            initial={{ opacity: 0.45, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8 }}
            className="mb-16 grid items-center gap-8 border-t border-current/15 pt-10 sm:grid-cols-2"
          >
            <div className={i % 2 ? "sm:order-last" : ""}>
              <p className="text-sm tracking-widest text-[var(--rose)]">
                {String(i + 1).padStart(2, "0")} ·{" "}
                {ch.date || p?.memoryDate || "♡"}
              </p>
              <h2 className="my-5 font-serif text-4xl sm:text-5xl">{title}</h2>
              <p className="whitespace-pre-line break-words leading-8">
                {(en ? ch.textEn : ch.textKm) ||
                  ch.textEn ||
                  ch.textKm ||
                  p?.description}
              </p>
            </div>
            {p ? (
              <Image
                src={p.src + "?thumb=1"}
                alt={p.title}
                unoptimized
                width={800}
                height={650}
                className="max-h-[65vh] w-full rounded-[2rem] object-contain shadow-lg"
              />
            ) : (
              <div className="grid min-h-36 place-items-center rounded-[2rem] bg-gradient-to-br from-rose-300/15 to-amber-300/5 text-6xl text-[var(--rose)]">
                {["✧", "❀", "♡", "✈", "♢", "⚭", "⌂"][i % 7]}
              </div>
            )}
          </motion.article>
        );
      })}
      {samples.length > 0 && (
        <div className="my-20 flex flex-wrap justify-center gap-3">
          {samples.slice(0, 3).map((p, i) => (
            <figure
              key={i}
              className="w-[42%] bg-[#fff8ee] p-2 text-[#462c30] shadow-xl sm:w-[29%] sm:p-4"
              style={{ transform: "rotate(" + (i * 5 - 5) + "deg)" }}
            >
              <Image
                src={p.src + "?thumb=1&w=480"}
                alt={p.title}
                unoptimized
                width={480}
                height={480}
                className="aspect-square object-cover"
              />
              <figcaption
                className="mt-3 text-center text-lg"
                style={{ fontFamily: "cursive" }}
              >
                {p.title}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      {photos.length > 1 && pair.length > 1 && (
        <section className="mx-auto max-w-2xl text-center">
          <h2 className="mb-7 font-serif text-4xl">
            {preferred.length > 1 && !left && !right
              ? en
                ? "Before & now"
                : "ពីមុន និងឥឡូវ"
              : en
                ? "Compare photos"
                : "ប្រៀបធៀបរូបថត"}
          </h2>
          <div className="journey-edit mb-4 grid grid-cols-2 gap-3 text-sm">
            {pair.map((p, i) => (
              <label className="min-w-0" key={i}>
                {i ? (en ? "Right" : "ស្ដាំ") : en ? "Left" : "ឆ្វេង"}
                <select
                  value={p.id}
                  onChange={(e) =>
                    (i ? chooseRight : chooseLeft)(e.target.value)
                  }
                >
                  {photos.map((option, index) => (
                    <option
                      key={option.id}
                      value={option.id}
                      disabled={option.id === pair[1 - i].id}
                    >
                      {index + 1} · {option.title}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            {[pair[pair.length - 1], pair[0]].map((p, i) => (
              <Image
                key={i}
                fill
                unoptimized
                alt={p.title}
                src={p.src + "?thumb=1"}
                className="object-cover"
                style={{
                  clipPath: i
                    ? "inset(0 " + (100 - position) + "% 0 0)"
                    : undefined,
                }}
              />
            ))}
            <div
              className="absolute inset-y-0 border-l-2 border-white"
              style={{ left: position + "%" }}
            />
          </div>
          <input
            aria-label={en ? "Compare photographs" : "ប្រៀបធៀបរូបថត"}
            className="mt-5 w-full accent-rose-400"
            type="range"
            min="0"
            max="100"
            value={position}
            onChange={(e) => slide(+e.target.value)}
          />
          <div className="flex justify-between text-sm">
            <span>{pair[0].title}</span>
            <span>{pair[pair.length - 1].title}</span>
          </div>
        </section>
      )}
      <Link href="/gallery" className="account-pill mt-10">
        {en ? "Our memories" : "អនុស្សាវរីយ៍"} →
      </Link>
    </main>
  );
}
