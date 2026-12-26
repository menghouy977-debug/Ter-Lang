import {thumbnail} from "../../../../../../lib/thumbnail";
import { createSupabaseServiceClient } from "../../../../../../lib/supabase/service";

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
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return new Response("Photo delivery is not configured.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  try {
    const supabase = createSupabaseServiceClient();
    const { data: photo, error } = await supabase
      .from("memory_photos")
      .select("storage_path, album_id")
      .eq("id", id)
      .eq("status", "ready")
      .eq("visibility", "public")
      .maybeSingle();

    if (error) {
      console.error("Public photo authorization lookup failed.", error);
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

    const { data: album, error: albumError } = await supabase
      .from("memory_albums")
      .select("id")
      .eq("id", photo.album_id)
      .eq("visibility", "public")
      .maybeSingle();
    if (albumError) {
      console.error("Public album authorization lookup failed.", albumError);
      return new Response("Unable to authorize this photo.", {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      });
    }
    if (!album) {
      return new Response("Not found", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    if(new URL(_request.url).searchParams.get("thumb")==="1"){
      const width=new URL(_request.url).searchParams.get("w");const small=await thumbnail(photo.storage_path,width==="1600"?1600:width==="240"?240:width==="480"?480:800)
      if(small)return small
    }
    const { data: signed, error: signingError } = await supabase.storage
      .from("memories")
      .createSignedUrl(photo.storage_path, 5 * 60);
    if (signingError) {
      console.error("Could not create authorized public photo URL.", signingError);
      return new Response("Unable to deliver this photo.", {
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
    console.error("Public photo delivery failed.", error);
    return new Response("Unable to deliver this photo.", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
