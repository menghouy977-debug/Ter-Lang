"use client";

import Link from "next/link";
import type {
  AdminAlbumPhoto,
  AdminAlbumView,
} from "../../../../lib/albums/admin";
import type { FestivalCalendarEvent } from "../../../../lib/supabase/database.types";
import Monitor from "./Monitor";
import JourneyEditor from "./JourneyEditor";
import LibraryTools from "./LibraryTools";
import History from "./History";
import AlbumManagement from "./AlbumManagement";
import FestivalCalendarManagement from "./FestivalCalendarManagement";
import { useLanguage } from "../../../components/LanguageContext";

export default function AdminDashboardContent({
  counts,
  albums,
  photos,
  calendarYear,
  festivalSchedules,
  festivalCalendarError,
}: {
  counts: { total: number; public: number; private: number };
  albums: AdminAlbumView[];
  photos: AdminAlbumPhoto[];
  calendarYear: number;
  festivalSchedules: FestivalCalendarEvent[];
  festivalCalendarError: string | null;
}) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const missing = photos.filter(
    (p) => p.status === "ready" && !p.memory_date,
  ).length;
  const empty = albums.filter(
    (a) =>
      a.visibility === "public" &&
      !photos.some(
        (p) =>
          p.album_id === a.id &&
          p.status === "ready" &&
          p.visibility === "public",
      ),
  );
  const stats = [
    [isEnglish ? "Ready photos" : "រូបថតរួចរាល់", counts.total],
    [isEnglish ? "Marked public" : "សម្គាល់ជាសាធារណៈ", counts.public],
    [isEnglish ? "Private" : "ឯកជន", counts.private],
  ];

  return (
    <main className="px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-[10px] uppercase tracking-[0.32em] text-[#d8b576]">
          {isEnglish ? "Private collection" : "បណ្ដុំឯកជន"}
        </p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
          {isEnglish ? "Photo dashboard" : "ផ្ទាំងគ្រប់គ្រងរូបថត"}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
          {isEnglish
            ? "Upload and organize photos that will remain in your private Supabase storage. Only published, verified photos are shown in the public gallery."
            : "បង្ហោះ និងរៀបចំរូបថតដែលរក្សាទុកក្នុង Supabase ឯកជន។ មានតែរូបថតដែលបានផ្ទៀងផ្ទាត់ និងដាក់ជាសាធារណៈប៉ុណ្ណោះដែលបង្ហាញក្នុងវិចិត្រសាល។"}
        </p>

        <Monitor en={isEnglish}/>
        <div className="mt-9 grid gap-4 sm:grid-cols-3">
          {stats.map(([label, count]) => (
            <article
              key={label}
              className="rounded-2xl border border-white/10 bg-white/[0.035] p-6"
            >
              <p className="text-sm text-slate-400">{label}</p>
              <p className="mt-3 font-serif text-4xl text-[#edc5cb]">{count}</p>
            </article>
          ))}
        </div>

        <section className="mt-8 rounded-3xl border border-amber-100/20 bg-amber-100/5 p-6">
          <h2 className="mb-4 font-serif text-3xl">
            {isEnglish ? "Collection checklist" : "បញ្ជីពិនិត្យ"}
          </h2>
          <div className="grid gap-4 text-sm sm:grid-cols-3">
            <Link href="/admin/photos#dates">
              {isEnglish ? "Missing memory dates" : "រូបថតគ្មានថ្ងៃ"} ·{" "}
              {missing} →
            </Link>
            <Link href="/admin/photos#upload">
              {isEnglish
                ? "Albums without public photos"
                : "អាល់ប៊ុមគ្មានរូបសាធារណៈ"}{" "}
              · {empty.length} →
              <span className="mt-2 block text-slate-400">
                {empty.map((a) => a.name).join(" · ")}
              </span>
            </Link>
            <Link href="/admin/editor">
              {calendarYear} ·{" "}
              {festivalCalendarError
                ? isEnglish
                  ? "Calendar unavailable"
                  : "ប្រតិទិនមិនដំណើរការ"
                : (isEnglish
                    ? "Enabled festival schedules"
                    : "កាលវិភាគបានបើក") +
                  " · " +
                  festivalSchedules.filter((f) => f.enabled).length}{" "}
              →
            </Link>
          </div>
        </section>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            href="/admin/photos#upload"
            className="group rounded-2xl border border-[#d8a7b1]/25 bg-gradient-to-br from-[#d8a7b1]/[0.11] to-[#d8b576]/[0.06] p-7 transition hover:border-[#d8a7b1]/50"
          >
            <span className="text-2xl text-[#edc5cb]" aria-hidden="true">
              ＋
            </span>
            <h2 className="mt-4 font-serif text-2xl">
              {isEnglish ? "Upload photos" : "បង្ហោះរូបថត"}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {isEnglish
                ? "Add one or several images with memory details."
                : "បន្ថែមរូបភាពមួយ ឬច្រើនជាមួយព័ត៌មានអនុស្សាវរីយ៍។"}
            </p>
          </Link>
          <Link
            href="/admin/photos#manage"
            className="rounded-2xl border border-white/10 bg-white/[0.035] p-7 transition hover:border-white/25"
          >
            <span className="text-2xl text-[#d8b576]" aria-hidden="true">
              ↗
            </span>
            <h2 className="mt-4 font-serif text-2xl">
              {isEnglish ? "Manage photos" : "គ្រប់គ្រងរូបថត"}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {isEnglish
                ? "Edit details, change visibility, or remove an image."
                : "កែព័ត៌មាន ប្ដូរភាពមើលឃើញ ឬលុបរូបភាព។"}
            </p>
          </Link>
        </div>
        <Link
          href="/admin/events"
          className="mt-8 flex flex-wrap justify-between gap-3 rounded-2xl border border-rose-200/30 bg-rose-200/5 p-6 text-rose-100"
        >
          <span>
            🎉{" "}
            {isEnglish
              ? "Organize gallery events"
              : "រៀបចំព្រឹត្តិការណ៍វិចិត្រសាល"}
          </span>
          <span>
            {isEnglish
              ? "Assign albums & change order"
              : "ជ្រើសអាល់ប៊ុម និងប្ដូរលំដាប់"}{" "}
            →
          </span>
        </Link>
        <JourneyEditor en={isEnglish} photos={photos.filter(p=>p.status==="ready"&&p.visibility==="public"&&albums.some(a=>a.id===p.album_id&&a.visibility==="public"))}/>
        <LibraryTools albums={albums} en={isEnglish}/>
        <History en={isEnglish} />
        <AlbumManagement albums={albums} photos={photos} />
        <FestivalCalendarManagement
          initialYear={calendarYear}
          initialSchedules={festivalSchedules}
          loadError={festivalCalendarError}
        />
      </div>
    </main>
  );
}
