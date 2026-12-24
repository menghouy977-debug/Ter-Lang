import { getAdminContext } from "../../../../../../lib/supabase/admin";

const PHOTO_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!PHOTO_ID_PATTERN.test(id)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const admin = await getAdminContext();
    if (!admin) {
      return new Response("Not found", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const { data: photo, error: lookupError } = await admin.supabase
      .from("memory_photos")
      .select("storage_path, content_type, file_size")
      .eq("id", id)
      .eq("status", "ready")
      .maybeSingle();
    if (lookupError) {
      console.error("Admin photo authorization lookup failed.", lookupError);
      return new Response("Unable to authorize this photo.", {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      });
    }
    if (!photo) {
      return new Response("Not found", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const { data: file, error: downloadError } = await admin.supabase.storage
      .from("memories")
      .download(photo.storage_path);
    if (downloadError || !file) {
      if (downloadError) console.error("Admin photo download failed.", downloadError);
      return new Response("Unable to load this photo.", {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      });
    }
    if (file.size !== photo.file_size) {
      console.error("Admin photo size no longer matches its verified metadata.", id);
      return new Response("Photo verification failed.", {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      });
    }

    return new Response(file.stream(), {
      headers: {
        "Content-Type": photo.content_type,
        "Content-Length": String(file.size),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (error) {
    console.error("Admin photo preview failed.", error);
    return new Response("Unable to load this photo.", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
