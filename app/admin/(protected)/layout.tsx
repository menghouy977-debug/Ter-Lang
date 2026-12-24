import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import AdminNavigation from "../AdminNavigation";
import { requireAdmin } from "../../../lib/supabase/admin";

export const instant = false;

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLayoutFallback />}>
      <AuthenticatedAdminLayout>{children}</AuthenticatedAdminLayout>
    </Suspense>
  );
}

async function AuthenticatedAdminLayout({ children }: { children: ReactNode }) {
  await connection();
  const { user } = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#100d12] text-[#f8f5f0]">
      <AdminNavigation email={user.email ?? ""} />
      {children}
    </div>
  );
}

function AdminLayoutFallback() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="min-h-screen bg-[#100d12] px-5 py-12 text-[#f8f5f0] sm:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="h-4 w-40 animate-pulse rounded bg-white/10" />
        <div className="mt-5 h-10 w-72 max-w-full animate-pulse rounded bg-white/10" />
        <div className="mt-10 h-40 rounded-2xl border border-white/10 bg-white/[0.03]" />
      </div>
    </div>
  );
}
