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
export const defaultWebsiteFeatures = {
  dailyMemory: true,
  galleryShortcuts: true,
  photoFilmstrip: true,
  dailyMemoryPhotoId: "",
};
export type WebsiteFeatures = typeof defaultWebsiteFeatures;

export function parseWebsiteFeatures(input: unknown): WebsiteFeatures {
  const result = { ...defaultWebsiteFeatures };
  if (input === undefined) return result;
  if (!input || typeof input !== "object" || Array.isArray(input)) throw Error("Invalid website features");
  const data = input as Partial<WebsiteFeatures>;
  for (const key of ["dailyMemory", "galleryShortcuts", "photoFilmstrip"] as const) {
    if (data[key] === undefined) continue;
    if (typeof data[key] !== "boolean") throw Error("Invalid feature switch");
    result[key] = data[key];
  }
  if (data.dailyMemoryPhotoId !== undefined) {
    if (typeof data.dailyMemoryPhotoId !== "string" || (data.dailyMemoryPhotoId !== "" &&
      !/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(data.dailyMemoryPhotoId))) throw Error("Invalid daily memory photo");
    result.dailyMemoryPhotoId = data.dailyMemoryPhotoId;
  }
  return result;
}
export const original = {
  features: { ...defaultWebsiteFeatures },
  sections: ["dates", "counter", "letter"],
  uploads: [] as Upload[],
  en: defaults("en"),
  km: defaults("km"),
  portrait: aboutUsConfig.featuredPhoto,
  music: tracks.map((_, index) => index),
  musicCatalogSize: tracks.length,
  decor: { effect:"theme",color: "", level: "normal", before: 0, after: 0 },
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
    const effect=data.decor.effect??"theme";if(!["theme","sparkle","hearts","petals","still"].includes(effect))throw Error();result.decor = { effect,color, level, before, after };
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
