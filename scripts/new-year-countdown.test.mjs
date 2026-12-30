import {test} from "node:test";
import assert from "node:assert/strict";
import {isNewYearDay,newYearMoment} from "../lib/newYearCountdown.ts";
const at = s => newYearMoment(Date.parse(s));

test("seasonal card begins and ends at Cambodia midnight, with no theme on ordinary days",()=>{
 assert.equal(at("2026-12-30T16:59:59.999Z"),null);
 assert.deepEqual(at("2026-12-30T17:00:00Z"),{phase:"countdown",year:2027,hours:24,minutes:0,seconds:0});
 assert.deepEqual(at("2026-12-31T16:59:59.999Z"),{phase:"countdown",year:2027,hours:0,minutes:0,seconds:1});
 assert.deepEqual(at("2026-12-31T17:00:00Z"),{phase:"celebration",year:2027});
 assert.deepEqual(at("2027-01-01T16:59:59.999Z"),{phase:"celebration",year:2027});
 assert.equal(at("2027-01-01T17:00:00Z"),null);
});
test("december countdown remains correct for later years and arbitrary visitor timezones",()=>{
 assert.deepEqual(at("2027-12-31T15:42:03Z"),{phase:"countdown",year:2028,hours:1,minutes:17,seconds:57});
 assert.deepEqual(at("2027-12-31T23:59:59+07:00"),{phase:"countdown",year:2028,hours:0,minutes:0,seconds:1});
 assert.equal(newYearMoment(NaN),null);
 assert(isNewYearDay("2026-12-31"));assert(isNewYearDay("2027-01-01"));assert(!isNewYearDay("2026-12-30"));assert(!isNewYearDay(null));
});
