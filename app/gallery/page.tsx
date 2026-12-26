"use client";

import { useState } from "react";
import { useLanguage } from "../components/LanguageContext";
import {usePublicMemoryPhotos} from "../components/usePublicMemoryPhotos";
import MemoryBook from "../components/MemoryBook";
import UploadedMemoryGallery from "../components/UploadedMemoryGallery";
import DynamicAlbumsGallery from "../components/DynamicAlbumsGallery";

export default function GalleryPage() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const library=usePublicMemoryPhotos();
 const [query, setQuery] = useState("");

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
            placeholder={isEnglish ? "Find an event, album or photo…" : "ស្វែងរកព្រឹត្តិការណ៍ អាល់ប៊ុម ឬរូបថត..."}
            className="collection-search w-full rounded-full border border-white/15 bg-[#151218]/80 py-3.5 pl-12 pr-5 text-sm text-[#f8f5f0] outline-none transition placeholder:text-slate-500 focus:border-[#d8b576]/70 focus:ring-2 focus:ring-[#d8b576]/15"
          />
        </div>

        {!query.trim() && <MemoryBook photos={library.photos}/>}
        <DynamicAlbumsGallery query={query} />
        <UploadedMemoryGallery library={library} query={query} />
      </div>
    </main>
  );
}
