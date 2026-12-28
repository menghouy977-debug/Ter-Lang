export type PlaybackCheckpoint = {
  src: string;
  time: number;
  playing: boolean;
  savedAt: number;
};

const MAX_AGE = 30 * 60 * 1000;

// A checkpoint is only for a current browser tab, not a persistent playlist.
export function parsePlaybackCheckpoint(raw: string | null, now = Date.now()): PlaybackCheckpoint | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const item = value as Partial<PlaybackCheckpoint>;
    if (
      typeof item.src !== "string" ||
      !item.src ||
      typeof item.time !== "number" ||
      !Number.isFinite(item.time) ||
      item.time < 0 ||
      typeof item.playing !== "boolean" ||
      typeof item.savedAt !== "number" ||
      !Number.isFinite(item.savedAt) ||
      item.savedAt > now + 60_000 ||
      now - item.savedAt > MAX_AGE
    ) return null;
    return { src: item.src, time: item.time, playing: item.playing, savedAt: item.savedAt };
  } catch {
    return null;
  }
}
