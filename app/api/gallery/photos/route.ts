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
    const { data, error } = await supabase
      .from("memory_photos")
      .select("id, title, description, memory_date, category")
      .eq("status", "ready")
      .eq("visibility", "public")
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
