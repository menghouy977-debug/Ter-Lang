import { connection } from "next/server";
import { getCambodiaDate } from "../../../config/festivalThemes";
import { readFileData } from "../../../lib/privateData";
import { released, type Letter } from "../../../lib/library";
export async function GET() {
  await connection();
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const today = getCambodiaDate(new Date());
    const entries = await readFileData<Letter[]>("letters.json", []);
    return Response.json(released(entries, today), { headers });
  } catch {
    return Response.json([], { headers, status: 503 });
  }
}
