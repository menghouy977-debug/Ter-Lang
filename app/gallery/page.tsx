"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
const PhotoLightbox = dynamic(() => import("../components/PhotoLightbox"));
import { useLanguage } from "../components/LanguageContext";
import MemoryBook from "../components/MemoryBook";
import UploadedMemoryGallery from "../components/UploadedMemoryGallery";
import DynamicAlbumsGallery from "../components/DynamicAlbumsGallery";

export default function GalleryPage() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [query, setQuery] = useState("");

  const galleries = [
    {
      href: "/gallery/trip",
      emoji: "🌴",
      title: isEnglish ? "Trips" : "ដំណើរកម្សាន្ត",
      image: "/images/trip.jpg",
    },
    {
      href: "/gallery/graduation",
      emoji: "🎓",
      title: isEnglish ? "Graduation" : "បញ្ចប់ការសិក្សា",
      image: "/images1/graduation.jpg",
    },
    {
      href: "/gallery/future",
      emoji: "🌟",
      title: isEnglish ? "Our Future" : "អនាគតរួមគ្នា",
      image: "/images2/future.jpg",
    },
  ];

  const photos = galleries.map((gallery, index) => ({
    src: gallery.image,
    alt: gallery.title,
    caption: `${index + 1} · ${gallery.title}`,
  }));
  const visibleGalleries = galleries.filter((gallery) =>
    gallery.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#100d12] px-5 pb-20 pt-32 text-[#f8f5f0] sm:px-8 lg:px-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-24 h-96 w-96 rounded-full bg-rose-400/[0.08] blur-[120px]"
      />
      <div className="mx-auto max-w-6xl">
        <header className="relative mb-10 text-center">
          <p className="mb-3 text-[10px] uppercase tracking-[0.34em] text-[#d8b576]">
            {isEnglish ? "A life in little moments" : "ជីវិតក្នុងពេលវេលាតូចៗ"}
          </p>
          <h1 className="font-serif text-4xl font-semibold md:text-6xl">
            {isEnglish ? "Our Gallery" : "វិចិត្រសាលរបស់យើង"}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            {isEnglish
              ? "Wander through the chapters and moments we have saved."
              : "ស្វែងយល់តាមជំពូក និងពេលវេលាដែលយើងបានរក្សាទុក។"}
          </p>
        </header>

        <div className="relative mx-auto mb-8 max-w-md">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-lg text-[#d8b576]"
          >
            ⌕
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={isEnglish ? "Search memory collections" : "ស្វែងរកបណ្ដុំអនុស្សាវរីយ៍"}
            placeholder={isEnglish ? "Find a collection…" : "ស្វែងរកបណ្ដុំ..."}
            className="collection-search w-full rounded-full border border-white/15 bg-[#151218]/80 py-3.5 pl-12 pr-5 text-sm text-[#f8f5f0] outline-none transition placeholder:text-slate-500 focus:border-[#d8b576]/70 focus:ring-2 focus:ring-[#d8b576]/15"
          />
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {visibleGalleries.map((gallery, visibleIndex) => {
            const photoIndex = galleries.findIndex((item) => item.href === gallery.href);
            return (
            <motion.article
              key={gallery.href}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: visibleIndex * 0.08 }}
              className="group overflow-hidden rounded-[1.75rem] border border-[#d8a7b1]/15 bg-[#151218] transition-colors duration-300 hover:border-[#d8a7b1]/40"
            >
              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(photoIndex);
                  setLightboxOpen(true);
                }}
                className="block w-full text-left"
                aria-label={`${isEnglish ? "Preview collection" : "មើលបណ្ដុំ"}: ${gallery.title}`}
              >
                <div className="relative h-72 overflow-hidden md:h-[430px]">
                  <Image
                    src={gallery.image}
                    alt={gallery.title}
                    fill
                    loading={visibleIndex === 0 ? "eager" : "lazy"}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0f]/85 via-transparent to-transparent" />
                </div>
              </button>
              <div className="flex items-center justify-between p-5">
                <h2 className="font-serif text-2xl">
                  {gallery.emoji} {gallery.title}
                </h2>
                <Link
                  href={gallery.href}
                  className="rounded-full border border-[#d8a7b1]/35 px-4 py-2 text-sm text-[#edc5cb] transition-colors hover:bg-rose-200/10"
                >
                  {isEnglish ? "View" : "មើល"}
                </Link>
              </div>
            </motion.article>
            );
          })}
          {visibleGalleries.length === 0 && (
            <div className="col-span-full rounded-3xl border border-white/10 bg-white/[0.035] px-6 py-12 text-center">
              <p className="font-serif text-2xl text-[#f8f5f0]">
                {isEnglish ? "No collection found" : "រកមិនឃើញបណ្ដុំទេ"}
              </p>
              <p className="mt-2 text-sm text-slate-400">
                {isEnglish ? "Try another search." : "សូមសាកល្បងពាក្យស្វែងរកផ្សេង។"}
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-5 rounded-full border border-[#d8a7b1]/40 px-5 py-2 text-sm text-[#edc5cb] transition hover:bg-rose-200/10"
              >
                {isEnglish ? "Clear search" : "លុបពាក្យស្វែងរក"}
              </button>
            </div>
          )}
        </div>
        {!query && <MemoryBook />}
        <DynamicAlbumsGallery query={query} />
        <UploadedMemoryGallery query={query} />
      </div>

      {lightboxOpen && <PhotoLightbox
        key={`${lightboxOpen}-${lightboxIndex}`}
        photos={photos}
        initialIndex={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />}
    </main>
  );
}
