import { Suspense } from "react";
import AlbumViewer from "./AlbumViewer";

export default function PublicAlbumPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#100d12] px-5 pb-20 pt-32 text-[#f8f5f0] sm:px-8">
          <div className="mx-auto max-w-7xl animate-pulse">
            <div className="h-4 w-40 rounded bg-white/10" />
            <div className="mt-5 h-12 w-80 max-w-full rounded bg-white/10" />
            <div className="mt-10 h-72 rounded-3xl bg-white/[0.04]" />
          </div>
        </main>
      }
    >
      <AlbumViewer />
    </Suspense>
  );
}
