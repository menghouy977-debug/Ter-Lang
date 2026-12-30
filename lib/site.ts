import { aboutUsConfig } from "../config/aboutUs";
import { tracks } from "../app/data/tracks";
import { loveLetter } from "../app/data/story";

export const portraits = [
  "/hero/hero.jpg",
  "/images/trip.jpg",
  "/images1/graduation.jpg",
  "/images2/future.jpg",
  ...[1, 2, 3, 4].map((n) => "/future/future" + n + ".jpg"),
];
export function defaults(lang: "en" | "km") {
  return {
    ...aboutUsConfig.displayNames[lang],
    description: aboutUsConfig.websiteDescription[lang],
    story: aboutUsConfig.relationshipStory.map((p) => p[lang]).join("\n\n"),
    letter: loveLetter.body[lang],
  };
}
export type Upload = { id: string; title: string; artist: string };
export function catalog(uploads: Upload[]) {
  return [
    ...tracks,
    ...uploads.map(({ title, artist, id }) => ({
      title,
      artist,
      src: "/api/music/" + id,
    })),
  ];
}
export type GalleryLayout = "choice" | "choiceCompact" | "spacious" | "compact";
export const defaultWebsiteFeatures = {
  galleryLayout: "choice" as GalleryLayout,
  dailyMemory: true,
  newYearCountdown: true,
  newYearGreetingEn: "",
  newYearGreetingKm: "",
  galleryShortcuts: true,
  photoFilmstrip: true,
  favoritesShelf: true,
  memoryCalendar: true,
  dailyMemoryPhotoId: "",
};
export type WebsiteFeatures = typeof defaultWebsiteFeatures;

