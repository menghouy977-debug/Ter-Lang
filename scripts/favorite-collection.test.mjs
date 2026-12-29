import test from "node:test";
import assert from "node:assert/strict";
import { publicFavoritePhotos } from "../lib/favoriteCollection.ts";
test("favorites are limited to still-public photos and preserve gallery order",()=>{
 const photos=[{src:"/api/gallery/photos/a/image",id:"a"},{src:"/api/gallery/photos/b/image",id:"b"},{src:"/api/gallery/photos/c/image",id:"c"}];
 const saved=new Set([photos[2].src,"/api/gallery/photos/private/image",photos[0].src,"https://untrusted.example/file"]);
 assert.deepEqual(publicFavoritePhotos(photos,saved).map(p=>p.id),["a","c"]);
 assert.equal(publicFavoritePhotos([],saved).length,0);
 assert.equal(publicFavoritePhotos(photos,new Set()).length,0);
});
