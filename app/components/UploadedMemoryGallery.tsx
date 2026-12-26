"use client";
import { useFavorites } from "./favorites";

import Image from "next/image";
import { useState } from "react";
import dynamic from "next/dynamic";
import type { LightboxPhoto } from "./PhotoLightbox";
const PhotoLightbox = dynamic(() => import("./PhotoLightbox"));
import { useLanguage } from "./LanguageContext";
import type { usePublicMemoryPhotos } from "./usePublicMemoryPhotos";

export default function UploadedMemoryGallery({
  query,
  library,
}: {
  query: string;
  library: ReturnType<typeof usePublicMemoryPhotos>;
}) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const { photos, loading, error } = library;
  const [recap, playYear] = useState(false);
  const [focusMonth, focus] = useState("");
  const periods = Array.from(
    new Set(
      photos.flatMap((p) => (p.memoryDate ? [p.memoryDate.slice(0, 7)] : [])),
    ),
  )
    .sort()
    .reverse();
  const period = focusMonth || periods[0];
  const days = new Map<string, number>();
  for (const p of photos)
    if (p.memoryDate?.startsWith(period))
      days.set(p.memoryDate, 1 + (days.get(p.memoryDate) || 0));
  const [snapshot, saveSnapshot] = useState<LightboxPhoto[]>([]);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const { saved, toggle } = useFavorites();
  const [favorites, setFavorites] = useState(false);
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [album, setAlbum] = useState("");
  const [date, setDate] = useState("");
  const [limit, setLimit] = useState(12);
  const years = Array.from(
    new Set(photos.map((p) => p.memoryDate?.slice(0, 4)).filter(Boolean)),
  )
    .sort()
    .reverse();
  const albums = new Map(photos.map((p) => [p.albumSlug, p.albumName]));
  const visiblePhotos = photos.filter(
    (photo) =>
      (!favorites || saved.has(photo.src)) &&
      (!month || photo.memoryDate?.slice(5, 7) === month) &&
      (!year || photo.memoryDate?.startsWith(year)) &&
      (!date || photo.memoryDate === date) &&
      (!album || album === photo.albumSlug) &&
      `${photo.title} ${photo.description} ${photo.category} ${photo.albumName} ${photo.memoryDate ?? ""}`
        .toLocaleLowerCase()
        .includes(normalizedQuery),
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
            ? "Photos shared from our private memory collection."
            : "រូបថតដែលបានចែករំលែកពីបណ្ដុំអនុស្សាវរីយ៍ឯកជនរបស់យើង។"}
        </p>
      </header>
      {period && !normalizedQuery && (
        <details className="mb-6 rounded-2xl border border-current/15 p-5">
          <summary className="cursor-pointer font-serif text-xl">
            ✦{" "}
            {isEnglish
              ? "Memory calendar & year in review"
              : "ប្រតិទិនអនុស្សាវរីយ៍ និងការរំលឹកប្រចាំឆ្នាំ"}
          </summary>
          <div className="memory-filters my-4 flex flex-wrap gap-3">
            <select
              aria-label={isEnglish ? "Month" : "ខែ"}
              value={period}
              onChange={(e) => focus(e.target.value)}
            >
              {periods.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            <button
              className="account-pill"
              onClick={() => {
                const slides = photos
                  .filter((p) => p.memoryDate?.startsWith(period.slice(0, 4)))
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
          </div>
          <div className="grid max-w-xl grid-cols-7 gap-1 text-center text-xs">
            {(isEnglish ? "Sun Mon Tue Wed Thu Fri Sat" : "អា ច អ ព ព្រ សុ ស")
              .split(" ")
              .map((d) => (
                <span key={d}>{d}</span>
              ))}
            {Array.from(
              {
                length: new Date(
                  Date.UTC(
                    Number(period.slice(0, 4)),
                    Number(period.slice(5)),
                    0,
                  ),
                ).getUTCDate(),
              },
              (_, i) => {
                const key = period + "-" + String(i + 1).padStart(2, "0"),
                  count = days.get(key);
                return (
                  <button
                    key={key}
                    disabled={!count}
                    aria-pressed={date === key}
                    style={
                      i === 0
                        ? { gridColumnStart: new Date(key).getUTCDay() + 1 }
                        : undefined
                    }
                    className="rounded-lg bg-rose-300/20 py-2 disabled:bg-transparent disabled:opacity-40 aria-pressed:ring-1"
                    onClick={() => {
                      setYear("");
                      setMonth("");
                      setFavorites(false);
                      setAlbum("");
                      setDate(date === key ? "" : key);
                      setLimit(12);
                    }}
                  >
                    {i + 1}
                    {count && <small className="block">♡ {count}</small>}
                  </button>
                );
              },
            )}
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
            onClick={() => setFavorites(!favorites)}
          >
            {favorites ? "♥" : "♡"} {isEnglish ? "Favorites" : "ចំណូលចិត្ត"}
          </button>
          <select
            aria-label={isEnglish ? "Album" : "អាល់ប៊ុម"}
            value={album}
            onChange={(e) => {
              setAlbum(e.target.value);
              setLimit(12);
            }}
          >
            <option value="">
              {isEnglish ? "All albums" : "គ្រប់អាល់ប៊ុម"}
            </option>
            {Array.from(albums).map(([slug, name]) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>
          <input
            aria-label={isEnglish ? "Date" : "កាលបរិច្ឆេទ"}
            type="date"
            value={date}
            onChange={(e) => {
              setMonth("");
              setDate(e.target.value);
              setYear("");
              setLimit(12);
            }}
          />
          {(date || year || album || favorites || month) && (
            <button
              onClick={() => {
                setDate("");
                setYear("");
                setFavorites(false);
                setMonth("");
                setAlbum("");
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
        <p
          role="status"
          className="rounded-2xl border border-rose-200/20 bg-rose-200/[0.05] p-6 text-sm text-rose-100/80"
        >
          {isEnglish
            ? "Uploaded photos are temporarily unavailable."
            : "រូបថតដែលបានបង្ហោះមិនអាចបង្ហាញបានបណ្ដោះអាសន្នទេ។"}
        </p>
      )}
      {!loading && !error && visiblePhotos.length === 0 && (
        <p className="rounded-2xl border border-white/10 bg-white/[0.035] p-8 text-center text-sm text-slate-300">
          {photos.length === 0
            ? isEnglish
              ? "No additional photos have been shared yet."
              : "មិនទាន់មានរូបថតបន្ថែមដែលបានចែករំលែកទេ។"
            : isEnglish
              ? "No uploaded memories match your search."
              : "រកមិនឃើញអនុស្សាវរីយ៍ដែលបានបង្ហោះតាមពាក្យស្វែងរកទេ។"}
        </p>
      )}

      {visiblePhotos.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePhotos.slice(0, limit).map((photo, photoIndex) => (
            <article
              key={photo.id}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#151218]"
            >
              <button
                type="button"
                onClick={() => {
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
              <div className="p-5">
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
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">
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
      {open && (
        <PhotoLightbox
          key={`${open}-${index}-${lightboxPhotos.length}`}
          autoStart={recap}
          photos={snapshot}
          initialIndex={index}
          open={open}
          onClose={() => setOpen(false)}
        />
      )}
    </section>
  );
}