export function parseWebsiteFeatures(input: unknown): WebsiteFeatures {
  const result = { ...defaultWebsiteFeatures };
  if (input === undefined) return result;
  if (!input || typeof input !== "object" || Array.isArray(input)) throw Error("Invalid website features");
  const data = input as Partial<WebsiteFeatures>;
  for (const key of ["dailyMemory", "galleryShortcuts", "photoFilmstrip", "favoritesShelf", "memoryCalendar", "newYearCountdown"] as const) {
    if (data[key] === undefined) continue;
    if (typeof data[key] !== "boolean") throw Error("Invalid feature switch");
    result[key] = data[key];
  }
  for (const key of ["newYearGreetingEn", "newYearGreetingKm"] as const) {
    if (data[key] === undefined) continue;
    if (typeof data[key] !== "string" || data[key].length > 240) throw Error("Invalid New Year greeting");
    result[key] = data[key].trim();
  }
  if (data.galleryLayout !== undefined) {
    if (!["choice", "choiceCompact", "spacious", "compact"].includes(data.galleryLayout)) throw Error("Invalid gallery layout");
    result.galleryLayout = data.galleryLayout;
  }
  if (data.dailyMemoryPhotoId !== undefined) {
    if (typeof data.dailyMemoryPhotoId !== "string" || (data.dailyMemoryPhotoId !== "" &&
      !/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(data.dailyMemoryPhotoId))) throw Error("Invalid daily memory photo");
    result.dailyMemoryPhotoId = data.dailyMemoryPhotoId;
  }
  return result;
}
export const defaultVisitorCopy = {
  en: {
    ownerCredit: "Owned by Ty Ratter",
    welcome: "Step inside to see the photographs and dates that tell our story.",
    homeClosing: "A photograph can bring an entire day back.",
    gallery: "Browse by occasion, turn the photobook pages, or search for a particular photo.",
    timeline: "Follow the important dates in the order they happened.",
    journey: "Explore the chapters in pictures, then compare two photographs side by side.",
    story: "The words behind the photographs.",
    aboutUs: "Meet the two people behind this website and find ways to get in touch.",
    photobook: "Turn each page to see a photograph and the details we saved with it.",
    dailyEmpty: "Today's photo will appear here when available. Until then, explore the albums.",
  },
  km: {
    ownerCredit: "រក្សាសិទ្ធដោយ ទី រ៉ាត់ទ័រ",
    welcome: "សូមចូលមកមើលរូបថត និងកាលបរិច្ឆេទដែលប្រាប់ពីរឿងរ៉ាវរបស់យើង។",
    homeClosing: "រូបថតមួយសន្លឹកអាចនាំឱ្យយើងនឹកឃើញថ្ងៃនោះទាំងមូល។",
    gallery: "រកមើលតាមឱកាស បើកសៀវភៅរូបថត ឬស្វែងរករូបថតជាក់លាក់។",
    timeline: "តាមដានកាលបរិច្ឆេទសំខាន់ៗតាមលំដាប់ពេលវេលា។",
    journey: "មើលដំណាក់កាលនីមួយៗតាមរូបថត រួចប្រៀបធៀបរូបថតពីរសន្លឹក។",
    story: "ពាក្យពេចន៍នៅពីក្រោយរូបថតទាំងនេះ។",
    aboutUs: "ស្គាល់មនុស្សពីរនាក់ដែលនៅពីក្រោយគេហទំព័រនេះ និងវិធីទាក់ទងមកយើង។",
    photobook: "បើកទំព័រនីមួយៗដើម្បីមើលរូបថត និងព័ត៌មានដែលយើងបានរក្សាទុក។",
    dailyEmpty: "រូបថតប្រចាំថ្ងៃនឹងបង្ហាញនៅទីនេះពេលមាន។ ក្នុងពេលនេះ សូមមើលអាល់ប៊ុមរូបថត។",
  },
};
export type VisitorCopy = typeof defaultVisitorCopy;
export function parseVisitorCopy(input: unknown): VisitorCopy {
  const result = structuredClone(defaultVisitorCopy);
  if (input === undefined) return result;
  if (!input || typeof input !== "object" || Array.isArray(input)) throw Error("Invalid visitor wording");
  const data = input as Partial<VisitorCopy>;
  for (const lang of ["en", "km"] as const) {
    if (data[lang] === undefined) continue;
    if (!data[lang] || typeof data[lang] !== "object" || Array.isArray(data[lang])) throw Error("Invalid visitor language");
    for (const key of Object.keys(result[lang]) as (keyof VisitorCopy["en"])[]) {
      const text = data[lang]?.[key];
      if (text === undefined) continue;
      if (typeof text !== "string" || text.trim().length === 0 || text.length > 240) throw Error("Invalid visitor wording");
      result[lang][key] = text.trim();
    }
  }
  return result;
}
export const original = {
  visitorCopy: structuredClone(defaultVisitorCopy),
  features: { ...defaultWebsiteFeatures },
  sections: ["dates", "counter", "letter"],
  uploads: [] as Upload[],
  en: defaults("en"),
  km: defaults("km"),
  portrait: aboutUsConfig.featuredPhoto,
  music: tracks.map((_, index) => index),
  musicCatalogSize: tracks.length,
  decor: { effect:"theme",color: "", level: "normal", before: 0, after: 0, weekly: true },
  engagement: "",
  wedding: "",
  birthdays: ["", ""],
};
export type Content = typeof original;
export function parseContent(input: unknown): Content {
  if (!input || typeof input !== "object") throw Error();
  const data = input as Content;
  // Only the first five indices were shared with the retired 20-track catalog.
  let music = data.music;
  if (Array.isArray(music) && [5, 20].includes(data.musicCatalogSize ?? 5)) {
    const kept = music.filter((i) => i < 5);
    music = kept.length
      ? [...kept, ...original.music.slice(5)]
      : original.music;
  }
  const result = structuredClone(original);
  result.features = parseWebsiteFeatures(data.features);
  result.visitorCopy = parseVisitorCopy(data.visitorCopy);
  const sections = data.sections ?? original.sections;
  if (
    !Array.isArray(sections) ||
    new Set(sections).size !== sections.length ||
    sections.some((k) => !original.sections.includes(k))
  )
    throw Error();
  result.sections = sections;
  const uploads = data.uploads ?? [];
  if (
    !Array.isArray(uploads) ||
    uploads.length > 100 ||
    new Set(uploads.map((x) => x.id)).size !== uploads.length
  )
    throw Error();
  result.uploads = uploads.map(({ id, title, artist }) => {
    if (
      typeof id !== "string" ||
      !/^[a-f0-9-]{36}$/.test(id) ||
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 120 ||
      typeof artist !== "string" ||
      artist.length > 100
    )
      throw Error();
    return { id, title: title.trim(), artist: artist.trim() };
  });
  if (data.decor) {
    const { color, level, before, after } = data.decor;
    if (
      typeof color !== "string" ||
      (color !== "" && !/^#[0-9a-f]{6}$/i.test(color)) ||
      !["light", "normal", "full"].includes(level) ||
      ![before, after].every((n) => Number.isInteger(n) && n >= 0 && n <= 7)
    )
      throw Error();
    const effect=data.decor.effect??"theme";if(!["theme","sparkle","hearts","petals","still"].includes(effect))throw Error();
    const weekly = data.decor.weekly === undefined ? true : data.decor.weekly;
    if (typeof weekly !== "boolean") throw Error("Invalid weekly themes switch");
    result.decor = { effect,color, level, before, after, weekly };
  }
  for (const key of ["engagement", "wedding"] as const) {
    const value = data[key] ?? "";
    if (
      typeof value !== "string" ||
      (value !== "" &&
        (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) ||
          new Date(value + "T00:00:00Z").toISOString().slice(0, 10) !== value))
    )
      throw Error();
    result[key] = value;
  }
  for (const lang of ["en", "km"] as const) {
    for (const key of Object.keys(original.en) as (keyof Content["en"])[]) {
      const value = data[lang][key].trim();
      if (
        !value ||
        value.length >
          {
            first: 60,
            second: 60,
            description: 500,
            story: 8000,
            letter: 8000,
          }[key]
      )
        throw Error();
      result[lang][key] = value;
    }
  }
  if (
    !portraits.includes(data.portrait) ||
    !Array.isArray(music) ||
    !music.length ||
    music.some(
      (i) =>
        !Number.isInteger(i) || i < 0 || i >= tracks.length + uploads.length,
    ) ||
    new Set(music).size !== music.length
  )
    throw Error();
  if (
    !Array.isArray(data.birthdays) ||
    data.birthdays.length !== 2 ||
    data.birthdays.some(
      (v) =>
        v !== "" &&
        (typeof v !== "string" ||
          !/^\d\d-\d\d$/.test(v) ||
          new Date("2000-" + v + "T00:00:00Z").toISOString().slice(5, 10) !==
            v),
    )
  )
    throw Error();
  return {
    ...result,
    portrait: data.portrait,
    music,
    birthdays: data.birthdays,
  };
}

export function publicContent(content: Content) {
  const uploads: Upload[] = [];
  const music = content.music.map((i) => {
    if (i < tracks.length) return i;
    uploads.push(content.uploads[i - tracks.length]);
    return tracks.length + uploads.length - 1;
  });
  return { ...content, music, uploads };
}
