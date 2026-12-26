import "server-only";
import sharp from "sharp";
import { createSupabaseServiceClient } from "./supabase/service";
// Called only after verifying both the photo and album are public.
export async function thumbnail(path: string, size: 240 | 480 | 800 | 1600 = 800) {
  try {
    const { data } = await createSupabaseServiceClient()
      .storage.from("memories")
      .download(path);
    if (!data || data.size > 25 * 1024 * 1024) return null;
    const bytes = await sharp(await data.arrayBuffer(), {
      limitInputPixels: 64000000,
    })
      .rotate()
      .resize({
        width: size,
        height: size,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: size===1600?86:78 })
      .toBuffer();
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "private, max-age=120",
      },
    });
  } catch {
    return null;
  }
}
