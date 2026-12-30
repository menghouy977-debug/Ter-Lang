"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useState } from "react";
import { useLanguage } from "./LanguageContext";
import dynamic from "next/dynamic";
import type { LightboxPhoto } from "./PhotoLightbox";
import { captureLightboxReturn, type LightboxReturn } from "./lightboxReturn";
const PhotoLightbox = dynamic(() => import("./PhotoLightbox"));
import { usePublicMemoryPhotos } from "./usePublicMemoryPhotos";
import GalleryRetryButton from "./GalleryRetryButton";
import type { PhotoCategory } from "../../lib/supabase/database.types";

import { useFavorites } from "./favorites";
export default function CollectionGallery({
  title,
  titleKm,
  photos,
  category,
}: {
  title: string;
  titleKm: string;
  photos: LightboxPhoto[];
  category: PhotoCategory;
}) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const { saved: favorites, toggle: toggleFavorite } = useFavorites();
  const [snapshot, saveSnapshot] = useState<LightboxPhoto[]>([]);
  const [open, setOpen] = useState(false);
  const [opener,setOpener]=useState<LightboxReturn|null>(null);
  const close=useCallback(()=>setOpen(false),[]);
  const [index, setIndex] = useState(0);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [loadedPhotos, setLoadedPhotos] = useState<Set<string>>(new Set());
  const {
    photos: uploadedPhotos,
    loading: uploadedPhotosLoading,
    error: uploadedPhotosError,
    retry: retryUploadedPhotos,
  } = usePublicMemoryPhotos(category);
  const allPhotos: LightboxPhoto[] = [
    ...photos,
    ...uploadedPhotos.map((photo) => ({
      src: photo.src,
      alt: photo.title,
      caption: photo.description || photo.title,
      unoptimized: true,
    })),
  ];

  const visiblePhotos = favoritesOnly
    ? allPhotos.filter((photo) => favorites.has(photo.src))
    : allPhotos;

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
          {uploadedPhotosError && (
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-rose-200/80">
              <p role="status">{isEnglish
                ? "Uploaded photos are temporarily unavailable."
                : "រូបថតដែលបានបង្ហោះមិនអាចបង្ហាញបានបណ្ដោះអាសន្នទេ។"}</p>
              <GalleryRetryButton kind="collection" onRetry={retryUploadedPhotos} en={isEnglish}/>
            </div>
          )}
          {uploadedPhotosLoading && (
            <p role="status" className="mt-4 text-sm text-slate-400">
              {isEnglish
                ? "Loading shared photos…"
                : "កំពុងផ្ទុករូបថតដែលបានចែករំលែក..."}
            </p>
          )}
          <button
            type="button"
            onClick={() => setFavoritesOnly((current) => !current)}
            aria-pressed={favoritesOnly}
            className={`mt-6 rounded-full border px-5 py-2.5 text-sm transition-colors ${
              favoritesOnly
                ? "border-[#edc5cb]/70 bg-[#d8a7b1]/15 text-[#f4d5da]"
                : "border-white/15 text-slate-300 hover:border-[#d8a7b1]/50 hover:text-[#edc5cb]"
            }`}
          >
            {favoritesOnly
              ? isEnglish
                ? "♥ Favorites · Show all"
                : "♥ ចំណូលចិត្ត · បង្ហាញទាំងអស់"
              : isEnglish
                ? "♡ Show favorites"
                : "♡ បង្ហាញចំណូលចិត្ត"}
          </button>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {visiblePhotos.map((photo, visibleIndex) => {
            const photoIndex = allPhotos.findIndex(
              (item) => item.src === photo.src,
            );
            return (
              <article
                key={photo.src}
                className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#15151b] text-left ${
                  photoIndex === 0 ? "lg:col-span-7" : "lg:col-span-5"
                }`}
              >
                <button
                  type="button"
                  onClick={event => {
                    setOpener(captureLightboxReturn(event.currentTarget));
                    setIndex(visibleIndex);
                    saveSnapshot(visiblePhotos);
                    setOpen(true);
                  }}
                  className="block w-full text-left"
                  aria-label={`${isEnglish ? "Open photo" : "បើករូបថត"}: ${photo.alt}`}
                >
                  <div className="memory-preview relative h-72 overflow-hidden bg-[#171319] sm:h-80 lg:h-[520px]">
                    <Image
                      src={
                        photo.src.startsWith("/api/gallery/")
                          ? photo.src + "?thumb=1"
                          : photo.src
                      }
                      alt={photo.alt}
                      fill
                      unoptimized={photo.unoptimized}
                      loading={visibleIndex === 0 ? "eager" : "lazy"}
                      sizes={
                        photoIndex === 0
                          ? "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1360px) 58vw, 750px"
                          : "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1360px) 42vw, 530px"
                      }
                      onLoad={() =>
                        setLoadedPhotos((current) =>
                          new Set(current).add(photo.src),
                        )
                      }
                      className={`h-full w-full object-cover transition duration-700 group-hover:scale-[1.04] ${
                        loadedPhotos.has(photo.src)
                          ? "opacity-100"
                          : "opacity-0"
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0f]/70 via-transparent to-transparent" />
                    <span className="absolute bottom-5 left-5 text-xs uppercase tracking-[0.18em] text-white/75">
                      {String(visibleIndex + 1).padStart(2, "0")} ·{" "}
                      {isEnglish ? "View" : "មើល"}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(photo.src)}
                  aria-pressed={favorites.has(photo.src)}
                  aria-label={
                    favorites.has(photo.src)
                      ? isEnglish
                        ? "Remove from favorites"
                        : "ដកចេញពីចំណូលចិត្ត"
                      : isEnglish
                        ? "Add to favorites"
                        : "បន្ថែមទៅចំណូលចិត្ត"
                  }
                  className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-black/35 text-xl text-[#f4cbd2] backdrop-blur-md hover:bg-black/60"
                >
                  {favorites.has(photo.src) ? "♥" : "♡"}
                </button>
              </article>
            );
          })}
          {visiblePhotos.length === 0 && (
            <p className="col-span-full rounded-2xl border border-white/10 bg-white/[0.035] p-8 text-center text-slate-300">
              {isEnglish
                ? "No favorites in this collection yet. Tap the heart on a photo to save it."
                : "មិនទាន់មានរូបចំណូលចិត្តក្នុងបណ្ដុំនេះទេ។ ចុចបេះដូងលើរូបថតដើម្បីរក្សាទុក។"}
            </p>
          )}
        </div>
      </div>

      {open && (
        <PhotoLightbox
          key={`${open}-${index}`}
          photos={snapshot}
          initialIndex={index}
          open={open}
          onClose={close}
          returnOrigin={opener}
        />
      )}
    </main>
  );
}
