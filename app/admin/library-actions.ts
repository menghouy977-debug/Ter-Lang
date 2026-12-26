"use server";
import { requireAdmin } from "../../lib/supabase/admin";
import { readFileData, writeFileData } from "../../lib/privateData";
import { isPhotoId } from "../../lib/photos/validation";
import { createSupabaseServiceClient } from "../../lib/supabase/service";
import { logChange, publishFile } from "../../lib/activity";
import { validDay, type Letter } from "../../lib/library";
export type Look = { color: string; icon: string; layout: string };
export async function letters() {
  await requireAdmin();
  return readFileData<Letter[]>("letters.json", []);
}
export async function changeLetter(
  day: string,
  en: string,
  km: string,
  remove: boolean,
) {
  const list = await letters();
  if (
    !validDay(day) ||
    typeof en !== "string" ||
    typeof km !== "string" ||
    en.length > 1500 ||
    km.length > 1500
  )
    throw Error("Invalid letter");
  const result = list.filter((l) => l.day !== day);
  if (!remove) {
    if ((!en.trim() && !km.trim()) || result.length >= 20)
      throw Error("Invalid letter");
    result.push({ day, en: en.trim(), km: km.trim() });
  }
  result.sort((a, b) => b.day.localeCompare(a.day));
  await writeFileData("letters.json", result);
  await logChange(remove ? "Scheduled letter removed" : "Letter scheduled");
  return result;
}
export async function albumStyle(id: string, look?: Look) {
  const { supabase } = await requireAdmin();
  if (!isPhotoId(id)) throw Error("Invalid album");
  const file = "look-" + id + ".json";
  if (!look)
    return readFileData(file, {
      color: "#d9a09b",
      icon: "",
      layout: "classic",
    });
  if (
    !/^#[a-f0-9]{6}$/i.test(look.color) ||
    !["", "♡", "🌸", "✨", "🏝️", "💍", "🪷"].includes(look.icon) ||
    !["classic", "compact", "large"].includes(look.layout)
  )
    throw Error("Invalid style");
  const { error } = await supabase
    .from("memory_albums")
    .select("id")
    .eq("id", id)
    .single();
  if (error) throw error;
  const value = { color: look.color, icon: look.icon, layout: look.layout };
  await publishFile(
    file,
    value,
    { color: "#d9a09b", icon: "", layout: "classic" },
    "Album appearance changed",
  );
  return value;
}
export async function auditLibrary() {
  await requireAdmin();
  const client = createSupabaseServiceClient();
  const files = new Map<string, number>();
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await client.storage
      .from("memories")
      .list("admin", {
        limit: 500,
        offset,
        sortBy: { column: "name", order: "asc" },
      });
    if (error) throw error;
    for (const f of data)
      files.set("admin/" + f.name, Number(f.metadata?.size || 0));
    if (data.length < 500) break;
  }
  const issues: string[] = [];
  let count = 0;
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await client
      .from("memory_photos")
      .select("title,storage_path,file_size,status")
      .order("id")
      .range(offset, offset + 499);
    if (error) throw error;
    for (const p of data)
      if (p.status === "ready") {
        count++;
        if (files.get(p.storage_path) !== p.file_size) issues.push(p.title);
      }
    if (data.length < 500) break;
  }
  return {
    count,
    issues,
    mb: ([...files.values()].reduce((a, b) => a + b, 0) / 1048576).toFixed(1),
  };
}

type Point = [number, number];
export async function setFocus(id: string, x: number, y: number) {
  const { supabase } = await requireAdmin();
  if (
    !isPhotoId(id) ||
    ![x, y].every((v) => Number.isInteger(v) && v >= 0 && v <= 100)
  )
    throw Error();
  const { error } = await supabase
    .from("memory_photos")
    .select("id")
    .eq("id", id)
    .eq("status", "ready")
    .single();
  if (error) throw error;
  const all = await readFileData<Record<string, Point>>("focus.json", {});
  all[id] = [x, y];
  await writeFileData("focus.json", all);
  await logChange("Photo framing updated");
}
export async function place(id: string, point?: Point | null) {
  const { supabase } = await requireAdmin();
  if (!isPhotoId(id)) throw Error();
  const all = await readFileData<Record<string, Point>>("places.json", {});
  if (point === undefined) return all[id] ?? null;
  if (point === null) delete all[id];
  else {
    const { error } = await supabase
      .from("memory_albums")
      .select("id")
      .eq("id", id)
      .eq("visibility", "public")
      .single();
    if (
      error ||
      !Number.isFinite(point[0]) ||
      !Number.isFinite(point[1]) ||
      Math.abs(point[0]) > 90 ||
      Math.abs(point[1]) > 180
    )
      throw Error();
    all[id] = [Number(point[0].toFixed(2)), Number(point[1].toFixed(2))];
  }
  await publishFile("places.json", all, {}, "Travel map edited");
  return all[id] ?? null;
}
