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
export const original = {
  en: defaults("en"),
  km: defaults("km"),
  portrait: aboutUsConfig.featuredPhoto,
  music: tracks.map((_, index) => index),
  musicCatalogSize: tracks.length,
  decor: { color: "", level: "normal", before: 0, after: 0 },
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
  if (data.decor) {
    const { color, level, before, after } = data.decor;
    if (
      typeof color !== "string" ||
      (color !== "" && !/^#[0-9a-f]{6}$/i.test(color)) ||
      !["light", "normal", "full"].includes(level) ||
      ![before, after].every((n) => Number.isInteger(n) && n >= 0 && n <= 7)
    )
      throw Error();
    result.decor = { color, level, before, after };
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
    music.some((i) => !original.music.includes(i)) ||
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
