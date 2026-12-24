"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useLanguage } from "./LanguageContext";
import PhotoLightbox, { LightboxPhoto } from "./PhotoLightbox";

export default function CollectionGallery({
  title,
  titleKm,
  photos,
}: {
  title: string;
  titleKm: string;
  photos: LightboxPhoto[];
}) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  return (
    <main className="min-h-screen bg-[#100d12] px-5 pb-20 pt-32 text-[#f8f5f0] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/gallery"
          className="text-sm text-[#cbbdc3] transition-colors hover:text-[#edc5cb]"
        >
          ← {isEnglish ? "Back to gallery" : "ត្រឡប់ទៅវិចិត្រសាល"}
        </Link>

        <header className="mb-10 mt-8">
          <p className="mb-3 text-xs uppercase tracking-[0.28em] text-[#d8a7b1]">
            {isEnglish ? "Memory collection" : "បណ្ដុំនៃអនុស្សាវរីយ៍"}
          </p>
          <h1 className="font-serif text-5xl font-semibold sm:text-6xl">
            {isEnglish ? title : titleKm}
          </h1>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {photos.map((photo, photoIndex) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => {
                setIndex(photoIndex);
                setOpen(true);
              }}
              className={`group overflow-hidden rounded-2xl border border-white/10 bg-[#15151b] text-left ${
                photoIndex === 0 ? "lg:col-span-7" : "lg:col-span-5"
              }`}
              aria-label={photo.alt}
            >
              <div className="relative h-72 overflow-hidden sm:h-80 lg:h-[520px]">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 58vw"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0f]/70 via-transparent to-transparent" />
                <span className="absolute bottom-5 left-5 text-xs uppercase tracking-[0.18em] text-white/75">
                  {String(photoIndex + 1).padStart(2, "0")} · View
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <PhotoLightbox
        key={`${open}-${index}`}
        photos={photos}
        initialIndex={index}
        open={open}
        onClose={() => setOpen(false)}
      />
    </main>
  );
}
