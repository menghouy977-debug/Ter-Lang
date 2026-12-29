"use client";

import { useLanguage } from "./LanguageContext";
import { jumpToGallerySection, visibleGallerySections } from "./galleryNavigation";

function ChapterIcon({ name }: { name: "book" | "albums" | "memories" }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === "book" ? <>
        <path d="M14 6.5C10.5 4 6.8 4.1 3.5 5.3v16c3.4-1.2 7.1-1.3 10.5 1.2 3.4-2.5 7.1-2.4 10.5-1.2v-16C21.2 4.1 17.5 4 14 6.5zM14 6.5v16"/>
        <path d="M6.5 9.5c1.4-.4 2.9-.4 4.4.1m-4.4 4c1.4-.4 2.9-.4 4.4.1m6.2-4.1c1.5-.5 3-.5 4.4-.1m-4.4 4.1c1.5-.5 3-.5 4.4-.1"/>
      </> : name === "albums" ? <>
        <rect x="4" y="8" width="20" height="15" rx="2.5"/>
        <path d="M7 5.5h14M8.5 19l4.5-4.5 3 3 3.5-4 3.5 4"/>
        <circle cx="17" cy="12" r="1.5"/>
      </> : <>
        <path d="M14 24S3.5 17.6 3.5 10.6a5.7 5.7 0 0 1 10.5-3 5.7 5.7 0 0 1 10.5 3C24.5 17.6 14 24 14 24Z"/>
        <path d="M22.5 2v5m-2.5-2.5h5"/>
      </>}
    </svg>
  );
}

export default function GalleryQuickNav({ searching }: { searching: boolean }) {
  const { language } = useLanguage();
  const en = language === "en";
  const sections = visibleGallerySections(searching);
  return (
    <nav id="gallery-menu" tabIndex={-1} className="gallery-quick-nav" aria-label={en ? "Explore the gallery" : "ស្វែងរកក្នុងសាលរូបថត"}>
      <div className="gallery-quick-grid" data-searching={searching}>
        {sections.map(section => (
          <button key={section.id} type="button" data-gallery-jump={section.id} aria-controls={section.id} onClick={() => jumpToGallerySection(section.id)} className="gallery-quick-card">
            <span className="gallery-quick-icon"><ChapterIcon name={section.icon}/></span>
            <span className="gallery-quick-copy">
              <strong>{en ? section.en : section.km}</strong>
              <small>{en ? section.hintEn : section.hintKm}</small>
            </span>
            <span className="gallery-quick-arrow" aria-hidden="true">↓</span>
          </button>
        ))}
      </div>
    </nav>
  );
}