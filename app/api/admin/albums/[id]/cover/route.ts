import { getAdminContext } from "../../../../../../lib/supabase/admin";

const ALBUM_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!ALBUM_ID_PATTERN.test(id)) {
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

    const { data: album, error: albumError } = await admin.supabase
      .from("memory_albums")
      .select("cover_upload_id")
      .eq("id", id)
      .maybeSingle();
    if (albumError) {
      console.error("Admin album cover authorization lookup failed.", albumError);
      return new Response("Unable to authorize this cover.", {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      });
    }
    if (!album?.cover_upload_id) {
      return new Response("Not found", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const { data: cover, error: coverError } = await admin.supabase
      .from("memory_album_covers")
      .select("storage_path, content_type, file_size")
      .eq("id", album.cover_upload_id)
      .eq("album_id", id)
      .eq("status", "ready")
      .maybeSingle();
    if (coverError) {
      console.error("Admin album cover metadata lookup failed.", coverError);
      return new Response("Unable to load this cover.", {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      });
    }
    if (!cover) {
      return new Response("Not found", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const { data: file, error: downloadError } = await admin.supabase.storage
      .from("memories")
      .download(cover.storage_path);
    if (downloadError || !file) {
      if (downloadError) console.error("Admin album cover download failed.", downloadError);
      return new Response("Unable to load this cover.", {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      });
    }
    if (file.size !== cover.file_size) {
      console.error("Album cover size no longer matches verified metadata.", id);
      return new Response("Cover verification failed.", {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      });
    }

    return new Response(file.stream(), {
      headers: {
        "Content-Type": cover.content_type,
        "Content-Length": String(file.size),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (error) {
    console.error("Admin album cover preview failed.", error);
    return new Response("Unable to load this cover.", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
