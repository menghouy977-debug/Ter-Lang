import {test} from "node:test";
import assert from "node:assert/strict";
import {cambodiaMemoryDay,isMemoryDate,selectDailyMemory} from "../lib/dailyMemory.ts";

const albums=[{id:"a",slug:"trips",name:"Trips"},{id:"b",slug:"future",name:"Future"},{id:"c",slug:"other",name:"Other"}];
const photo=(n,album)=>{const id="00000000-0000-4000-8000-00000000000"+n;return {id,src:"/api/gallery/photos/"+id+"/image",title:"Memory "+n,description:"",albumId:album.id,albumSlug:album.slug,memoryDate:null}};
const first=photo(1,albums[0]),second=photo(2,albums[0]),third=photo(3,albums[1]),unassigned=photo(4,albums[2]);
test("daily memory changes at Cambodia midnight, not UTC midnight",()=>{
 assert.equal(cambodiaMemoryDay(new Date("2026-12-28T16:59:59Z")),"2026-12-28");
 assert.equal(cambodiaMemoryDay(new Date("2026-12-28T17:00:00Z")),"2026-12-29");
 assert(isMemoryDate("2024-02-29"));assert(!isMemoryDate("2026-02-29"));assert(!isMemoryDate(null));
});
test("rotation is deterministic, order-independent, and advances without an immediate repeat",()=>{
 const photos=[first,second,third];const events=[{albums:["a","b"]}];
 const today=selectDailyMemory(photos,albums,events,"2026-12-29");
 assert.equal(today.photo.id,selectDailyMemory([...photos].reverse(),albums,events,"2026-12-29").photo.id);
 assert.notEqual(today.photo.id,selectDailyMemory(photos,albums,events,"2026-12-30").photo.id);
});
test("only visible, matching public album photos qualify; never use unknown or fake URLs",()=>{
 const hidden=photo(5,{id:"unknown",slug:"private"});
 const invalid={...first,src:"https://example.test/private.jpg"};
 assert.equal(selectDailyMemory([hidden,unassigned,invalid],albums,[{albums:["a"]}],"2026-12-29"),null);
 assert.equal(selectDailyMemory([first,hidden,unassigned],albums,[{albums:["a"]}],"2026-12-29").photo.id,first.id);
 assert.equal(selectDailyMemory([third],albums,[],"2026-12-29").album.slug,"future");
 assert.equal(selectDailyMemory([],albums,[],"2026-12-29"),null);
});
test("admin pins only an eligible public photo and safely falls back if hidden", () => {
  const photos=[first,second,third,unassigned],events=[{albums:["a","b"]}];
  for(const day of ["2026-12-29","2026-12-30"]){
    const selected=selectDailyMemory(photos,albums,events,day,third.id);
    assert.equal(selected.photo.id,third.id);
    assert.equal(selected.pinned,true);
  }
  const fallback=selectDailyMemory(photos,albums,events,"2026-12-29",unassigned.id);
  assert.equal(fallback.pinned,false);assert.notEqual(fallback.photo.id,unassigned.id);
  assert.equal(selectDailyMemory([],albums,events,"2026-12-29",third.id),null);
});