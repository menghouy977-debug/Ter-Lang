import { getAdminPhotoCounts } from "../../../../lib/photos/admin";
import { listAdminAlbums } from "../../../../lib/albums/admin";
import AdminDashboardContent from "./AdminDashboardContent";

export const instant = false;

export default async function AdminDashboardPage() {
  const [counts, albumData] = await Promise.all([
    getAdminPhotoCounts(),
    listAdminAlbums(),
  ]);
  return (
    <AdminDashboardContent
      counts={counts}
      albums={albumData.albums}
      photos={albumData.photos}
    />
  );
}
