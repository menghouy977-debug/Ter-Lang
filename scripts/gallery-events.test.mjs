import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../lib/albums/events.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { assignAlbum, moveTo, restrictEvents, starterEvents, validateEvents } =
  await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));

const first = "00000000-0000-4000-8000-000000000001";
const second = "00000000-0000-4000-8000-000000000002";

test("all 11 bilingual presets move directly to any position", () => {
  const events = starterEvents();
  assert.equal(events.length, 11);
  assert.equal(moveTo(events, 0, 10)[10].id, "new-year");
  assert.equal(moveTo(events, 10, 0)[0].id, "wedding");
  assert.equal(moveTo(events, 2, 6)[6].id, "khmer");
  assert.deepEqual(validateEvents(events), events);
});
test("move albums between events, order and unassign without duplication", () => {
  let events = assignAlbum(starterEvents(), first, "trip");
  events = assignAlbum(events, second, "khmer");
  events = assignAlbum(events, first, "khmer");
  assert.deepEqual(events[8].albums, []);
  assert.deepEqual(moveTo(events[2].albums, 1, 0), [first, second]);
  assert.deepEqual(assignAlbum(events, first, "")[2].albums, [second]);
  assert.deepEqual(validateEvents(events), events);
});
test("filter private and deleted albums before sending events to visitors", () => {
  const events = assignAlbum(assignAlbum(starterEvents(), first, "khmer"), second, "khmer");
  const visible = restrictEvents(events, [{id: second}]);
  assert.deepEqual(visible[2].albums, [second]);
  assert.equal(JSON.stringify(visible).includes(first), false);
});
test("preserve custom events and reject invalid layouts", () => {
  const events = starterEvents();
  events.push({id:"custom", en:"Birthday",km:"ថ្ងៃកំណើត",emoji:"🎂",albums:[first]});
  assert.deepEqual(validateEvents(events), events);
  assert.throws(() => validateEvents(events.slice(1)));
  events[0].albums.push(first);
  assert.throws(() => validateEvents(events));
});
