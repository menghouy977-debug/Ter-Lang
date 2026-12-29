import test from "node:test";
import assert from "node:assert/strict";
import { matchesLibraryScope,libraryScopes,isInPhotoBin } from "../lib/photos/libraryScope.ts";
test("admin library status filters keep pending, recycle bin and missing dates distinct",()=>{
 const ready={status:"ready",visibility:"public",created_at:"1",updated_at:"2",memory_date:"2026-12-01"};
 const missing={...ready,memory_date:null,visibility:"private"};
 const pending={...ready,status:"pending",updated_at:"1",memory_date:null};
 const bin={...pending,updated_at:"2"};
 const rows=[ready,missing,pending,bin];
 assert.deepEqual(libraryScopes.map(scope=>rows.filter(p=>matchesLibraryScope(p,scope)).length),[3,1,1,1,1,1]);
 assert(isInPhotoBin(bin));assert(!isInPhotoBin(pending));assert(!matchesLibraryScope(bin,"missing"));assert(!matchesLibraryScope(pending,"missing"));
});
