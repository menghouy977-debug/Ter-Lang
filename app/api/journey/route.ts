import { connection } from "next/server";
import { defaults, forVisitors } from "../../../lib/journey";
import { readFileData } from "../../../lib/privateData";
export async function GET() {
  await connection();
  const headers = { "Cache-Control": "no-store" };
  try {
    const v = await readFileData("journey.json", defaults);
    return Response.json(forVisitors(v), { headers });
  } catch {
    return Response.json(defaults, { headers, status: 503 });
  }
}
