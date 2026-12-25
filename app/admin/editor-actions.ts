"use server";
import { requireAdmin } from "../../lib/supabase/admin";
import { createSupabaseServiceClient } from "../../lib/supabase/service";
import { parseContent, portraits, type Content } from "../../lib/site";

export async function saveProfile(name: string, portrait: string) {
  const { supabase } = await requireAdmin();
  if (!name.trim() || name.length > 40 || !portraits.includes(portrait))
    return false;
  const { error } = await supabase.auth.updateUser({
    data: { display_name: name.trim(), portrait },
  });
  return !error;
}

export async function publishStory(input: Content) {
  await requireAdmin();
  try {
    const value = parseContent(input);
    const { storage } = createSupabaseServiceClient();
    const bucket = "our-memories-editor";
    const lookup = await storage.getBucket(bucket);
    if (lookup.error) {
      const created = await storage.createBucket(bucket, {
        public: false,
        fileSizeLimit: 262144,
        allowedMimeTypes: ["application/json"],
      });
      if (created.error) return false;
    } else if (lookup.data.public) return false;
    const { error } = await storage
      .from(bucket)
      .upload("published.json", JSON.stringify(value), {
        contentType: "application/json",
        cacheControl: "0",
        upsert: true,
      });
    return !error;
  } catch {
    return false;
  }
}
