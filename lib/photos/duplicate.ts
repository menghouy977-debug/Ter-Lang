export async function duplicateTitle(
  file: Blob,
  queued: { file: Blob; title: string }[],
  photos: { file_size: number; imageUrl: string | null; title: string }[],
) {
  let source: Uint8Array | undefined;
  async function matches(other: Blob) {
    if (other.size !== file.size) return false;
    source ??= new Uint8Array(await file.arrayBuffer());
    const bytes = new Uint8Array(await other.arrayBuffer());
    for (let i = 0; i < bytes.length; i++)
      if (bytes[i] !== source[i]) return false;
    return true;
  }
  for (const d of queued) if (await matches(d.file)) return d.title;
  for (const p of photos) {
    if (!p.imageUrl || p.file_size !== file.size) continue;
    const response = await fetch(p.imageUrl, { cache: "no-store" });
    if (
      !response.ok ||
      !response.headers.get("content-type")?.startsWith("image/")
    )
      throw Error();
    if (await matches(await response.blob())) return p.title;
  }
  return null;
}
