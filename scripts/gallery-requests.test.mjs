import test from "node:test";
import assert from "node:assert/strict";
import { fetchGalleryData, galleryJson, GalleryRequestError, isGalleryNotFound } from "../app/components/galleryPrefetch.ts";

const response = (value, status=200) => new Response(JSON.stringify(value), { status, headers: {"content-type":"application/json"} });
test("gallery automatically retries one quick transient failure", async () => {
  const original=globalThis.fetch;let calls=0;
  globalThis.fetch=async(_url,options)=>{assert.equal(options.cache,"no-store");assert(options.signal);return ++calls===1?response({},503):response({photos:[1]})};
  try { assert.deepEqual(await fetchGalleryData("/fixture"),{photos:[1]});assert.equal(calls,2); }
  finally { globalThis.fetch=original; }
});
test("missing/private and rate-limited responses never retry", async () => {
  const original=globalThis.fetch;let calls=0;
  try {
    for(const status of [403,404,429]) {
      calls=0;globalThis.fetch=async()=>{calls++;return response({},status)};
      await assert.rejects(fetchGalleryData("/fixture"),error=>error instanceof GalleryRequestError&&error.status===status&&isGalleryNotFound(error)===(status!==429));
      assert.equal(calls,1);
    }
  } finally { globalThis.fetch=original; }
});
test("a hanging fetch respects the deadline, including abort handling", async () => {
  const original=globalThis.fetch;let calls=0;
  globalThis.fetch=async(_url,{signal})=>{calls++;return new Promise((resolve,reject)=>signal.addEventListener("abort",()=>reject(new DOMException("aborted","AbortError")),{once:true}))};
  try {await assert.rejects(fetchGalleryData("/fixture",25),/timed out/);assert.equal(calls,1)}
  finally {globalThis.fetch=original}
});
test("explicit retry refreshes a cached gallery result and failed promises are not retained",async()=>{
  const original=globalThis.fetch;let count=0;const url="/api/gallery/albums/test-retry";
  try {
    globalThis.fetch=async()=>response({version:++count});
    assert.deepEqual(await galleryJson(url),{version:1});
    assert.deepEqual(await galleryJson(url),{version:1});
    assert.deepEqual(await galleryJson(url,true),{version:2});
    globalThis.fetch=async()=>response({},404);
    await assert.rejects(galleryJson(url,true),/Unable to load gallery/);
    globalThis.fetch=async()=>response({version:3});
    assert.deepEqual(await galleryJson(url),{version:3});
  }finally{globalThis.fetch=original}
});
