"use server";
import { requireAdmin } from "../../lib/supabase/admin";
import { history, logChange, version } from "../../lib/activity";
import { readFileData, writeFileData } from "../../lib/privateData";
import { revalidatePath } from "next/cache";
export async function recentChanges() {
  await requireAdmin();
  return (await history()).map(
    ({ id, at, action, file, dates, albumOrder }) => ({
      id,
      at,
      action,
      undo: !!file || !!dates || !!albumOrder,
    }),
  );
}
export async function undoChange(id: string) {
  const { supabase } = await requireAdmin();
  const entry = (await history()).find((v) => v.id === id);
  if (!entry) return false;
  if (entry.file) {
    const file = entry.file;
    if (
      !/^(published|gallery-events|journey|places|look-[0-9a-f-]{36}|order-[0-9a-f-]{36}|calendar-overrides)\.json$/.test(
        file,
      )
    )
      return false;
    const current = await readFileData(file, null);
    if (!current || version(current) !== entry.version) return false;
    await writeFileData(file, entry.before);
    await logChange(
      "Restored previous version",
      { file, before: current, version: version(entry.before) },
      id,
    );
  } else if (entry.albumOrder) {
    const { data } = await supabase
      .from("memory_albums")
      .select("id")
      .order("sort_order")
      .order("created_at");
    const current = data?.map((a) => a.id);
    if (!current || version(current) !== entry.version) return false;
    const { error } = await supabase.rpc("admin_reorder_memory_albums", {
      album_ids: entry.albumOrder,
    });
    if (error) return false;
    await logChange(
      "Restored album order",
      { albumOrder: current, version: version(entry.albumOrder) },
      id,
    );
  } else if (entry.dates) {
    const { ids, date } = entry.dates;
    const { data, error } = await supabase
      .from("memory_photos")
      .update({ memory_date: null, updated_at: new Date().toISOString() })
      .in("id", ids)
      .eq("status","ready").eq("memory_date", date)
      .select("id");
    if (error || !data.length) return false;
    await logChange("Cleared matching dates · " + data.length, {}, id);
  } else return false;
  revalidatePath("/", "layout");
  return true;
}
