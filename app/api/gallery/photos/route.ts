import {focusPoints} from "../../../../lib/focus";
import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../lib/supabase/service";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const category = params.get("category");
  const day = params.get("day");
  const offset = Number(params.get("offset") || 0);
  if (
    (day && !/^\d{4}-\d{2}-\d{2}$/.test(day)) ||
    !Number.isSafeInteger(offset) ||
    offset < 0 ||
    (category && !["trip", "graduation", "future", "other"].includes(category))
  )
    return NextResponse.json({ error: "Invalid filter" }, { status: 400 });
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Server-side photo delivery is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const supabase = createSupabaseServiceClient();
    const focusPromise = focusPoints();
    const { data: albums, error: albumError } = await supabase
      .from("memory_albums")
      .select("id, name, slug")
      .eq("visibility", "public");
    if (albumError) {
      console.error(
        "Public gallery album visibility lookup failed.",
        albumError,
      );
      return NextResponse.json(
        { error: "Unable to load published photos." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }
    if (albums.length === 0) {
      return NextResponse.json(
        { photos: [] },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    let query = supabase
      .from("memory_photos")
      .select("id, title, description, memory_date, category, album_id")
      .eq("status", "ready")
      .eq("visibility", "public")
      .in(
        "album_id",
        albums.map((album) => album.id),
      )
      .order("memory_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .order("id");
    if (category)
      query = query.eq(
        "category",
        category as import("../../../../lib/supabase/database.types").PhotoCategory,
      );
    if (day) {
      const dates = Array.from(
        { length: 125 },
        (_, i) => Number(day.slice(0, 4)) - i - 1 + day.slice(4),
      ).filter((d) => {
        const v = new Date(d);
        return (
          Number.isFinite(v.valueOf()) && v.toISOString().slice(0, 10) === d
        );
      });
      if (!dates.length) return NextResponse.json({ photos: [] });
      query = query.in("memory_date", dates);
    }
    const { data, error } = await query.range(
      offset,
      day ? offset + 19 : offset + 99,
    );

    if (error) {
      console.error("Public gallery metadata query failed.", error);
      return NextResponse.json(
        { error: "Unable to load published photos." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    const focus=await focusPromise;
    return NextResponse.json(
      {
        more: data.length === (day ? 20 : 100),
        photos: data.map((photo) => ({focus:focus[photo.id],
          id: photo.id,
          title: photo.title,
          description: photo.description,
          memoryDate: photo.memory_date,
          category: photo.category,
          albumId: photo.album_id,
          albumName: albums.find((a) => a.id === photo.album_id)?.name,
          albumSlug:
            albums.find((album) => album.id === photo.album_id)?.slug ?? null,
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
