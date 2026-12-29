"use client";
import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "./LanguageContext";
import type { PublicMemoryPhoto } from "./usePublicMemoryPhotos";
import { useStory } from "./StoryProvider";
export default function MemoryBook({
  photos,
}: {
  photos: PublicMemoryPhoto[];
}) {
  const reduce = useReducedMotion();
  const [forward, turn] = useState(true);
  const { language } = useLanguage();
  const story = useStory();
  const en = language === "en";
  const pages = [
    {
      image: story.portrait,
      title: story.first + " & " + story.second,
      copy: story.visitorCopy.photobook,
    },
    ...photos.map((p) => ({
      image: p.src + "?thumb=1",
      title: p.title,
      copy: [p.memoryDate, p.albumName, p.description]
        .filter(Boolean)
        .join(" · "),
    })),
    {
      image: story.portrait,
      title: en ? "A letter for you" : "សំបុត្រសម្រាប់អ្នក",
      copy: story.letter,
    },
  ];
  const [index, setIndex] = useState(0);
  const page = pages[index] ?? pages[0];
  return (
    <details
      className="book mt-8"
      onToggle={(e) => {
        if (!e.currentTarget.open) setIndex(0);
      }}
    >
      <summary className="cursor-pointer rounded-2xl border border-[var(--rule)] px-6 py-4 font-serif text-2xl text-[var(--rose)]">
        {en ? "Our photobook" : "សៀវភៅរូបថតរបស់យើង"} ♡
      </summary>
      <section className="overflow-hidden rounded-2xl border border-[var(--rule)] bg-[var(--paper)] p-4 sm:p-7">
        <motion.div
          key={index}
          initial={
            reduce ? false : { rotateY: forward ? -88 : 88, opacity: 0.35 }
          }
          transition={{ duration: 0.62, ease: [0.19, 0.75, 0.21, 1] }}
          animate={{ rotateY: 0, opacity: 1 }}
          style={{
            transformPerspective: 1300,
            transformOrigin: forward ? "left" : "right",
          }}
          className="grid items-center gap-6 sm:grid-cols-2 rounded-xl border border-current/10 bg-gradient-to-r from-black/10 via-transparent to-amber-100/10 p-4 shadow-xl"
        >
          <Image
            className="aspect-[5/4] w-full rounded-xl object-cover"
            unoptimized={page.image.startsWith("/api/")}
            src={page.image}
            alt={page.title}
            width={800}
            height={640}
            sizes="(max-width:640px) 92vw, 45vw"
          />
          <div aria-live="polite" className="px-3 text-center">
            <h2 className="font-serif text-3xl text-[var(--rose)]">
              {page.title}
            </h2>
            <p className="mt-4 whitespace-pre-line leading-8 text-[var(--ink)]">
              {page.copy}
            </p>
          </div>
        </motion.div>
        <div className="mt-6 flex items-center justify-center gap-5">
          <button
            className="account-pill disabled:opacity-30"
            aria-label={en ? "Previous page" : "ទំព័រមុន"}
            disabled={!index}
            onClick={() => {
              turn(false);
              setIndex(index - 1);
            }}
          >
            ←
          </button>
          {index + 1} / {pages.length}
          <button
            className="account-pill disabled:opacity-30"
            aria-label={en ? "Next page" : "ទំព័របន្ទាប់"}
            disabled={index === pages.length - 1}
            onClick={() => {
              turn(true);
              setIndex(index + 1);
            }}
          >
            →
          </button>
        </div>
      </section>
    </details>
  );
}
