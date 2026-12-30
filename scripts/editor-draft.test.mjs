import test from "node:test";
import assert from "node:assert/strict";
import { changedStorySections, sameEditorValue } from "../app/admin/editorDraft.ts";

const saved = {
  en: { first: "A", story: "Story" }, km: { first: "B" },
  portrait: "/photo.jpg", engagement: "", wedding: "", birthdays: ["", ""],
  sections: ["dates", "letter"], music: [0, 1], uploads: [],
  decor: { effect: "theme", level: "normal" },
  visitorCopy: { en: { gallery: "Gallery" } }, features: { dailyMemory: true },
};
test("editor recognizes every publishable section separately", () => {
  assert.deepEqual(changedStorySections(saved, structuredClone(saved)), []);
  const draft = structuredClone(saved);
  draft.en.story = "New story";
  draft.portrait = "/new.jpg";
  draft.wedding = "2027-01-01";
  draft.music.reverse();
  draft.decor.level = "full";
  draft.visitorCopy.en.gallery = "New title";
  assert.deepEqual(changedStorySections(saved, draft), [
    "visitor-copy","editor-story","editor-portrait","editor-dates","editor-layout","editor-themes",
  ]);
  assert.deepEqual(changedStorySections(draft, structuredClone(draft)), []);
});
test("feature settings are independent and reverting edits clears the dirty state", () => {
  const draft = structuredClone(saved);
  draft.features.dailyMemory = false;
  assert.deepEqual(changedStorySections(saved, draft), []);
  draft.en.story = "temporary";
  assert.deepEqual(changedStorySections(saved, draft), ["editor-story"]);
  draft.en.story = saved.en.story;
  assert.deepEqual(changedStorySections(saved, draft), []);
  assert.equal(sameEditorValue(saved.features, draft.features), false);
});
test("a submitted snapshot does not clear later edits", () => {
  const submitted = { ...saved, decor: { ...saved.decor, level: "full" } };
  const later = { ...submitted, en: { ...submitted.en, story: "Typed while saving" } };
  assert.deepEqual(changedStorySections(submitted, later), ["editor-story"]);
});
