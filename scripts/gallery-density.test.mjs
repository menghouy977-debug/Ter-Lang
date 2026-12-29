import test from "node:test";
import assert from "node:assert/strict";
import { resolveGalleryDensity,canChooseGalleryDensity } from "../app/components/galleryDensity.ts";
test("gallery card layout honors administrator choice and visitor session preference",()=>{
assert.equal(resolveGalleryDensity("choice",null),"spacious"); assert.equal(resolveGalleryDensity("choiceCompact",null),"compact");
assert.equal(resolveGalleryDensity("choice","compact"),"compact"); assert.equal(resolveGalleryDensity("choiceCompact","spacious"),"spacious");
assert.equal(resolveGalleryDensity("spacious","compact"),"spacious"); assert.equal(resolveGalleryDensity("compact","spacious"),"compact");
assert.equal(resolveGalleryDensity("choice", "invalid"),"spacious"); assert(canChooseGalleryDensity("choice")); assert(canChooseGalleryDensity("choiceCompact")); assert(!canChooseGalleryDensity("compact"));
});
