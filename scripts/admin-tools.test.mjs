import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
function load(file, mocks = {}) {
  const code = readFileSync(new URL("../" + file, import.meta.url), "utf8");
  const exports = {};
  const js = ts.transpileModule(code, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  new Function("exports", "require", js)(
    exports,
    (key) => mocks[key] ?? require(key),
  );
  return exports;
}
const { duplicateTitle } = load("lib/photos/duplicate.ts");
test("exact duplicate detection compares bytes within the queue and with saved photos", async () => {
  const file = new Blob(["abc"]);
  assert.equal(
    await duplicateTitle(
      file,
      [{ file: new Blob(["abd"]), title: "other" }],
      [],
    ),
    null,
  );
  assert.equal(
    await duplicateTitle(
      file,
      [{ file: new Blob(["abc"]), title: "copy" }],
      [],
    ),
    "copy",
  );
  assert.equal(
    await duplicateTitle(
      file,
      [],
      [{ file_size: 3, imageUrl: "data:image/jpeg,abc", title: "saved" }],
    ),
    "saved",
  );
});
const tracks = Array.from({ length: 15 }, (_, i) => ({
  title: String(i),
  artist: "",
  src: "/" + i,
}));
const { original, parseContent, parseWebsiteFeatures, parseVisitorCopy, defaultVisitorCopy, publicContent } = load("lib/site.ts", {
  "../config/aboutUs": {
    aboutUsConfig: {
      displayNames: {
        en: { first: "A", second: "B" },
        km: { first: "A", second: "B" },
      },
      websiteDescription: { en: "a", km: "a" },
      relationshipStory: [{ en: "a", km: "a" }],
      featuredPhoto: "/hero/hero.jpg",
    },
  },
  "../app/data/tracks": { tracks },
  "../app/data/story": { loveLetter: { body: { en: "letter", km: "letter" } } },
});
test("old stories retain all sections and saved music order", () => {
  const old = { ...original, music: [4, 1] };
  delete old.sections;
  delete old.uploads;
  assert.deepEqual(parseContent(old), { ...original, music: [4, 1] });
  assert.throws(() =>
    parseContent({ ...original, sections: ["dates", "dates"] }),
  );
  assert.throws(() => parseContent({ ...original, sections: ["unknown"] }));
});
test("only selected uploads reach the public player in playlist order", () => {
  const uploads = ["a", "b"].map((title) => ({
    id: crypto.randomUUID(),
    title,
    artist: "",
  }));
  const draft = parseContent({
    ...original,
    uploads,
    music: [16, 0],
    sections: ["letter", "dates"],
  });
  const published = parseContent(publicContent(draft));
  assert.deepEqual(published.uploads, [uploads[1]]);
  assert.deepEqual(published.music, [15, 0]);
  assert.deepEqual(published.sections, ["letter", "dates"]);
  assert.throws(() => parseContent({ ...draft, music: [17] }));
  assert.throws(() =>
    parseContent({
      ...draft,
      uploads: [{ ...uploads[1], id: "bad" }],
      music: [15],
    }),
  );
});
test("stale undo is refused and an undo creates a new restore point", async () => {
  const files = new Map();
  const storage = {
    readFileData: async (k, f) => structuredClone(files.get(k) ?? f),
    writeFileData: async (k, v) => files.set(k, structuredClone(v)),
  };
  const activity = load("lib/activity.ts", {
    "server-only": {},
    "./privateData": storage,
  });
  const api = load("app/admin/history-actions.ts", {
    "../../lib/supabase/admin": { requireAdmin: async () => ({}) },
    "../../lib/activity": activity,
    "../../lib/privateData": storage,
    "next/cache": { revalidatePath() {} },
  });
  await activity.publishFile("published.json", { v: 1 }, { v: 0 }, "one");
  await activity.publishFile("published.json", { v: 2 }, { v: 0 }, "two");
  const [latest, old] = await api.recentChanges();
  assert.equal(await api.undoChange(old.id), false);
  assert.equal(await api.undoChange(latest.id), true);
  assert.deepEqual(files.get("published.json"), { v: 1 });
  assert.equal(await api.undoChange((await api.recentChanges())[0].id), true);
  assert.deepEqual(files.get("published.json"), { v: 2 });
});

test("website feature defaults preserve old published content, switches and pins round-trip", () => {
  const old = {...original};delete old.features;
  assert.deepEqual(parseContent(old).features, {galleryLayout:"choice",dailyMemory:true,galleryShortcuts:true,photoFilmstrip:true,favoritesShelf:true,memoryCalendar:true,newYearCountdown:true,newYearGreetingEn:"",newYearGreetingKm:"",dailyMemoryPhotoId:""});
  const pinned=crypto.randomUUID();
  const features={galleryLayout:"compact",dailyMemory:false,galleryShortcuts:false,photoFilmstrip:false,favoritesShelf:false,memoryCalendar:false,newYearCountdown:false,newYearGreetingEn:"A new journey",newYearGreetingKm:"ឆ្នាំថ្មី",dailyMemoryPhotoId:pinned};
  const content=parseContent({...original,features});
  assert.deepEqual(parseContent(publicContent(content)).features,features);
  assert.deepEqual(content.music,original.music);
  assert.deepEqual(content.sections,original.sections);
  assert.deepEqual(parseContent({...original,features:{dailyMemory:false}}).features,{...original.features,dailyMemory:false});
  assert.throws(()=>parseContent({...original,features:{dailyMemory:"false"}}));
  assert.throws(()=>parseContent({...original,features:{memoryCalendar:"false"}}));
  assert.throws(()=>parseContent({...original,features:{newYearCountdown:"false"}}));
  assert.equal(parseWebsiteFeatures({favoritesShelf:false}).memoryCalendar,true);
  assert.throws(()=>parseContent({...original,features:{dailyMemoryPhotoId:"private/path.jpg"}}));
  assert.throws(()=>parseContent({...original,features:null}));
  assert.throws(()=>parseContent({...original,features:{galleryLayout:"unknown"}}));
});
test("visitor introductions have unique bilingual defaults and preserve custom copy",()=>{
  for(const lang of ["en","km"]){const entries=Object.values(defaultVisitorCopy[lang]);assert.equal(new Set(entries).size,entries.length);assert(entries.every(text=>text.length>0&&text.length<=240));}
  const old={...original};delete old.visitorCopy;assert.deepEqual(parseContent(old).visitorCopy,defaultVisitorCopy);
  const custom={...defaultVisitorCopy,en:{...defaultVisitorCopy.en,gallery:"A different gallery introduction"}};
  assert.deepEqual(parseContent(publicContent(parseContent({...original,visitorCopy:custom}))).visitorCopy,custom);
  assert.deepEqual(parseVisitorCopy({en:{gallery:"New words"}}),{...defaultVisitorCopy,en:{...defaultVisitorCopy.en,gallery:"New words"}});
  assert.throws(()=>parseVisitorCopy({en:{gallery:" "}}));assert.throws(()=>parseVisitorCopy({en:{gallery:"x".repeat(241)}}));assert.throws(()=>parseVisitorCopy({km:null}));
});
test("publishing feature controls requires admin and leaves existing site content intact", async () => {
  let authorized=false;let stored=null;
  const action=load("app/admin/editor-actions.ts",{
    "../../lib/supabase/admin":{requireAdmin:async()=>{if(!authorized)throw Error("Not admin");return {}}},
    "../../lib/audioStorage":{audioFiles:async()=>{throw Error("Unexpected audio access")},validateMp3:async()=>false},
    "../../lib/activity":{logChange:async()=>{},publishFile:async(name,value)=>{assert.equal(name,"published.json");stored=structuredClone(value)}},
    "../../lib/privateData":{readFileData:async(name,fallback)=>{assert.equal(name,"published.json");return structuredClone(stored??fallback)}},
    "../../lib/site":{original,parseContent,parseWebsiteFeatures,portraits:[original.portrait]},
  });
  const features={...original.features,galleryLayout:"compact",dailyMemory:false,galleryShortcuts:false,favoritesShelf:false,memoryCalendar:false,newYearCountdown:false,newYearGreetingEn:"A new journey",newYearGreetingKm:"ឆ្នាំថ្មី",dailyMemoryPhotoId:crypto.randomUUID()};
  const draft={...original,features};
  await assert.rejects(()=>action.publishStory(draft),/Not admin/);
  assert.equal(stored,null);
  await assert.rejects(()=>action.publishWebsiteFeatures(features),/Not admin/);
  authorized=true;
  assert.equal(await action.publishWebsiteFeatures(features),true);
  assert.deepEqual(stored.features,features);
  assert.deepEqual(stored.music,original.music);
  assert.deepEqual(stored.en,original.en);
  assert.deepEqual((await action.loadEditor()).features,features);
  assert.equal(await action.publishWebsiteFeatures({...features,dailyMemory:"no"}),false);
  assert.equal(await action.publishWebsiteFeatures({dailyMemory:true}),false);
  const oldFeatures={...features};delete oldFeatures.galleryLayout;delete oldFeatures.favoritesShelf;delete oldFeatures.memoryCalendar;delete oldFeatures.newYearCountdown;delete oldFeatures.newYearGreetingEn;delete oldFeatures.newYearGreetingKm;assert.equal(await action.publishWebsiteFeatures(oldFeatures),true);assert.equal(stored.features.galleryLayout,"compact");assert.equal(stored.features.favoritesShelf,false);assert.equal(stored.features.memoryCalendar,false);assert.equal(stored.features.newYearCountdown,false);assert.equal(stored.features.newYearGreetingEn,"A new journey");assert.equal(stored.features.newYearGreetingKm,"ឆ្នាំថ្មី");
  const changedStory={...original,en:{...original.en,description:"New story text"},visitorCopy:{...defaultVisitorCopy,en:{...defaultVisitorCopy.en,gallery:"Custom gallery intro"}}};
  assert.equal(await action.publishStory(changedStory),true);
  assert.equal(stored.en.description,"New story text");
  assert.deepEqual(stored.features,features);
  assert.equal(await action.publishWebsiteFeatures({...features,galleryShortcuts:true}),true);
  assert.equal(stored.en.description,"New story text");
  assert.equal(stored.features.galleryShortcuts,true);
  assert.equal(stored.visitorCopy.en.gallery,"Custom gallery intro");
  const legacyDraft={...original};delete legacyDraft.visitorCopy;assert.equal(await action.publishStory(legacyDraft),true);assert.equal(stored.visitorCopy.en.gallery,"Custom gallery intro");
  assert.equal(await action.publishWebsiteFeatures(features),true);
  assert.deepEqual(stored.features,features);
  assert.equal(await action.publishWebsiteFeatures({...features,memoryCalendar:true}),true);
  assert.equal(stored.features.memoryCalendar,true);
  assert.equal(await action.publishWebsiteFeatures({...features,memoryCalendar:"no"}),false);
  assert.equal(stored.features.memoryCalendar,true);
});
test("personal New Year greetings validate each language and preserve empty defaults",()=>{
  assert.equal(parseWebsiteFeatures({}).newYearGreetingEn,"");
  assert.equal(parseWebsiteFeatures({newYearGreetingEn:"  Our new chapter  ",newYearGreetingKm:"ឆ្នាំថ្មី"}).newYearGreetingEn,"Our new chapter");
  assert.throws(()=>parseWebsiteFeatures({newYearGreetingEn:123}));
  assert.throws(()=>parseWebsiteFeatures({newYearGreetingKm:"x".repeat(241)}));
  assert.equal(parseWebsiteFeatures({newYearGreetingKm:"   "}).newYearGreetingKm,"");
});
