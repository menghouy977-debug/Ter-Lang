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
  birthdays: ["", ""],
};
export type Content = typeof original;
export function parseContent(input: unknown): Content {
  if (!input || typeof input !== "object") throw Error();
  const data = input as Content;
  const result = structuredClone(original);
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
    !Array.isArray(data.music) ||
    !data.music.length ||
    data.music.some((i) => !original.music.includes(i)) ||
    new Set(data.music).size !== data.music.length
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
    // Keep curated order and add only songs released since the last publication.
    music: [
      ...data.music,
      ...original.music.filter(
        (i) => i >= (data.musicCatalogSize ?? 5) && !data.music.includes(i),
      ),
    ],
    birthdays: data.birthdays,
  };
}
