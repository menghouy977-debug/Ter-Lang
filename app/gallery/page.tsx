"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import PhotoLightbox from "../components/PhotoLightbox";
import { useLanguage } from "../components/LanguageContext";

export default function GalleryPage() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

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

  return (
    <main className="min-h-screen bg-[#0b0b0f] px-5 pb-20 pt-32 text-[#f8f5f0] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-10 text-center text-4xl font-bold md:text-6xl">
          {isEnglish ? "Our Gallery" : "វិចិត្រសាលរបស់យើង"}
        </h1>

        <div className="grid gap-6 md:grid-cols-3">
          {galleries.map((gallery, index) => (
            <article
              key={gallery.href}
              className="group overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#15151b]"
            >
              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(index);
                  setLightboxOpen(true);
                }}
                className="block w-full text-left"
              >
                <div className="relative h-72 overflow-hidden md:h-[430px]">
                  <Image
                    src={gallery.image}
                    alt={gallery.title}
                    fill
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
                  className="rounded-full border border-[#d4af37]/30 px-4 py-2 text-sm text-[#f5d77a]"
                >
                  {isEnglish ? "View" : "មើល"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      <PhotoLightbox
        key={`${lightboxOpen}-${lightboxIndex}`}
        photos={photos}
        initialIndex={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </main>
  );
}
