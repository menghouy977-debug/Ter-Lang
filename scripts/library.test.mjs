import test from "node:test";
import assert from "node:assert/strict";
import { released, canPurge, validDay } from "../lib/library.ts";
test("only published letter fields through the server day", () => {
  const l = { day: "2028-02-29", en: "Hello", km: "" };
  const entries = [
    { ...l, private: "no" },
    { ...l, day: "2028-03-01" },
    { ...l, day: "2027-02-29" },
  ];
  assert.deepEqual(released(entries, "2028-02-28"), []);
  assert.deepEqual(released(entries, l.day), [l]);
  assert.equal(validDay("2026-04-31"), false);
});
test("30 complete days required for permanent deletion", () => {
  const at = "2026-12-01T15:00:00Z",
    limit = Date.parse(at) + 2592000000;
  assert.equal(canPurge(at, limit - 1), false);
  assert.equal(canPurge(at, limit), true);
  assert.equal(canPurge("", limit), false);
});
