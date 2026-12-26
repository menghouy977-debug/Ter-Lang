import { audioFiles } from "../../../../lib/audioStorage";
import { readFileData } from "../../../../lib/privateData";
import { original, parseContent } from "../../../../lib/site";
import { tracks } from "../../../data/tracks";
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const denied = () =>
    new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  try {
    if (!/^[a-f0-9-]{36}$/.test(id)) return denied();
    const content = parseContent(
      await readFileData("published.json", original),
    );
    if (
      !content.music.some((i) => content.uploads[i - tracks.length]?.id === id)
    )
      return denied();
    const { data } = await (
      await audioFiles()
    ).createSignedUrl(id + ".mp3", 3600);
    if (!data) return denied();
    return new Response(null, {
      status: 307,
      headers: {
        Location: data.signedUrl,
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch {
    return denied();
  }
}
