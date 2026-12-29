import { test } from "node:test";
import assert from "node:assert/strict";
import { filmstripIndices, filmstripSource } from "../app/components/lightboxFilmstrip.ts";

test("bounded strip includes current photo and stays ordered around both ends", () => {
  assert.deepEqual(filmstripIndices(0, 15), [0, 1, 2, 3, 4]);
  assert.deepEqual(filmstripIndices(7, 15), [5, 6, 7, 8, 9]);
  assert.deepEqual(filmstripIndices(14, 15), [10, 11, 12, 13, 14]);
  assert.deepEqual(filmstripIndices(-1, 15), [10, 11, 12, 13, 14]);
  assert.deepEqual(filmstripIndices(1, 2), [0, 1]);
  assert.deepEqual(filmstripIndices(0, 0), []);
  assert.deepEqual(filmstripIndices(0, 1), [0]);
});
test("public thumbnails reuse the already requested list image; local originals keep their URL", () => {
  const src = "/api/gallery/photos/00000000-0000-4000-8000-000000000002/image";
  assert.equal(filmstripSource({src}), src + "?thumb=1");
  assert.equal(filmstripSource({src, previewSrc: src + "?thumb=1&w=480"}), src + "?thumb=1&w=480");
  assert.equal(filmstripSource({src:"/images/trip.jpg"}), "/images/trip.jpg");
});