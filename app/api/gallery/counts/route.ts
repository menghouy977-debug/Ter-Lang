import { connection, NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../lib/supabase/service";
import { isMoreMemoriesAlbum } from "../../../../lib/photos/destinations";

export async function GET() {
  await connection();
  const headers = { "Cache-Control": "no-store" };
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Public gallery counts are not configured." },
      { status: 503, headers },
    );
  }

  try {
    const supabase = createSupabaseServiceClient();
    const { data: albums, count: albumCount, error: albumError } = await supabase
      .from("memory_albums")
      .select("id, slug", { count: "exact" })
      .eq("visibility", "public");

    if (albumError) {
      console.error("Public gallery album counts query failed.", albumError);
      return NextResponse.json(
        { error: "Unable to load public gallery counts." },
        { status: 500, headers },
      );
    }

    const feedCount = albums.filter((album) => isMoreMemoriesAlbum(album)).length;
    let photoCount = 0;
    if (albums.length > 0) {
      const { count, error: photoError } = await supabase
        .from("memory_photos")
        .select("id", { count: "exact", head: true })
        .eq("visibility", "public")
        .eq("status", "ready")
        .in("album_id", albums.map((album) => album.id));

      if (photoError) {
        console.error("Public gallery photo counts query failed.", photoError);
        return NextResponse.json(
          { error: "Unable to load public gallery counts." },
          { status: 500, headers },
        );
      }
      photoCount = count ?? 0;
    }

    return NextResponse.json(
      { albums: Math.max(0, (albumCount ?? 0) - feedCount), photos: photoCount },
      { headers },
    );
  } catch (error) {
    console.error("Public gallery counts could not be initialized.", error);
    return NextResponse.json(
      { error: "Unable to load public gallery counts." },
      { status: 500, headers },
    );
  }
}
