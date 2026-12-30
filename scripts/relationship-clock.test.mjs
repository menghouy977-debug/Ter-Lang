import test from "node:test";
import assert from "node:assert/strict";
import { relationshipDuration } from "../lib/relationshipClock.ts";
import { cambodiaMemoryDay, millisecondsUntilCambodiaMidnight } from "../lib/dailyMemory.ts";
test("date-only clock schedules exact Cambodian midnight including leap-day and year rollover",()=>{
 for (const [time,expected,nextDay] of [
  ["2028-02-28T16:59:59.900Z",100,"2028-02-29"],
  ["2026-12-31T16:59:59.999Z",1,"2027-01-01"],
  ["2026-12-31T17:00:00.000Z",86400000,"2027-01-02"],
  ["2026-12-30T15:00:00.000Z",7200000,"2026-12-31"]
 ]) {
  const now=new Date(time), delay=millisecondsUntilCambodiaMidnight(now);
  assert.equal(delay,expected);
  assert.equal(cambodiaMemoryDay(new Date(now.valueOf()+delay)),nextDay);
  assert.notEqual(cambodiaMemoryDay(new Date(now.valueOf()+delay-1)),nextDay);
 }
});
test("Cambodia midnight advances day, month and live clock simultaneously",()=>{
 const before=relationshipDuration("2025-07-14",new Date("2025-08-13T16:59:59Z"));
 const after=relationshipDuration("2025-07-14",new Date("2025-08-13T17:00:00Z"));
 assert.deepEqual(before,{totalDays:30,years:0,months:0,days:30,hours:23,minutes:59,seconds:59});
 assert.deepEqual(after,{totalDays:31,years:0,months:1,days:0,hours:0,minutes:0,seconds:0});
});
test("calendar durations clamp leap-day and month-end anniversaries and avoid negative values",()=>{
 assert.deepEqual(relationshipDuration("2024-02-29",new Date("2025-02-28T00:00:00Z")),{totalDays:365,years:1,months:0,days:0,hours:7,minutes:0,seconds:0});
 assert.equal(relationshipDuration("2026-01-31",new Date("2026-02-28T00:00:00Z")).months,1);
 assert.equal(relationshipDuration("2026-01-31",new Date("2026-02-27T00:00:00Z")).months,0);
 assert.equal(relationshipDuration("2026-12-29",new Date("2026-12-28T00:00:00Z")).totalDays,0);
 assert.equal(relationshipDuration("not a date").totalDays,0);
});
