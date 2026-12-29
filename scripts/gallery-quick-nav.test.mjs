import { test } from "node:test";
import assert from "node:assert/strict";
import { gallerySections, visibleGallerySections } from "../app/components/galleryNavigation.ts";

test("gallery navigation keeps distinct albums, standalone memories and photobook", () => {
  assert.deepEqual(visibleGallerySections(false).map(s=>s.id),["gallery-photobook","gallery-albums","gallery-memories"]);
  assert.deepEqual(visibleGallerySections(true).map(s=>s.id),["gallery-albums","gallery-memories"]);
  assert.equal(new Set(gallerySections.map(s=>s.id)).size,3);
  for (const section of gallerySections) assert(section.en && section.km && section.hintEn && section.hintKm);
});