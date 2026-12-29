import test from "node:test";
import assert from "node:assert/strict";
import { normalizeGalleryQuery, matchesGalleryText, matchingAlbumPhotoCounts, galleryAlbumHref } from "../lib/gallerySearch.ts";
test("gallery search handles case, whitespace, accents and Khmer",()=>{
  assert.equal(normalizeGalleryQuery("  Golden   HOUR "), "golden hour");
  assert(matchesGalleryText("café","Cafe\u0301"));
  assert(matchesGalleryText("រូបថត","រូបថតស្អាត"));
  assert(matchesGalleryText("2026-01-01","A caption",null,"2026-01-01"));
  assert(!matchesGalleryText("not found","A caption",null));
});
test("album search counts only matching photos and never treats blank search as a match",()=>{
 const photos=[{albumSlug:"trips",title:"Golden hour",description:"Sunset",category:"trip",memoryDate:"2026-01-01"},{albumSlug:"trips",title:"Night",description:"Golden lights",category:"trip",memoryDate:null},{albumSlug:"weekends",title:"Day",description:"Lunch",category:"other",memoryDate:null}];
 assert.deepEqual([...matchingAlbumPhotoCounts(photos,"golden")],[["trips",2]]);
 assert.deepEqual([...matchingAlbumPhotoCounts(photos,"2026-01-01")],[["trips",1]]);
 assert.equal(matchingAlbumPhotoCounts(photos," ").size,0);
});

test("album links carry search only when published photos match",()=>{
 assert.equal(galleryAlbumHref("trips","  golden hour ",true),"/gallery/albums?slug=trips&q=golden%20hour");
 assert.equal(galleryAlbumHref("trips","golden hour",false),"/gallery/albums?slug=trips");
 assert.equal(galleryAlbumHref("trips","  ",true),"/gallery/albums?slug=trips");
});
