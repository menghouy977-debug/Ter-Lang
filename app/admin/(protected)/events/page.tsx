import { connection } from "next/server";
import { isMoreMemoriesAlbum } from "../../../../lib/photos/destinations";
import { requireAdmin } from "../../../../lib/supabase/admin";
import { listAlbumOptions } from "../../../../lib/albums/admin";
import { readEvents } from "../../../../lib/albums/eventStore";
import { restrictEvents } from "../../../../lib/albums/events";
import Organizer from "./Organizer";
export const instant = false;
export default async function GalleryOrganizer() {
  // Wait for a real request before Supabase evaluates the session clock.
  await connection();
  await requireAdmin();
  const [albums, events] = await Promise.all([
    listAlbumOptions(),
    readEvents().catch(() => null),
  ]);
  if (!events)
    return (
      <p role="alert" className="p-10">
        Could not load events. Please refresh. · មិនអាចផ្ទុកព្រឹត្តិការណ៍បានទេ។
      </p>
    );
  const photoAlbums=albums.filter(album=>!isMoreMemoriesAlbum(album));
  return <Organizer initial={restrictEvents(events, photoAlbums)} albums={photoAlbums} />;
}
