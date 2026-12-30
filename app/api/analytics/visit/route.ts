import { createSupabaseServiceClient } from "../../../../lib/supabase/service";
import { DEVICES, isPublicPath, isRobot, isSameOrigin } from "../../../../lib/analytics/metrics";
import { getAdminContext } from "../../../../lib/supabase/admin";
import { cookies } from "next/headers";

const empty = (status = 204) => new Response(null, {status, headers:{"Cache-Control":"no-store"}});
export async function POST(request: Request) {
  if (!isSameOrigin(request) ||
      !request.headers.get("content-type")?.startsWith("application/json") ||
      Number(request.headers.get("content-length") ?? "0") > 512) return empty(400);
  if (request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1" ||
      isRobot(request.headers.get("user-agent") ?? "")) return empty();
  try {
    const text = await request.text();
    if (text.length > 512) return empty(400);
    const value = JSON.parse(text);
    if (!value || !isPublicPath(value.path) || !DEVICES.includes(value.device) ||
        typeof value.visit !== "boolean") return empty(400);
    // Verify only requests that have an auth cookie. Signed-in owner visits are excluded.
    if ((await cookies()).getAll().some(c => /^sb-.+-auth-token(?:\.\d+)?$/.test(c.name))) {
      if (await getAdminContext()) return empty();
    }
    const { data, error } = await createSupabaseServiceClient().rpc("record_site_analytics", {
      p_device:value.device,p_visit:value.visit
    });
    if (error) return empty(503);
    return empty(data ? 202 : 204);
  } catch { return empty(400); }
}
