import {readFileData} from "../../../../lib/privateData";import {focusPoints} from "../../../../lib/focus";
import { readEvents } from "../../../../lib/albums/eventStore";
import { restrictEvents } from "../../../../lib/albums/events";
import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../lib/supabase/service";
import { isMoreMemoriesAlbum } from "../../../../lib/photos/destinations";

export async function GET() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Server-side photo delivery is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const supabase = createSupabaseServiceClient();
    const { data: publicAlbums, error: albumError } = await supabase
      .from("memory_albums")
      .select(
        "id, name, slug, description, cover_photo_id, cover_upload_id, sort_order",
      )
      .eq("visibility", "public")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (albumError) {
      console.error("Public album query failed.", albumError);
      return NextResponse.json(
        { error: "Unable to load public albums." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    const albums = publicAlbums.filter((album) => !isMoreMemoriesAlbum(album));
    if (albums.length === 0) {
      return NextResponse.json(
        { albums: [] },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const layout = readEvents().catch(() => []);
    const photoQuery = supabase
      .from("memory_photos")
      .select("id, album_id, title")
      .eq("status", "ready")
      .eq("visibility", "public")
      .in(
        "album_id",
        albums.map((album) => album.id),
      )
      .order("created_at", { ascending: false })
      .order("id");

    const coverIds = albums.flatMap((album) =>
      album.cover_upload_id ? [album.cover_upload_id] : [],
    );
    const coverQuery = supabase
      .from("memory_album_covers")
      .select("id, album_id, status")
      .in("id", coverIds)
      .eq("status", "ready");
    const [{data:photos,error:photoError},{data:uploadedCovers,error:coverError},places,points] = await Promise.all([
      photoQuery, coverQuery,
      readFileData<Record<string,[number,number]>>("places.json",{}).catch(()=>null),
      focusPoints(),
    ]);
    if (photoError) {
      console.error("Public album photo counts query failed.", photoError);
      return NextResponse.json(
        { error: "Unable to load public albums." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (coverError) {
      console.error("Public album covers query failed.", coverError);
      return NextResponse.json(
        { error: "Unable to load public albums." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    const photoById = new Map(photos.map((photo) => [photo.id, photo]));
    const coverById = new Map(uploadedCovers.map((cover) => [cover.id, cover]));
    const newest = new Map<string, (typeof photos)[number]>();
    const photoCounts = new Map<string, number>();
    for (const photo of photos) {
      if (!newest.has(photo.album_id)) newest.set(photo.album_id, photo);
      photoCounts.set(
        photo.album_id,
        (photoCounts.get(photo.album_id) ?? 0) + 1,
      );
    }

    return NextResponse.json(
      {
        events: restrictEvents(await layout, albums).filter(
          (e) => e.albums.length > 0,
        ),
        albums: albums.map((album) => {
          const coverCandidate = album.cover_photo_id
            ? photoById.get(album.cover_photo_id)
            : undefined;
          const cover =
            coverCandidate?.album_id === album.id
              ? coverCandidate
              : newest.get(album.id);
          const uploadedCover = album.cover_upload_id
            ? coverById.get(album.cover_upload_id)
            : undefined;
          return {
            point:places?.[album.id],id: album.id,
            name: album.name,
            slug: album.slug,
            description: album.description,
            photoCount: photoCounts.get(album.id) ?? 0,
            cover:
              uploadedCover?.album_id === album.id
                ? {
                    src: `/api/gallery/albums/${encodeURIComponent(album.slug)}/cover`,
                    alt: album.name,
                  }
                : cover
                  ? {
                      focus:points[cover.id],src: `/api/gallery/photos/${cover.id}/image`,
                      alt: cover.title,
                    }
                  : null,
          };
        }),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Public albums could not be initialized.", error);
    return NextResponse.json(
      { error: "Unable to load public albums." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
