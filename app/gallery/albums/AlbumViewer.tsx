"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { galleryJson, prefetchPhotoDetail } from "../../components/galleryPrefetch";
import { markGalleryReturn } from "../../components/galleryScroll";
import dynamic from "next/dynamic";
import type { LightboxPhoto } from "../../components/PhotoLightbox";
const Share=dynamic(()=>import("../../components/Share"));
const PhotoLightbox = dynamic(() => import("../../components/PhotoLightbox"));
import { useLanguage } from "../../components/LanguageContext";

type AlbumDetail = {
  look?: import("../../admin/library-actions").Look;
  id: string;
  name: string;
  slug: string;
  description: string;
  photos: Array<{
    id: string;
    focus?:[number,number];title: string;
    description: string;
    memory_date: string | null;
    src: string;
  }>;
};

export default function AlbumViewer() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug");
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [share,show]=useState(false);const [album, setAlbum] = useState<AlbumDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [cinema, start] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const closePhoto = useCallback(() => setLightboxOpen(false), []);
  useEffect(() => {
    let active = true;
    async function loadAlbum() {
      if (!slug) {
        setAlbum(null);
        setError(false);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(false);
      try {
        const data = await galleryJson<{ album?: AlbumDetail }>(
          `/api/gallery/albums/${encodeURIComponent(slug)}`,
        );
        if (!data.album || !Array.isArray(data.album.photos)) {
          throw new Error("Invalid album response.");
        }
        if (active) {
          setAlbum(data.album);
          setLoading(false);
        }
      } catch {
        if (active) {
          setAlbum(null);
          setError(true);
          setLoading(false);
        }
      }
    }
    void loadAlbum();
    return () => {
      active = false;
    };
  }, [slug]);

  const lightboxPhotos: LightboxPhoto[] =
    album?.photos.map((photo) => ({
      src: photo.src,
      previewSrc: photo.src + (album.look?.layout === "compact" ? "?thumb=1&w=480" : "?thumb=1"),
      alt: photo.title,
      caption: photo.description || photo.title,
      unoptimized: true,
    })) ?? [];

  return (
    <main className="min-h-screen bg-[#100d12] px-5 pb-20 pt-32 text-[#f8f5f0] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/gallery"
          onClick={markGalleryReturn}
          className="text-sm text-[#cbbdc3] transition-colors hover:text-[#edc5cb]"
        >
          ← {isEnglish ? "Back to gallery" : "ត្រឡប់ទៅវិចិត្រសាល"}
        </Link>

        {loading ? (
          <div role="status" aria-busy="true" className="mt-8 animate-pulse">
            <div className="h-4 w-40 rounded bg-white/10" />
            <div className="mt-5 h-12 w-80 max-w-full rounded bg-white/10" />
            <div className="mt-10 h-72 rounded-3xl bg-white/[0.04]" />
          </div>
        ) : error || !slug ? (
          <section className="mt-10 rounded-3xl border border-white/10 bg-white/[0.035] p-8 text-center">
            <h1 className="font-serif text-3xl">
              {isEnglish ? "Album unavailable" : "មិនអាចបង្ហាញអាល់ប៊ុមបានទេ"}
            </h1>
            <p className="mt-3 text-sm text-slate-400">
              {isEnglish
                ? "This album may be private or no longer available."
                : "អាល់ប៊ុមនេះអាចជាឯកជន ឬមិនមានទៀតទេ។"}
            </p>
          </section>
        ) : album ? (
          <>
            <header className="mb-9 mt-8">
              <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-[#d8b576]">
                {album.photos.length}{" "}
                {isEnglish ? "shared photos" : "រូបថតដែលបានចែករំលែក"}
              </p>
              <h1 className="font-serif text-4xl font-semibold sm:text-6xl">
                {album.look?.icon} {album.name}
              </h1>
              <button className="account-pill m-3" onClick={()=>show(!share)} aria-expanded={share}>↗ {isEnglish?"Share · QR":"ចែករំលែក · QR"}</button>{share&&<Share en={isEnglish} url={location.origin+"/gallery/albums?slug="+encodeURIComponent(album.slug)}/>}
              {album.look && (
                <div
                  className="mx-auto mt-4 h-1 w-24 rounded-full"
                  style={{ backgroundColor: album.look.color }}
                />
              )}
              {album.photos.length > 1 && (
                <button
                  className="account-pill mt-5"
                  onClick={() => {
                    start(true);
                    setLightboxIndex(0);
                    setLightboxOpen(true);
                    const audio = document.querySelector<HTMLAudioElement>(
                      ".music-player-shell audio",
                    );
                    if (audio?.paused) void audio.play().catch(() => {});
                  }}
                >
                  ▶ {isEnglish ? "Play with music" : "បញ្ចាំងជាមួយតន្ត្រី"}
                </button>
              )}
              {album.description && (
                <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                  {album.description}
                </p>
              )}
            </header>

            {album.photos.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-white/[0.035] p-8 text-center text-slate-400">
                {isEnglish
                  ? "No public photos in this album yet."
                  : "មិនទាន់មានរូបថតសាធារណៈក្នុងអាល់ប៊ុមនេះទេ។"}
              </p>
            ) : (
              <div
                className={
                  album.look?.layout === "large"
                    ? "grid gap-6 lg:grid-cols-2"
                    : album.look?.layout === "compact"
                      ? "grid grid-cols-2 gap-2 lg:grid-cols-4"
                      : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                }
              >
                {album.photos.map((photo, index) => (
                  <article
                    key={photo.id}
                    style={{
                      borderColor: album.look?.color,
                      contentVisibility: "auto",
                      containIntrinsicSize: "auto 320px",
                    }}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-[#151218]"
                  >
                    <button
                      type="button"
                      onPointerEnter={() => prefetchPhotoDetail(photo.src)}
                      onFocus={() => prefetchPhotoDetail(photo.src)}
                      onPointerDown={() => prefetchPhotoDetail(photo.src)}
                      onClick={() => {
                        start(false);
                        setLightboxIndex(index);
                        setLightboxOpen(true);
                      }}
                      className="block w-full text-left"
                      aria-label={`${isEnglish ? "Open photo" : "បើករូបថត"}: ${photo.title}`}
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-black/20">
                        <Image style={{objectPosition:photo.focus?photo.focus.join("% ")+"%":undefined}} src={
                            photo.src +
                            (album.look?.layout === "compact"
                              ? "?thumb=1&w=480"
                              : "?thumb=1")
                          }
                          alt={photo.title}
                          fill
                          unoptimized
                          loading={index === 0 ? "eager" : "lazy"}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition duration-700 group-hover:scale-[1.04]"
                        />
                      </div>
                    </button>
                    <div className="p-4">
                      <h2 className="font-serif text-xl">{photo.title}</h2>
                      {photo.description && (
                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">
                          {photo.description}
                        </p>
                      )}
                      {photo.memory_date && (
                        <p className="mt-3 text-xs text-[#d8b576]">
                          {photo.memory_date}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : null}
      </div>

      {lightboxOpen && (
        <PhotoLightbox
          key={`${lightboxOpen}-${lightboxIndex}-${album?.id ?? ""}`}
          photos={lightboxPhotos}
          autoStart={cinema}
          initialIndex={lightboxIndex}
          open={lightboxOpen}
          onClose={closePhoto}
        />
      )}
    </main>
  );
}
