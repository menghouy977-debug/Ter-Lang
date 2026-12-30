"use client";
import { useFavorites } from "./favorites";

import Image from "next/image";
import { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { LightboxPhoto } from "./PhotoLightbox";
import { captureLightboxReturn, type LightboxReturn } from "./lightboxReturn";
const PhotoLightbox = dynamic(() => import("./PhotoLightbox"));
import { useLanguage } from "./LanguageContext";
import GalleryRetryButton from "./GalleryRetryButton";
import type { usePublicMemoryPhotos } from "./usePublicMemoryPhotos";
import { matchesGalleryText, normalizeGalleryQuery } from "../../lib/gallerySearch";
import { formatMemoryCalendarDate, memoryCalendarDates, memoryMonthGrid, memoryWeekdays } from "../../lib/memoryCalendar";

export default function UploadedMemoryGallery({
  query,
  library,
  calendarEnabled,
}: {
  query: string;
  calendarEnabled: boolean;
  library: ReturnType<typeof usePublicMemoryPhotos>;
}) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const { photos, loading, error, retry } = library;
  const [recap, playYear] = useState(false);
  const [focusMonth, focus] = useState("");
  const calendar = useMemo(()=>memoryCalendarDates(photos.map(photo => photo.memoryDate)),[photos]);
  const { periods, counts: days } = calendar;
  const period = periods.includes(focusMonth) ? focusMonth : periods[0];
  const monthIndex = periods.indexOf(period);
  const monthGrid = period ? memoryMonthGrid(period) : null;
  const monthPhotoCount = calendar.months.get(period) ?? 0;
  const yearPhotoCount = period ? [...calendar.months.entries()].filter(([month])=>month.startsWith(period.slice(0,4))).reduce((sum,[,count])=>sum+count,0) : 0;
  const [snapshot, saveSnapshot] = useState<LightboxPhoto[]>([]);
  const [open, setOpen] = useState(false);
  const [opener,setOpener]=useState<LightboxReturn|null>(null);
  const close=useCallback(()=>setOpen(false),[]);
  const [index, setIndex] = useState(0);
  const normalizedQuery = normalizeGalleryQuery(query);
  const { saved, toggle } = useFavorites();
  const [favorites, setFavorites] = useState(false);
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [date, setDate] = useState("");
  const [limit, setLimit] = useState(12);
  const years = Array.from(
    new Set(photos.map((p) => p.memoryDate?.slice(0, 4)).filter(Boolean)),
  )
    .sort()
    .reverse();
  const visiblePhotos = photos.filter(
    (photo) =>
      (!favorites || saved.has(photo.src)) &&
      (!month || photo.memoryDate?.slice(5, 7) === month) &&
      (!year || photo.memoryDate?.startsWith(year)) &&
      (!date || photo.memoryDate === date) &&
      matchesGalleryText(normalizedQuery, photo.title, photo.description, photo.category, photo.memoryDate),
  );
  const lightboxPhotos: LightboxPhoto[] = visiblePhotos.map((photo) => ({
    src: photo.src,
    alt: photo.title,
    caption: photo.description || photo.title,
    unoptimized: true,
  }));

  return (
    <section
      className="mt-16 border-t border-white/10 pt-12"
      aria-labelledby="uploaded-memories"
    >
      <header className="mb-7">
        <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-[#d8b576]">
          {isEnglish ? "Newly shared" : "អនុស្សាវរីយ៍ដែលបានចែករំលែក"}
        </p>
        <h2 id="uploaded-memories" className="font-serif text-3xl sm:text-4xl">
          {isEnglish ? "More memories" : "អនុស្សាវរីយ៍បន្ថែម"}
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          {isEnglish
            ? "Individual photos, separate from albums. Filter by date or favorites." : "រូបថតដាច់ដោយឡែកពីអាល់ប៊ុម។ ចម្រាញ់តាមកាលបរិច្ឆេទ ឬរូបដែលចូលចិត្ត។"}
        </p>
      </header>
      {calendarEnabled && period && monthGrid && !normalizedQuery && (
        <details data-memory-calendar className="mb-6 overflow-hidden rounded-3xl border border-[#d8b576]/20 bg-gradient-to-br from-[#211820] to-[#100d12] p-4 sm:p-6">
          <summary className="cursor-pointer font-serif text-xl sm:text-2xl">
✦{" "}
            {isEnglish
              ? "Memory calendar & year in review"
              : "ប្រតិទិនអនុស្សាវរីយ៍ និងការរំលឹកប្រចាំឆ្នាំ"}
          </summary>
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,0.7fr)]">
            <div className="min-w-0 rounded-2xl border border-white/10 bg-black/15 p-3 sm:p-4">
              <div className="mb-4 flex items-center gap-2">
                <button data-calendar-older type="button" aria-label={isEnglish ? "Previous memory month" : "ខែមុន"} disabled={monthIndex >= periods.length-1} onClick={()=>focus(periods[monthIndex+1])} className="account-pill size-11 shrink-0 disabled:opacity-30" >←</button>
                <select data-calendar-month aria-label={isEnglish ? "Memory month" : "ខែអនុស្សាវរីយ៍"} value={period} onChange={e=>focus(e.target.value)} className="min-h-11 min-w-0 flex-1 rounded-xl border border-white/15 bg-[#151218] px-2 text-center text-sm text-[#f8f5f0]">
                  {periods.map(p=><option key={p} value={p}>{formatMemoryCalendarDate(p,isEnglish,true)}</option>)}
                </select>
                <button data-calendar-newer type="button" aria-label={isEnglish ? "Next memory month" : "ខែបន្ទាប់"} disabled={monthIndex <= 0} onClick={()=>focus(periods[monthIndex-1])} className="account-pill size-11 shrink-0 disabled:opacity-30">→</button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs" role="group" aria-label={formatMemoryCalendarDate(period,isEnglish,true)}>
                {memoryWeekdays[isEnglish?"en":"km"].map((label,i)=><span key={i} className="py-2 text-slate-400">{label}</span>)}
                {monthGrid.dates.map((key,i)=>{const count=days.get(key);return <button key={key} data-calendar-day={key} type="button" disabled={!count} aria-label={formatMemoryCalendarDate(key,isEnglish)+(count ? (isEnglish ? ", photos: " : ", រូបថត៖ ")+count : "")} aria-pressed={date===key} style={i===0?{gridColumnStart:monthGrid.firstWeekday+1}:undefined} className="relative min-h-12 rounded-lg border border-transparent bg-[#d8b576]/10 py-1 text-[#e9d6b1] transition-colors hover:border-[#d8b576]/60 disabled:bg-transparent disabled:text-slate-400 disabled:opacity-70 aria-pressed:border-[#d8b576] aria-pressed:bg-[#d8b576]/25 aria-pressed:text-white" onClick={()=>{setYear("");setMonth("");setFavorites(false);setDate(date===key?"":key);setLimit(12);}}><span className="block">{i+1}</span>{count&&<small className="block text-[10px] font-medium text-[#d8b576]">● {count}</small>}</button>})}
              </div>
            </div>
            <div className="flex min-w-0 flex-col justify-center gap-3 rounded-2xl border border-white/10 bg-black/10 p-4 sm:p-5">
              <p className="text-xs uppercase tracking-[0.15em] text-[#d8b576]">{formatMemoryCalendarDate(period,isEnglish,true)}</p>
              <p data-calendar-month-count className="font-serif text-2xl text-[#f8f5f0]">{monthPhotoCount} {isEnglish ? (monthPhotoCount===1?"memory":"memories") : "អនុស្សាវរីយ៍"}</p>
              <p className="text-sm leading-6 text-slate-300">{isEnglish ? "Choose a highlighted day to see the photos from that date." : "ជ្រើសរើសថ្ងៃដែលបានបន្លិច ដើម្បីមើលរូបថតនៅថ្ងៃនោះ។"}</p>
              {date && <div className="flex flex-wrap items-center gap-2 text-sm" data-calendar-selected><span>{formatMemoryCalendarDate(date,isEnglish)}</span><button type="button" className="account-pill px-3" onClick={()=>{setDate("");setLimit(12);}}>{isEnglish?"Clear date":"សម្អាតកាលបរិច្ឆេទ"}</button></div>}
              <button type="button" data-calendar-recap className="account-pill mt-2 px-4"
              onClick={event => {
                setOpener(captureLightboxReturn(event.currentTarget));
                const slides = photos
                  .filter((p) => p.memoryDate && days.has(p.memoryDate) && p.memoryDate.startsWith(period.slice(0, 4)))
                  .sort((a, b) => a.memoryDate!.localeCompare(b.memoryDate!))
                  .map((p) => ({
                    src: p.src,
                    alt: p.title,
                    caption: p.memoryDate + " · " + p.title,
                    unoptimized: true,
                  }));
                saveSnapshot(slides);
                setIndex(0);
                playYear(true);
                setOpen(true);
              }}
            >
              ▶ {period.slice(0, 4)} ·{" "}
              {isEnglish ? "Year in review" : "រំលឹកប្រចាំឆ្នាំ"}

              </button>
              <p className="text-xs text-slate-400">{yearPhotoCount} {isEnglish?"dated photos in this year":"រូបថតមានកាលបរិច្ឆេទក្នុងឆ្នាំនេះ"}</p>
            </div>
          </div>
        </details>
      )}
      {photos.length > 0 && (
        <div className="memory-filters mb-6 flex flex-wrap gap-3">
          <select
            aria-label={isEnglish ? "Year" : "ឆ្នាំ"}
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setDate("");
              setLimit(12);
            }}
          >
            <option value="">{isEnglish ? "All years" : "គ្រប់ឆ្នាំ"}</option>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
          <select
            aria-label={isEnglish ? "Month" : "ខែ"}
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              setDate("");
              setLimit(12);
            }}
          >
            <option value="">{isEnglish ? "All months" : "គ្រប់ខែ"}</option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={String(i + 1).padStart(2, "0")}>
                {new Date(2024, i, 1).toLocaleString(isEnglish ? "en" : "km", {
                  month: "long",
                })}
              </option>
            ))}
          </select>
          <button
            aria-pressed={favorites}
            onClick={() => {setFavorites(!favorites);setLimit(12);}}
          >
            {favorites ? "♥" : "♡"} {isEnglish ? "Favorites" : "ចំណូលចិត្ត"}
          </button>
          <input
            aria-label={isEnglish ? "Date" : "កាលបរិច្ឆេទ"}
            type="date"
            value={date}
            onChange={(e) => {
              setMonth("");
              setDate(e.target.value);
              if (periods.includes(e.target.value.slice(0,7))) focus(e.target.value.slice(0,7));
              setYear("");
              setLimit(12);
            }}
          />
          {(date || year || favorites || month) && (
            <button
              onClick={() => {
                setDate("");
                setYear("");
                setFavorites(false);
                setMonth("");
                setLimit(12);
              }}
            >
              {isEnglish ? "Clear filters" : "សម្អាត"}
            </button>
          )}
        </div>
      )}
      {loading && (
        <p
          data-skeleton=""
          role="status"
          className="rounded-2xl border border-white/10 bg-white/[0.035] p-6 text-sm text-slate-300"
        >
          {isEnglish ? "Loading shared photos…" : "កំពុងផ្ទុករូបថត..."}
        </p>
      )}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200/20 bg-rose-200/[0.05] p-6 text-sm text-rose-100/80">
          <p role="status">{isEnglish
            ? "Uploaded photos are temporarily unavailable."
            : "រូបថតដែលបានបង្ហោះមិនអាចបង្ហាញបានបណ្ដោះអាសន្នទេ។"}</p>
          <GalleryRetryButton kind="photos" onRetry={retry} en={isEnglish}/>
        </div>
      )}
      {!loading && !error && visiblePhotos.length === 0 && (
        <p className="rounded-2xl border border-white/10 bg-white/[0.035] p-8 text-center text-sm text-slate-300">
          {photos.length === 0
            ? isEnglish
              ? "No standalone memories yet. New photos shared here will appear in this section."
              : "មិនទាន់មានអនុស្សាវរីយ៍ថ្មីដោយឡែកនៅឡើយទេ។ រូបថតថ្មីនឹងបង្ហាញនៅទីនេះ។"
            : isEnglish
              ? "No uploaded memories match your search."
              : "រកមិនឃើញអនុស្សាវរីយ៍ដែលបានបង្ហោះតាមពាក្យស្វែងរកទេ។"}
        </p>
      )}

      {(normalizedQuery || date || year || month || favorites) && !loading && !error && <p data-gallery-photo-results role="status" className="mb-5 text-sm text-[#d8b576]">{isEnglish ? visiblePhotos.length + (visiblePhotos.length === 1 ? " matching standalone photo" : " matching standalone photos") : "រូបថតដាច់ដោយឡែកដែលត្រូវគ្នា៖ " + visiblePhotos.length}</p>}
      {visiblePhotos.length > 0 && (
        <div data-gallery-grid="photos" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePhotos.slice(0, limit).map((photo, photoIndex) => (
            <article
              key={photo.id}
              data-gallery-card="photo"
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#151218]"
            >
              <button
                type="button"
                onClick={event => {
                  setOpener(captureLightboxReturn(event.currentTarget));
                  saveSnapshot(lightboxPhotos);
                  playYear(false);
                  setIndex(photoIndex);
                  setOpen(true);
                }}
                aria-label={`${isEnglish ? "Open photo" : "បើករូបថត"}: ${photo.title}`}
                className="block w-full text-left"
              >
                <div className="festival-photo relative aspect-[4/3] overflow-hidden bg-[#171319]">
                  <Image
                    style={{
                      objectPosition:
                        photo.focus?.join("% ") && photo.focus.join("% ") + "%",
                    }}
                    src={photo.src + "?thumb=1"}
                    alt={photo.title}
                    fill
                    unoptimized
                    loading={photoIndex === 0 ? "eager" : "lazy"}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                </div>
              </button>
              <div data-gallery-card-content className="p-5">
                <button
                  className="float-right size-11 text-2xl"
                  aria-label={isEnglish ? "Favorite" : "ចំណូលចិត្ត"}
                  aria-pressed={saved.has(photo.src)}
                  onClick={() => toggle(photo.src)}
                >
                  {saved.has(photo.src) ? "♥" : "♡"}
                </button>
                <h3 className="font-serif text-xl text-[#f8f5f0]">
                  {photo.title}
                </h3>
                {photo.description && (
                  <p data-gallery-card-description className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">
                    {photo.description}
                  </p>
                )}
                {photo.memoryDate && (
                  <p className="mt-3 text-xs tracking-wide text-[#d8b576]">
                    {photo.memoryDate}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {visiblePhotos.length > limit && (
        <button
          className="account-pill mx-auto mt-6"
          onClick={() => setLimit(limit + 12)}
        >
          {isEnglish ? "Load more" : "មើលបន្ថែម"}
        </button>
      )}
      {open && (!recap || calendarEnabled) && (
        <PhotoLightbox
          key={`${open}-${index}-${lightboxPhotos.length}`}
          autoStart={recap}
          photos={snapshot}
          initialIndex={index}
          open={open}
          onClose={close}
          returnOrigin={opener}
        />
      )}
    </section>
  );
}
