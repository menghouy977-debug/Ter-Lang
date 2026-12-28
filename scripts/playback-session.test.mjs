import test from "node:test";
import assert from "node:assert/strict";
import { parsePlaybackCheckpoint } from "../lib/playbackSession.ts";

const now = 3_600_000;
const checkpoint = { src: "/local-test-audio.mp3", time: 42.5, playing: true, savedAt: now - 1000 };
test("same-tab reload keeps the track and exact position", () => {
  assert.deepEqual(parsePlaybackCheckpoint(JSON.stringify(checkpoint), now), checkpoint);
});
test("manual pause remains paused", () => {
  const paused = { ...checkpoint, playing: false };
  assert.deepEqual(parsePlaybackCheckpoint(JSON.stringify(paused), now), paused);
});
test("stale or invalid playback checkpoints cannot override a fresh visit", () => {
  for (const value of [
    null,
    "broken JSON",
    JSON.stringify({ ...checkpoint, savedAt: now - 1_800_001 }),
    JSON.stringify({ ...checkpoint, savedAt: now + 60_001 }),
    JSON.stringify({ ...checkpoint, time: -1 }),
    JSON.stringify({ ...checkpoint, time: "42" }),
    JSON.stringify({ ...checkpoint, playing: undefined }),
    JSON.stringify({ ...checkpoint, src: "" }),
  ]) assert.equal(parsePlaybackCheckpoint(value, now), null);
});
