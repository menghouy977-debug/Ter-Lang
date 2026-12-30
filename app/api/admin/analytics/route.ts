import { getAdminContext } from "../../../../lib/supabase/admin";
import { createSupabaseServiceClient } from "../../../../lib/supabase/service";
import { isPeriod, isSameOrigin } from "../../../../lib/analytics/metrics";
import { connection } from "next/server";

const respond = (value: unknown, status=200) => Response.json(value,{status,headers:{"Cache-Control":"private, no-store"}});
async function authorized() { return !!(await getAdminContext().catch(()=>null)); }
export async function GET(request: Request) {
  await connection();
  if (!await authorized()) return respond({error:"Unauthorized"},401);
  const days = new URL(request.url).searchParams.get("days") ?? "7";
  if (!isPeriod(days)) return respond({error:"Invalid period"},400);
  try {
    const {data,error} = await createSupabaseServiceClient().rpc("site_analytics_summary",{p_days:Number(days)});
    if (error || !data) return respond({error:"Analytics is not configured or temporarily unavailable."},503);
    return respond(data);
  } catch { return respond({error:"Analytics temporarily unavailable."},503); }
}
export async function PATCH(request: Request) {
  if (!isSameOrigin(request) ||
      !request.headers.get("content-type")?.startsWith("application/json")) return respond({error:"Invalid request"},400);
  if (!await authorized()) return respond({error:"Unauthorized"},401);
  try {
    const text = await request.text();
    if (text.length > 128) return respond({error:"Invalid request"},400);
    const value=JSON.parse(text);
    if (!value || typeof value.enabled !== "boolean") return respond({error:"Invalid setting"},400);
    const {data,error} = await createSupabaseServiceClient().rpc("set_site_analytics_enabled",{p_enabled:value.enabled});
    if (error || typeof data!=="boolean") return respond({error:"Unable to update analytics."},503);
    return respond({enabled:data});
  } catch { return respond({error:"Unable to update analytics."},503); }
}
