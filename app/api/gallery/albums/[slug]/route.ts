import { MORE_MEMORIES_ALBUM_SLUG } from "../../../../../lib/photos/destinations";
import {focusPoints} from "../../../../../lib/focus";
import {readFileData} from "../../../../../lib/privateData";
import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../../lib/supabase/service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (slug === MORE_MEMORIES_ALBUM_SLUG || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return NextResponse.json({ error: "Album not found." }, { status: 404 });
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Server-side photo delivery is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const supabase = createSupabaseServiceClient();
    const { data: album, error: albumError } = await supabase
      .from("memory_albums")
      .select("id, name, slug, description, cover_photo_id")
      .eq("slug", slug)
      .eq("visibility", "public")
      .maybeSingle();

    if (albumError) {
      console.error("Public album detail lookup failed.", albumError);
      return NextResponse.json(
        { error: "Unable to load this album." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }
    if (!album) {
      return NextResponse.json(
        { error: "Album not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    const photoQuery = supabase
      .from("memory_photos")
      .select("id, title, description, memory_date, category")
      .eq("album_id", album.id)
      .eq("status", "ready")
      .eq("visibility", "public")
      .order("memory_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    const [{data:photos,error:photoError},look,order,focus] = await Promise.all([
      photoQuery,
      readFileData("look-"+album.id+".json",null).catch(()=>null),
      readFileData<string[]>("order-"+album.id+".json",[]).catch(()=>[]),
      focusPoints(),
    ]);
    if (photoError) {
      console.error("Public album photos lookup failed.", photoError);
      return NextResponse.json(
        { error: "Unable to load this album." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    const rank=new Map(order.map((id,i)=>[id,i]))
    photos.sort((a,b)=>(rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity))
    return NextResponse.json(
      {
        album: {
          look,id: album.id,
          name: album.name,
          slug: album.slug,
          description: album.description,
          photos: photos.map((photo) => ({focus:focus[photo.id],
            ...photo,
            src: `/api/gallery/photos/${photo.id}/image`,
          })),
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Public album detail could not be initialized.", error);
    return NextResponse.json(
      { error: "Unable to load this album." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
