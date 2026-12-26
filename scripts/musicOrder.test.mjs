import test from "node:test";
import assert from "node:assert/strict";
import { visitStart, advance } from "../lib/playOrder.ts";
test("random start then sequential wrap through all 15 tracks", () => {
  let index = visitStart(15, -1, 0.3);
  const played = Array.from({ length: 27 }, () => {
    const n = index + 1;
    index = advance(index, 1, 15);
    return n;
  });
  assert.deepEqual(
    played,
    [
      5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
      12, 13, 14, 15, 1,
    ],
  );
});
test("no repeated start on the same browser when possible", () => {
  for (let n = 2; n <= 15; n++)
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 100; k++)
        assert.notEqual(visitStart(n, i, k / 100), i);
  assert.equal(visitStart(1, 0, 0.6), 0);
});
