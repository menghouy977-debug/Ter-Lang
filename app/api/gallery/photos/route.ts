import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../lib/supabase/service";

export async function GET() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Server-side photo delivery is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const supabase = createSupabaseServiceClient();
    const { data: albums, error: albumError } = await supabase
      .from("memory_albums")
      .select("id, name, slug")
      .eq("visibility", "public");
    if (albumError) {
      console.error("Public gallery album visibility lookup failed.", albumError);
      return NextResponse.json(
        { error: "Unable to load published photos." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }
    if (albums.length === 0) {
      return NextResponse.json({ photos: [] }, { headers: { "Cache-Control": "no-store" } });
    }

    const { data, error } = await supabase
      .from("memory_photos")
      .select("id, title, description, memory_date, category, album_id")
      .eq("status", "ready")
      .eq("visibility", "public")
      .in("album_id", albums.map((album) => album.id))
      .order("memory_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Public gallery metadata query failed.", error);
      return NextResponse.json(
        { error: "Unable to load published photos." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      {
        photos: data.map((photo) => ({
          id: photo.id,
          title: photo.title,
          description: photo.description,
          memoryDate: photo.memory_date,
          category: photo.category,
          albumId: photo.album_id,
          albumSlug: albums.find((album) => album.id === photo.album_id)?.slug ?? null,
          src: `/api/gallery/photos/${photo.id}/image`,
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Public gallery could not be initialized.", error);
    return NextResponse.json(
      { error: "Unable to load published photos." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
