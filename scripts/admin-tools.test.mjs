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
const { original, parseContent, publicContent } = load("lib/site.ts", {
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
