import {thumbnail} from "../../../../../../lib/thumbnail";
import { createSupabaseServiceClient } from "../../../../../../lib/supabase/service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return new Response("Not found", { status: 404 });
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return new Response("Cover delivery is not configured.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  try {
    const supabase = createSupabaseServiceClient();
    const { data: album, error: albumError } = await supabase
      .from("memory_albums")
      .select("id, cover_upload_id")
      .eq("slug", slug)
      .eq("visibility", "public")
      .maybeSingle();
    if (albumError) {
      console.error("Public album cover authorization lookup failed.", albumError);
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

    const { data: cover, error: coverError } = await supabase
      .from("memory_album_covers")
      .select("storage_path")
      .eq("id", album.cover_upload_id)
      .eq("album_id", album.id)
      .eq("status", "ready")
      .maybeSingle();
    if (coverError) {
      console.error("Public album cover lookup failed.", coverError);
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

    if(new URL(_request.url).searchParams.get("thumb")==="1"){
      const small=await thumbnail(cover.storage_path)
      if(small)return small
    }
    const { data: signed, error: signingError } = await supabase.storage
      .from("memories")
      .createSignedUrl(cover.storage_path, 5 * 60);
    if (signingError) {
      console.error("Could not create authorized public album cover URL.", signingError);
      return new Response("Unable to deliver this cover.", {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      });
    }

    return new Response(null, {
      status: 307,
      headers: {
        Location: signed.signedUrl,
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (error) {
    console.error("Public album cover delivery failed.", error);
    return new Response("Unable to deliver this cover.", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
