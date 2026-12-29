import test from "node:test";
import assert from "node:assert/strict";
import { MORE_MEMORIES_ALBUM_ID, MORE_MEMORIES_ALBUM_SLUG, isMoreMemoriesAlbum, ensureStandaloneDestination, memoryGalleryHref } from "../lib/photos/destinations.ts";
const publicFeed = { data: {slug:MORE_MEMORIES_ALBUM_SLUG,visibility:"public"},error:null };
const absent={data:null,error:null};
test("standalone destination stays separate from existing albums",()=>{
 assert.equal(isMoreMemoriesAlbum({id:MORE_MEMORIES_ALBUM_ID}),true);
 assert.equal(isMoreMemoriesAlbum({slug:MORE_MEMORIES_ALBUM_SLUG}),true);
 assert.equal(isMoreMemoriesAlbum({id:"normal",slug:"christmas"}),false);
});
test("existing valid feed is reused without changing any album",async()=>{
 let writes=0;assert.equal(await ensureStandaloneDestination(async()=>publicFeed,async()=>{writes++;return {error:null}}),true);assert.equal(writes,0);
});
test("first standalone upload creates only the absent destination",async()=>{
 let writes=0;assert.equal(await ensureStandaloneDestination(async()=>absent,async()=>{writes++;return{error:null}}),true);assert.equal(writes,1);
});
test("never takes over a conflicting or private album",async()=>{
 let writes=0;
 for(const data of [{slug:"christmas",visibility:"public"},{slug:MORE_MEMORIES_ALBUM_SLUG,visibility:"private"}]){
  assert.equal(await ensureStandaloneDestination(async()=>({data,error:null}),async()=>{writes++;return {error:null}}),false);
 }
 assert.equal(writes,0);
});
test("first concurrent uploads safely reuse only the verified reserved row",async()=>{
 let reads=0;
 assert.equal(await ensureStandaloneDestination(async()=>++reads===1?absent:publicFeed,async()=>({error:{code:"23505"}})),true);
 assert.equal(await ensureStandaloneDestination(async()=>absent,async()=>({error:{code:"23505"}})),false);
 assert.equal(await ensureStandaloneDestination(async()=>({data:null,error:"unavailable"}),async()=>{throw Error("must not write")}),false);
});
test("on-this-day memories never link to the reserved or missing album",()=>{
 assert.equal(memoryGalleryHref({albumSlug:"more-memories-feed"}),"/gallery#gallery-memories");
 assert.equal(memoryGalleryHref({albumId:"1dc8d7b6-8d50-4c3a-92ad-79f6b0ce69c5",albumSlug:"renamed"}),"/gallery#gallery-memories");
 assert.equal(memoryGalleryHref({albumSlug:""}),"/gallery#gallery-memories");
 assert.equal(memoryGalleryHref({albumSlug:"trips"}),"/gallery/albums?slug=trips");
});
