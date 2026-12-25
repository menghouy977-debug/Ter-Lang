import "server-only";
import { createSupabaseServiceClient } from "./supabase/service";

const bucket = "our-memories-editor";

export async function readFileData<T>(file: string, initial: T): Promise<T> {
  const { storage } = createSupabaseServiceClient();
  const buckets = await storage.listBuckets({ search: bucket });
  if (buckets.error) throw buckets.error;
  const existing = buckets.data.find((b) => b.id === bucket);
  if (!existing) return initial;
  if (existing.public) throw Error("Expected private storage");
  const { data, error } = await storage.from(bucket).download(file);
  if (error) {
    const list = await storage.from(bucket).list("", { search: file });
    if (list.error || list.data.some((item) => item.name === file)) throw error;
    return initial;
  }
  return JSON.parse(await data.text());
}
export async function writeFileData(file: string, events: unknown) {
  const { storage } = createSupabaseServiceClient();
  const lookup = await storage.getBucket(bucket);
  if (lookup.error) {
    const result = await storage.createBucket(bucket, {
      public: false,
      fileSizeLimit: 262144,
      allowedMimeTypes: ["application/json"],
    });
    if (result.error) throw result.error;
  } else if (lookup.data.public) throw Error("Expected private storage");
  const result = await storage
    .from(bucket)
    .upload(file, JSON.stringify(events), {
      contentType: "application/json",
      cacheControl: "0",
      upsert: true,
    });
  if (result.error) throw result.error;
}
