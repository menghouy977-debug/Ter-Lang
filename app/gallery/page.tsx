"use client";

import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useStory, StoryReady } from "../components/StoryProvider";
import { findGalleryReturnY, finishGalleryReturn, getGalleryReturn, rememberGalleryDeparture } from "../components/galleryScroll";
import { useLanguage } from "../components/LanguageContext";
import {usePublicMemoryPhotos} from "../components/usePublicMemoryPhotos";
import MemoryBook from "../components/MemoryBook";
import GalleryQuickNav from "../components/GalleryQuickNav";
import FavoriteCollection from "../components/FavoriteCollection";
import GalleryDensityControl from "../components/GalleryDensityControl";
import { canChooseGalleryDensity, useGalleryDensity } from "../components/galleryDensity";
import { jumpToGallerySection } from "../components/galleryNavigation";
import UploadedMemoryGallery from "../components/UploadedMemoryGallery";
import DynamicAlbumsGallery from "../components/DynamicAlbumsGallery";
import { isMoreMemoriesAlbum } from "../../lib/photos/destinations";
import { matchingAlbumPhotoCounts } from "../../lib/gallerySearch";

export default function GalleryPage() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const storyReady = useContext(StoryReady);
  const { features, visitorCopy } = useStory();
  const { density, choose } = useGalleryDensity(features.galleryLayout);
  const library=usePublicMemoryPhotos();
  const standaloneLibrary = { ...library, photos: library.photos.filter((photo) => isMoreMemoriesAlbum({ id: photo.albumId, slug: photo.albumSlug })) };
  const [query, setQuery] = useState("");
  const mainRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const albumPhotoMatches = useMemo(() => matchingAlbumPhotoCounts(library.photos.filter(photo => !isMoreMemoriesAlbum({id:photo.albumId,slug:photo.albumSlug})), query), [library.photos, query]);

  useEffect(() => {
    if (!storyReady) return;
    const position = getGalleryReturn();
    if (!position) return;
    const started = performance.now();
    let frame = 0;
    let stopped = false;
    let stableAt = 0;
    let previousTarget: number | null = null;
    const finish = () => {
      stopped = true;
      cancelAnimationFrame(frame);
      finishGalleryReturn(position);
      window.removeEventListener("wheel", finish);
      window.removeEventListener("touchstart", finish);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", finish);
    };
    // Stop automatic movement as soon as the visitor starts interacting.
    window.addEventListener("wheel", finish, { passive: true });
    window.addEventListener("touchstart", finish, { passive: true });
    window.addEventListener("pointerdown", finish, { passive: true });
    window.addEventListener("keydown", finish);
    const restore = () => {
      if (stopped) return;
      const now = performance.now();
      const main = mainRef.current;
      const target = main && findGalleryReturnY(main, position);
      const timedOut = now - started > 12_000;
      const wanted = target ?? (timedOut ? position.y : null);
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (wanted !== null && (max >= wanted - 2 || timedOut)) {
        window.scrollTo({ top: Math.min(wanted, max), behavior: "instant" });
        if (previousTarget !== null && Math.abs(wanted - previousTarget) < 2) {
          if (!stableAt) stableAt = now;
          if (now - stableAt > 180 || timedOut) {
            finish();
            return;
          }
        } else stableAt = 0;
        previousTarget = wanted;
      }
      if (timedOut) {
        finish();
        return;
      }
      frame = requestAnimationFrame(restore);
    };
    frame = requestAnimationFrame(() => {
      setQuery(position.query);
      // Wait for React to apply the restored query; API results may arrive later.
      frame = requestAnimationFrame(restore);
    });
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", finish);
      window.removeEventListener("touchstart", finish);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", finish);
    };
  }, [storyReady]);

  return (
    <main data-gallery-density={density} ref={mainRef} onClickCapture={(event) => rememberGalleryDeparture(event, query)} className="relative min-h-screen overflow-hidden bg-[#100d12] px-5 pb-20 pt-32 text-[#f8f5f0] sm:px-8 lg:px-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-24 h-96 w-96 rounded-full bg-rose-400/[0.08] blur-[120px]"
      />
      <div className="mx-auto max-w-6xl">
        <header className="relative mb-10 text-center">
          <p className="mb-3 text-[10px] uppercase tracking-[0.34em] text-[#d8b576]">
            {isEnglish ? "The photo archive" : "បណ្ណាល័យរូបថត"}
          </p>
          <h1 className="font-serif text-4xl font-semibold md:text-6xl">
            {isEnglish ? "Our Gallery" : "វិចិត្រសាលរបស់យើង"}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            {visitorCopy.gallery}
          </p>
        </header>

        <div className="mx-auto mb-8 flex max-w-3xl flex-wrap items-center justify-center gap-3">
        <div className="relative w-full max-w-md flex-1 min-w-[min(100%,16rem)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-lg text-[#d8b576]"
          >
            ⌕
          </span>
          <input
            ref={searchRef}
            type="search"
            value={query}
            onKeyDown={event => { if (event.key === "Escape" && query) { event.preventDefault(); setQuery(""); } }}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={isEnglish ? "Search memory collections" : "ស្វែងរកបណ្ដុំអនុស្សាវរីយ៍"}
            placeholder={isEnglish ? "Find an event, album or photo…" : "ស្វែងរកព្រឹត្តិការណ៍ អាល់ប៊ុម ឬរូបថត..."}
            className="collection-search w-full rounded-full border border-white/15 bg-[#151218]/80 py-3.5 pl-12 pr-14 text-sm text-[#f8f5f0] outline-none transition placeholder:text-slate-500 focus:border-[#d8b576]/70 focus:ring-2 focus:ring-[#d8b576]/15"
          />
          {query && <button type="button" data-gallery-search-clear aria-label={isEnglish ? "Clear gallery search" : "សម្អាតការស្វែងរក"} onClick={() => {setQuery("");searchRef.current?.focus();}} className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-xl text-[#d8b576] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d8b576]"><span aria-hidden="true">×</span></button>}
        </div>
        {storyReady && canChooseGalleryDensity(features.galleryLayout) && <GalleryDensityControl density={density} choose={choose} en={isEnglish}/>}
        </div>

        {storyReady && features.galleryShortcuts && <GalleryQuickNav searching={!!query.trim()} />}

        {storyReady && features.favoritesShelf && !query.trim() && <FavoriteCollection photos={library.photos} loading={library.loading} error={library.error} retry={library.retry}/>}

        {!query.trim() && (
          <div id="gallery-photobook" className="gallery-jump-target" tabIndex={-1} aria-label={isEnglish ? "Photobook" : "សៀវភៅរូបថត"}>
            <MemoryBook photos={library.photos}/>
          </div>
        )}
        <div id="gallery-albums" className="gallery-jump-target" tabIndex={-1} aria-label={isEnglish ? "Photo albums" : "អាល់ប៊ុមរូបថត"}>
          <DynamicAlbumsGallery query={query} photoMatches={albumPhotoMatches} photoSearchLoading={library.loading} photoSearchError={library.error} />
        </div>
        <div id="gallery-memories" className="gallery-jump-target" tabIndex={-1} aria-label={isEnglish ? "More memories" : "អនុស្សាវរីយ៍បន្ថែម"}>
          <UploadedMemoryGallery library={standaloneLibrary} query={query} calendarEnabled={storyReady && features.memoryCalendar} />
        </div>
        {storyReady && features.galleryShortcuts && <div className="mt-12 text-center">
          <button type="button" data-gallery-jump="gallery-menu" className="gallery-back-button" onClick={() => jumpToGallerySection("gallery-menu")}>
            <span aria-hidden="true">↑</span> {isEnglish ? "Back to gallery choices" : "ត្រឡប់ទៅជម្រើសរូបថត"}
          </button>
        </div>}
      </div>
    </main>
  );
}
