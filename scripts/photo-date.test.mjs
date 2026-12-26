import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import ts from "typescript";
import sharp from "sharp";
const source = await readFile(
  new URL("../lib/photos/dateSuggestion.ts", import.meta.url),
  "utf8",
);
const js = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
import { createRequire } from "node:module";
const dates = {};
new Function("exports", "require", js)(dates, createRequire(import.meta.url));
test("valid camera date beats the name without shifting time zones", async () => {
  const bytes = await sharp({
    create: { width: 2, height: 2, channels: 3, background: "red" },
  })
    .withExif({ IFD2: { DateTimeOriginal: "2024:02:29 23:59:58" } })
    .jpeg()
    .toBuffer();
  assert.deepEqual(
    await dates.photoSuggestion(new Blob([bytes]), "2025-12-31.jpg"),
    { date: "2024-02-29", source: "camera" },
  );
});
test("suggest one unambiguous date only", () => {
  assert.deepEqual(dates.suggestDate(null, "IMG_20261225_0123.jpg"), {
    date: "2026-12-25",
    source: "name",
  });
  for (const name of [
    "2026-02-29",
    "2026-12-25 2026-12-24",
    "No date",
    "20261301",
    "2026-11-00",
  ])
    assert.equal(dates.suggestDate(null, name), null);
});
