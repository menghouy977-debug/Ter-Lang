"use client";

import type { GalleryEvent } from "../../lib/albums/events";
import { isMoreMemoriesAlbum } from "../../lib/photos/destinations";
import dynamic from "next/dynamic";const Atlas=dynamic(()=>import("./Atlas"));
import EventBanner from "./EventBanner";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "./LanguageContext";
import { galleryJson, prefetchAlbum } from "./galleryPrefetch";
import GalleryRetryButton from "./GalleryRetryButton";
import { matchesGalleryText, normalizeGalleryQuery, galleryAlbumHref } from "../../lib/gallerySearch";

type PublicAlbumCard = {point?:[number,number];
  id: string;
  name: string;
  slug: string;
  description: string;
  photoCount: number;
  cover: {focus?:[number,number]; src: string; alt: string } | null;
};

export default function DynamicAlbumsGallery({ query, photoMatches, photoSearchLoading, photoSearchError }: { query: string; photoMatches: ReadonlyMap<string,number>; photoSearchLoading: boolean; photoSearchError: boolean }) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const [events, setEvents] = useState<GalleryEvent[]>([]);
  const [albums, setAlbums] = useState<PublicAlbumCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  function retry() { setLoading(true); setError(false); setAttempt(n => n + 1); }

  useEffect(() => {
    let active = true;
    async function loadAlbums() {
      try {
        const data = await galleryJson<{
          albums?: PublicAlbumCard[];
          events?: GalleryEvent[];
        }>("/api/gallery/albums", attempt > 0);
        if (!Array.isArray(data.albums))
          throw new Error("Invalid album response.");
        if (active) {
          // The feed is not a public album card, event assignment, or map pin.
          const displayed = data.albums.filter((a) => !isMoreMemoriesAlbum(a));
          const allowed = new Set(displayed.map((a) => a.id));
          setAlbums(displayed);
          setEvents((data.events ?? []).map((e) => ({ ...e, albums: e.albums.filter((id) => allowed.has(id)) })).filter((e) => e.albums.length > 0));
          setError(false);
          setLoading(false);
        }
      } catch {
        if (active) {
          setError(true);
          setLoading(false);
        }
      }
    }

    void loadAlbums();
    return () => {
      active = false;
    };
  }, [attempt]);

  const groups = useMemo(() => {
    const q = normalizeGalleryQuery(query);
    const remaining = new Map(albums.map((a) => [a.id, a]));
    const matches = (a: PublicAlbumCard) =>
      matchesGalleryText(q, a.name, a.description) || photoMatches.has(a.slug);
    const list: { event: GalleryEvent | null; cards: PublicAlbumCard[] }[] = [];
    for (const event of events) {
      const all = matchesGalleryText(q, event.en, event.km, event.location, event.date);
      const cards: PublicAlbumCard[] = [];
      for (const id of event.albums) {
        const album = remaining.get(id);
        remaining.delete(id);
        if (album && (all || matches(album))) cards.push(album);
      }
      if (cards.length) list.push({ event, cards });
    }
    const other = Array.from(remaining.values()).filter(matches);
    // Keep unassigned albums searchable and saved, but omit their default section.
    if (other.length && (events.length === 0 || q)) list.push({ event: null, cards: other });
    return list;
  }, [albums, events, query, photoMatches]);
  const matchCount = groups.reduce((total, group) => total + group.cards.length, 0);

  if (loading) {
    return (
      <section
        className="mt-14 border-t border-white/10 pt-12"
        aria-busy="true"
      >
        <p className="animate-pulse text-sm text-slate-400">
          {isEnglish ? "Loading albums…" : "កំពុងផ្ទុកអាល់ប៊ុម..."}
        </p>
      </section>
    );
  }
  if (error) {
    return (
      <section className="mt-14 border-t border-white/10 pt-12">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200/20 bg-rose-200/[0.05] p-5 text-sm text-rose-100/80">
          <p role="status">{isEnglish
            ? "Public albums are temporarily unavailable."
            : "អាល់ប៊ុមសាធារណៈមិនអាចបង្ហាញបានបណ្ដោះអាសន្នទេ។"}</p>
          <GalleryRetryButton kind="albums" onRetry={retry} en={isEnglish}/>
        </div>
      </section>
    );
  }
  if (albums.length === 0 && !query.trim()) return null;

  return (
    <section
      className="mt-14 border-t border-white/10 pt-12"
      aria-labelledby="public-albums-heading"
    >
      {albums.some(a=>a.point)&&!query.trim()&&<Atlas albums={albums}/>}<header className="mb-7">
        <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-[#d8b576]">
          {isEnglish ? "By occasion" : "តាមឱកាស"}
        </p>
        <h2
          id="public-albums-heading"
          className="font-serif text-3xl sm:text-4xl"
        >
          {isEnglish ? "Photo albums" : "អាល់ប៊ុមរូបថត"}
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          {isEnglish
            ? "Choose an album to see all its photos." : "ជ្រើសរើសអាល់ប៊ុមដើម្បីមើលរូបថតទាំងអស់។"}
        </p>
      </header>

      {query.trim() && <p data-gallery-album-results role="status" className="mb-5 text-sm text-[#d8b576]">
        {isEnglish ? matchCount + (matchCount === 1 ? " matching album" : " matching albums") : "អាល់ប៊ុមដែលត្រូវគ្នា៖ " + matchCount}
        {photoSearchLoading && (isEnglish ? " · Checking photos…" : " · កំពុងស្វែងរករូបថត…")}
        {photoSearchError && (isEnglish ? " · Some photo matches could not be loaded." : " · មិនអាចស្វែងរករូបថតខ្លះបាន។")}
      </p>}
      {groups.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/[0.035] p-6 text-center text-sm text-slate-400">
          {isEnglish
            ? (photoSearchLoading ? "Checking photo titles and captions…" : "No public albums match your search.")
            : "រកមិនឃើញអាល់ប៊ុមសាធារណៈតាមពាក្យស្វែងរកទេ។"}
        </p>
      ) : (
        groups.map(({ event, cards }, groupIndex) => (
          <div key={event?.id ?? "other"} className="mb-12 space-y-5">
            {event ? (
              <>
                <EventBanner event={event} />
                {(event.date || event.location) && (
                  <p>
                    {[event.date, event.location].filter(Boolean).join(" · ")}
                  </p>
                )}
              </>
            ) : null}
            <div data-gallery-grid="albums" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((album, index) => (
                <Link
                  key={album.id}
                  data-gallery-card="album"
                  href={galleryAlbumHref(album.slug, query, photoMatches.has(album.slug))}
                  onPointerEnter={() => prefetchAlbum(album.slug)}
                  onFocus={() => prefetchAlbum(album.slug)}
                  className="group overflow-hidden rounded-[1.5rem] border border-[#d8a7b1]/15 bg-[#151218] transition duration-300 hover:-translate-y-1 hover:border-[#d8a7b1]/45"
                >
                  <div className="festival-photo relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#d8a7b1]/20 via-[#211a22] to-[#d8b576]/10">
                    {!album.cover && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-4 grid place-items-center rounded-[1.1rem] border border-amber-100/25 bg-[radial-gradient(ellipse_at_center,#714853,transparent_72%)]"
                      >
                        <span className="font-serif text-4xl tracking-widest text-amber-100">
                          ✧ ♡ ✧
                        </span>
                      </div>
                    )}
                    {album.cover && (
                      <Image
                        loading={
                          groupIndex === 0 && index === 0 ? "eager" : "lazy"
                        }
                        style={{objectPosition:album.cover.focus?album.cover.focus.join("% ")+"%":undefined}} src={album.cover.src + "?thumb=1"}
                        alt={album.cover.alt}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-700 group-hover:scale-[1.04]"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090d]/80 via-transparent to-transparent" />
                    <span data-gallery-card-count className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-xs text-white backdrop-blur-md">
                      {album.photoCount} {isEnglish ? (album.photoCount===1?"photo":"photos") : "រូបថត"}
                    </span>
                    <span
                      aria-hidden="true" data-gallery-card-arrow
                      className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/25 text-lg text-white backdrop-blur-md transition group-hover:bg-white/15"
                    >
                      ↗
                    </span>
                  </div>
                  <div data-gallery-card-content className="p-5">
                    <h3 className="font-serif text-2xl text-[#f8f5f0]">
                      {album.name}
                    </h3>
                    {query.trim() && !!photoMatches.get(album.slug) && <p data-album-photo-matches className="mt-2 text-xs font-medium text-[#d8b576]">{isEnglish ? photoMatches.get(album.slug) + (photoMatches.get(album.slug) === 1 ? " matching photo inside" : " matching photos inside") : "រូបថតដែលត្រូវគ្នា៖ " + photoMatches.get(album.slug)}</p>}
                    {album.description && (
                      <p data-gallery-card-description className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">
                        {album.description}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))
      )}
    </section>
  );
}
