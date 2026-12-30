import test from "node:test";
import assert from "node:assert/strict";
import { calendarMatchesYear, hasCustomFestivalSchedule, calendarDraftKey } from "../lib/festivals/adminDraft.ts";

const row = { id:"water-festival2027", applicable_year:2027, verification_status:"verified", enabled:true };
const draft = { startDate:"2027-11-12", endDate:"2027-11-14", sourceUrl:"https://example.invalid" };
test("admin calendar rejects stale years before mounting the form", () => {
  assert.equal(calendarMatchesYear([row], 2027), true);
  assert.equal(calendarMatchesYear([row], 2026), false);
  assert.equal(calendarMatchesYear([], 2028), true);
});
test("only custom overrides can be cleared and restoring a default resets that card", () => {
  assert.equal(hasCustomFestivalSchedule(row,"water-festival",2027), false);
  const custom = { ...row,id:"fixture-uuid",enabled:false };
  assert.equal(hasCustomFestivalSchedule(custom,"water-festival",2027), true);
  assert.notEqual(calendarDraftKey(2027,"water-festival",draft,custom),calendarDraftKey(2027,"water-festival",draft,row));
  assert.equal(calendarDraftKey(2027,"water-festival",draft,row),calendarDraftKey(2027,"water-festival",{...draft},{...row}));
  assert.notEqual(calendarDraftKey(2027,"water-festival",draft,row),calendarDraftKey(2027,"water-festival",{...draft,startDate:"2027-11-13"},row));
});
