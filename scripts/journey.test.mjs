import test from "node:test";
import assert from "node:assert/strict";
import { defaults, forVisitors } from "../lib/journey.ts";
test("visitor data excludes unpublished chapters and inactive messages", () => {
  const draft = {
    ...defaults,
    chapters: [
      { ...defaults.chapters[0], visible: false, textEn: "private draft" },
    ],
    messageEn: "surprise",
    noticeKm: "notice",
  };
  const output = forVisitors(draft);
  assert.equal(output.chapters.length, 0);
  assert.equal(output.messageEn, "");
  assert.equal(output.noticeKm, "");
  assert.equal(draft.chapters.length, 1);
  assert.equal(forVisitors({ ...draft, surprise: true }).messageEn, "surprise");
});
test("seven bilingual chapters start with maintenance and surprise off", () => {
  assert.equal(defaults.chapters.length, 7);
  assert.ok(
    defaults.chapters.every((c) => c.en && c.km && c.textEn && c.textKm),
  );
  assert.equal(defaults.maintenance, false);
  assert.equal(defaults.surprise, false);
});
