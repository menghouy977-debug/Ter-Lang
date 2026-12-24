import { Suspense } from "react";
import { connection } from "next/server";
import { listAlbumOptions } from "../../../../lib/albums/admin";
import { listAdminPhotos } from "../../../../lib/photos/admin";
import PhotoManagement from "./PhotoManagement";

export const instant = false;

export default function AdminPhotosPage() {
  return (
    <Suspense fallback={<PhotoManagementFallback />}>
      <AdminPhotosContent />
    </Suspense>
  );
}

async function AdminPhotosContent() {
  await connection();
  const [photos, albums] = await Promise.all([
    listAdminPhotos(),
    listAlbumOptions(),
  ]);
  return <PhotoManagement photos={photos} albums={albums} />;
}

function PhotoManagementFallback() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="px-5 py-10 sm:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="h-4 w-44 animate-pulse rounded bg-white/10" />
        <div className="mt-4 h-10 w-80 max-w-full animate-pulse rounded bg-white/10" />
        <div className="mt-8 h-64 rounded-[1.75rem] border border-white/10 bg-white/[0.03]" />
      </div>
    </main>
  );
}
