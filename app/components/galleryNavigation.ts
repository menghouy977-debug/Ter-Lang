export const gallerySections = [
  { id: "gallery-photobook", icon: "book", en: "Photobook", km: "សៀវភៅរូបថត", hintEn: "Flip through photos one at a time", hintKm: "បើកមើលរូបថតម្តងមួយសន្លឹក" },
  { id: "gallery-albums", icon: "albums", en: "Photo albums", km: "អាល់ប៊ុមរូបថត", hintEn: "Browse by occasion", hintKm: "រកមើលតាមឱកាស" },
  { id: "gallery-memories", icon: "memories", en: "More memories", km: "អនុស្សាវរីយ៍បន្ថែម", hintEn: "Find individual photos", hintKm: "មើលរូបថតដាច់ដោយឡែក" },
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