import { connection } from "next/server";
import { createSupabaseServiceClient } from "../../../lib/supabase/service";
import { original, parseContent, publicContent } from "../../../lib/site";

export async function GET() {
  await connection();
  try {
    const storage = createSupabaseServiceClient().storage;
    const buckets = await storage.listBuckets({
      search: "our-memories-editor",
    });
    if (buckets.error) throw buckets.error;
    if (!buckets.data.some((b) => b.id === "our-memories-editor"))
      return Response.json(original);
    const { data, error } = await storage
      .from("our-memories-editor")
      .download("published.json");
    if (error) {
      const files = await storage
        .from("our-memories-editor")
        .list("", { search: "published.json" });
      if (files.error || files.data.length) throw error;
    }
    return Response.json(
      data
        ? publicContent(parseContent(JSON.parse(await data.text())))
        : original,
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(original, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
