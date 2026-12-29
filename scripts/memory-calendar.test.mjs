import test from "node:test";
import assert from "node:assert/strict";
import { memoryCalendarDates, memoryMonthGrid, formatMemoryCalendarDate, memoryWeekdays } from "../lib/memoryCalendar.ts";
test("calendar groups only valid dated memories, newest recorded months first",()=>{
  const calendar=memoryCalendarDates(["2026-07-14","2026-07-14","2025-02-28","2025-02-29",null,"not-a-date"]);
  assert.deepEqual(calendar.periods,["2026-07","2025-02"]);
  assert.equal(calendar.counts.get("2026-07-14"),2);
  assert.equal(calendar.months.get("2026-07"),2);
});
test("calendar grid handles leap years and Sunday-first dates without local time shifts",()=>{
  assert.equal(memoryMonthGrid("2024-02").dates.length,29);
  assert.equal(memoryMonthGrid("2025-02").dates.length,28);
  assert.equal(memoryMonthGrid("2026-07").firstWeekday,3);
  assert.equal(memoryMonthGrid("2026-07").dates.at(-1),"2026-07-31");
  assert.deepEqual(memoryMonthGrid("2026-13").dates,[]);
  assert.equal(formatMemoryCalendarDate("2026-07",true,true),"July 2026");
  assert.equal(formatMemoryCalendarDate("2026-07-14",true),"July 14, 2026");
  assert.equal(formatMemoryCalendarDate("2026-07-14",false),"14 កក្កដា 2026");
  assert.equal(memoryWeekdays.km.length,7);
});
