"use server";
import { randomBytes, createHash, timingSafeEqual, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { requireAdmin } from "../../lib/supabase/admin";
import { isPhotoId } from "../../lib/photos/validation";
import { readFileData, writeFileData } from "../../lib/privateData";
import { createSupabaseServiceClient } from "../../lib/supabase/service";
import { logChange } from "../../lib/activity";
const derive = promisify(scrypt);
type Invitation = {
  expires: number;
  tokenHash: string;
  proof: string;
  ids: string[];
};
const hash = (token: string) =>
  createHash("sha256").update(token).digest("hex");
const file = (id: string) => "invite-" + id + ".json";
export async function issue(id: string, pin: string | null) {
  const { supabase } = await requireAdmin();
  if (!isPhotoId(id)) throw Error();
  if (pin === null) {
    await writeFileData(file(id), null);
    await logChange("Invitation revoked");
    return "";
  }
  if (typeof pin !== "string" || !/^\d{6,10}$/.test(pin)) throw Error();
  const { error } = await supabase
    .from("memory_albums")
    .select("id")
    .eq("id", id)
    .eq("visibility", "private")
    .single();
  if (error) throw error;
  const { data, error: err } = await supabase
    .from("memory_photos")
    .select("id")
    .eq("album_id", id)
    .eq("visibility", "public")
    .eq("status", "ready")
    .limit(201);
  if (err || !data.length || data.length > 200) throw Error();
  const token = randomBytes(24).toString("hex");
  const proof = ((await derive(pin, token, 32)) as Buffer).toString("hex");
  await writeFileData(file(id), {
    expires: Date.now() + 7 * 86400000,
    tokenHash: hash(token),
    proof,
    ids: data.map((p) => p.id),
  });
  await logChange("Private album invitation created");
  return id + "." + token;
}
export async function unlock(code: string, pin: string) {
  if (
    typeof code !== "string" ||
    code.length !== 85 ||
    typeof pin !== "string" ||
    !/^\d{6,10}$/.test(pin)
  )
    return null;
  const [id, token] = code.split(".");
  if (!isPhotoId(id) || !/^[a-f0-9]{48}$/.test(token)) return null;
  const invite = await readFileData<Invitation | null>(file(id), null);
  if (
    !invite ||
    invite.expires <= Date.now() ||
    invite.tokenHash !== hash(token)
  )
    return null;
  const key = "tries-" + invite.tokenHash + ".json";
  const now = Date.now();
  const tries = (await readFileData<number[]>(key, [])).filter(
    (t) => t > now - 900000,
  );
  if (tries.length >= 5) return null;
  await writeFileData(key, [...tries, now]);
  if (
    !timingSafeEqual(
      (await derive(pin, token, 32)) as Buffer,
      Buffer.from(invite.proof, "hex"),
    )
  )
    return null;
  await writeFileData(key, []);
  const db = createSupabaseServiceClient();
  const { data: album } = await db
    .from("memory_albums")
    .select("name")
    .eq("id", id)
    .eq("visibility", "private")
    .single();
  if (!album) return null;
  const { data } = await db
    .from("memory_photos")
    .select("id,title,storage_path")
    .eq("album_id", id)
    .eq("visibility", "public")
    .eq("status", "ready")
    .in("id", invite.ids)
    .order("memory_date");
  if (!data?.length) return null;
  const { data: urls } = await db.storage.from("memories").createSignedUrls(
    data.map((p) => p.storage_path),
    600,
  );
  if (!urls) return null;
  return {
    name: album.name,
    photos: data.flatMap((p, i) =>
      urls[i]?.signedUrl
        ? [{ src: urls[i].signedUrl, alt: p.title, unoptimized: true }]
        : [],
    ),
  };
}
