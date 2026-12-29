export const gallerySections = [
  { id: "gallery-photobook", icon: "book", en: "Photobook", km: "សៀវភៅរូបថត", hintEn: "Turn the pages of our story", hintKm: "បើកទំព័ររឿងរ៉ាវរបស់យើង" },
  { id: "gallery-albums", icon: "albums", en: "Photo albums", km: "អាល់ប៊ុមរូបថត", hintEn: "Explore our favorite chapters", hintKm: "ស្វែងរករឿងរ៉ាវដែលយើងស្រឡាញ់" },
  { id: "gallery-memories", icon: "memories", en: "More memories", km: "អនុស្សាវរីយ៍បន្ថែម", hintEn: "Discover newly shared moments", hintKm: "មើលពេលវេលាដែលបានចែករំលែកថ្មីៗ" },
] as const;

export type GallerySectionId = typeof gallerySections[number]["id"];

export function visibleGallerySections(searching: boolean) {
  return searching ? gallerySections.filter(section => section.id !== "gallery-photobook") : gallerySections;
}

export function jumpToGallerySection(id: GallerySectionId | "gallery-menu") {
  const target = document.getElementById(id);
  if (!target) return;
  if (id === "gallery-photobook") {
    const book = target.querySelector("details");
    if (book) book.open = true;
  }
  // If the album map appears before the heading, jump straight to the albums.
  const destination = id === "gallery-albums" ? target.querySelector<HTMLElement>("h2#public-albums-heading") ?? target : target;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.focus({ preventScroll: true });
  destination.scrollIntoView({ block: "start", behavior: reduced ? "instant" : "smooth" });
}