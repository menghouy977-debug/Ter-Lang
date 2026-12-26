"use server";
import { logChange } from "../../lib/activity";
import { requireAdmin } from "../../lib/supabase/admin";
import { isPhotoId } from "../../lib/photos/validation";
import { validMemoryDate } from "../../lib/photos/dateSuggestion";
import { revalidatePath } from "next/cache";

export async function fillMissingDates(ids: string[], date: string) {
  const { supabase } = await requireAdmin();
  if (
    !Array.isArray(ids) ||
    !ids.length ||
    ids.length > 50 ||
    !ids.every(isPhotoId) ||
    !validMemoryDate(date)
  )
    return null;
  const { data, error } = await supabase
    .from("memory_photos")
    .update({ memory_date: date, updated_at: new Date().toISOString() })
    .in("id", ids)
    .eq("status", "ready")
    .is("memory_date", null)
    .select("id");
  if (error) return null;
  if (data.length)
    await logChange("Memory dates · " + data.length, {
      dates: { ids: data.map((p) => p.id), date },
    });
  revalidatePath("/admin/photos");
  revalidatePath("/admin/dashboard");
  return data.length;
}
