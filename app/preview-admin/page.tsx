import DraftDemo from "./DraftDemo";
import FeatureDemo from "./FeatureDemo";
import AdminNavigation from "../admin/AdminNavigation";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import Dashboard from "../admin/(protected)/dashboard/AdminDashboardContent";
import Photos from "../admin/(protected)/photos/PhotoManagement";

type Props = { searchParams: Promise<{ photos?: string; features?: string }> };

export default function Preview(props: Props) {
  if (process.env.NODE_ENV !== "development" ||
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "http://127.0.0.1:45891" ||
    process.env.SUPABASE_SERVICE_ROLE_KEY !== "local-preview-only") notFound();
  return <Suspense fallback={null}><Fixture {...props} /></Suspense>;
}

async function Fixture({ searchParams }: Props) {
  await connection();
  const params = await searchParams;
  const showPhotos = params.photos === "1";
  const showFeatures = params.features === "1";
  const time = "2026-01-01T00:00:00Z";
  const album = {
    id: "demo", name: "Trips · ដំណើរកម្សាន្ត", slug: "trips", description: "Local preview",
    visibility: "public" as const, sort_order: 0, created_at: time, updated_at: time,
    cover_photo_id: null, cover_upload_id: null, photoCount: 2, coverPhotoTitle: null,
  };
  const photos = ["/images/trip.jpg", "/future/future3.jpg"].map((imageUrl, i) => ({
    id: "sample-" + i, imageUrl, album_id: album.id, created_by: "fixture", title: i ? "Our future" : "Golden hour",
    description: "Local preview", memory_date: "2025-07-14", category: "trip" as const,
    visibility: i ? "private" as const : "public" as const, content_type: "image/jpeg" as const,
    file_size: 2048, status: "ready" as const, created_at: time, updated_at: time,
  }));
  return <div className="min-h-screen bg-[#100d12] text-[#f8f5f0]">
    <AdminNavigation email="Local preview" preview/>
    <nav className="flex flex-wrap justify-center gap-5 px-4 text-sm">
      <DraftDemo/><strong>Read-only demo · សាកល្បង</strong>
      <Link href="/preview-admin">Dashboard</Link>
      <Link href="/preview-admin?photos=1">Photos</Link>
      <Link href="/preview-admin?features=1">Features</Link>
    </nav>
    {showFeatures ? <FeatureDemo/> : showPhotos ? <Photos photos={photos} albums={[album]} /> :
      <Dashboard albums={[album]} photos={photos} counts={{ total: 2, public: 1, private: 1 }}
        calendarYear={2026} festivalSchedules={[]} festivalCalendarError={null} />}
  </div>;
}