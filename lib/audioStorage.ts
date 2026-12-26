import "server-only";
import { createSupabaseServiceClient } from "./supabase/service";
export const audioBucket = "our-memories-audio";
export const maxAudio = 20 * 1024 * 1024;
export async function audioFiles(create = false) {
  const storage = createSupabaseServiceClient().storage;
  const bucket = await storage.getBucket(audioBucket);
  if (bucket.error && create) {
    const result = await storage.createBucket(audioBucket, {
      public: false,
      fileSizeLimit: maxAudio,
      allowedMimeTypes: ["audio/mpeg"],
    });
    if (result.error) throw result.error;
  } else if (bucket.error || bucket.data.public) throw Error();
  return storage.from(audioBucket);
}
export async function validateMp3(id: string) {
  if (!/^[a-f0-9-]{36}$/.test(id)) return false;
  const { data } = await (await audioFiles()).download(id + ".mp3");
  if (!data || data.size > maxAudio || data.size < 128) return false;
  const header = new Uint8Array(await data.slice(0, 10).arrayBuffer());
  let offset = 0;
  if (header[0] === 73 && header[1] === 68 && header[2] === 51) {
    if (header.slice(6).some((n) => n > 127)) return false;
    offset = 10 + header.slice(6).reduce((size, v) => size * 128 + v, 0);
  }
  const frame = new Uint8Array(
    await data.slice(offset, offset + 4).arrayBuffer(),
  );
  return (
    frame.length === 4 &&
    frame[0] === 255 &&
    (frame[1] & 230) === 226 &&
    (frame[1] & 24) !== 8 &&
    (frame[2] & 12) !== 12 &&
    (frame[2] & 240) !== 240
  );
}
