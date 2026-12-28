import test from "node:test";
import assert from "node:assert/strict";
import {
  isMoreMemoriesAlbum,
  MORE_MEMORIES_ALBUM_ID,
  MORE_MEMORIES_ALBUM_SLUG,
} from "../lib/photos/destinations.ts";
import { restrictEvents } from "../lib/albums/events.ts";

const trip = { id: "trip-id", slug: "trip" };
const wedding = { id: "wedding-id", slug: "wedding" };
const feed = { id: MORE_MEMORIES_ALBUM_ID, slug: MORE_MEMORIES_ALBUM_SLUG };

test("ordinary album photos never enter the standalone feed", () => {
  const originalPhotos = [
    { id: "a", albumId: trip.id, albumSlug: trip.slug, category: "trip" },
    { id: "b", albumId: wedding.id, albumSlug: wedding.slug, category: "other" },
  ];
  const standalone = photos => photos.filter(photo =>
    isMoreMemoriesAlbum({ id: photo.albumId, slug: photo.albumSlug }));
  assert.deepEqual(standalone(originalPhotos), []);
  const separatelyUploaded = { id: "c", albumId: feed.id, albumSlug: feed.slug, category: "trip" };
  const all = [...originalPhotos, separatelyUploaded];
  assert.deepEqual(standalone(all), [separatelyUploaded]);
  assert.deepEqual(all.filter(photo => photo.category === "trip" &&
    !isMoreMemoriesAlbum({ id: photo.albumId, slug: photo.albumSlug })), [originalPhotos[0]]);
  assert.deepEqual(originalPhotos.map(photo => photo.albumId), ["trip-id", "wedding-id"]);
});

test("the reserved feed is not an ordinary album or a public gallery event assignment", () => {
  assert.equal(isMoreMemoriesAlbum({ id: feed.id }), true);
  assert.equal(isMoreMemoriesAlbum({ slug: feed.slug }), true);
  assert.equal(isMoreMemoriesAlbum(trip), false);
  const publicAlbums = [trip, wedding, feed];
  const ordinaryAlbums = publicAlbums.filter(album => !isMoreMemoriesAlbum(album));
  const events = [{ id: "test", en: "Test", km: "Test", emoji: "", albums: [trip.id, feed.id] }];
  assert.equal(ordinaryAlbums.length, 2);
  assert.deepEqual(restrictEvents(events, ordinaryAlbums)[0].albums, [trip.id]);
});
