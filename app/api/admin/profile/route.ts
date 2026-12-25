import { getAdminContext } from "../../../../lib/supabase/admin";
import { connection } from "next/server";
export async function GET() {
  await connection();
  const admin = await getAdminContext().catch(() => null);
  return Response.json(
    admin
      ? {
          name: String(admin.user.user_metadata.display_name || "Admin").slice(
            0,
            40,
          ),
          avatar: admin.user.user_metadata.portrait,
        }
      : null,
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
