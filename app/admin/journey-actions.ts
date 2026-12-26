"use server";
import { requireAdmin } from "../../lib/supabase/admin";
import { publishFile } from "../../lib/activity";
import { readFileData } from "../../lib/privateData";
import { defaults, type Journey } from "../../lib/journey";
import { validDay } from "../../lib/library";
import { isPhotoId } from "../../lib/photos/validation";
export async function loadJourney() {
  await requireAdmin();
  return readFileData("journey.json", defaults);
}
export async function publishJourney(v: Journey) {
  const { supabase } = await requireAdmin();
  if (!Array.isArray(v.chapters) || v.chapters.length > 30) throw Error();
  const text = (s: string, n = 700) => {
    if (typeof s !== "string" || s.length > n) throw Error();
    return s.trim();
  };
  const chapters = v.chapters.map((c) => {
    if (
      (c.photo !== "" && !isPhotoId(c.photo)) ||
      (c.date !== "" && !validDay(c.date))
    )
      throw Error();
    return {
      en: text(c.en, 80),
      km: text(c.km, 80),
      textEn: text(c.textEn),
      textKm: text(c.textKm),
      date: c.date,
      photo: c.photo,
      visible: c.visible === true,
    };
  });
  const ids = [...new Set(chapters.map((c) => c.photo).filter(Boolean))];
  if (ids.length) {
    const { data } = await supabase
      .from("memory_photos")
      .select("id,album_id")
      .in("id", ids)
      .eq("status", "ready")
      .eq("visibility", "public");
    if (!data || data.length !== ids.length) throw Error();
    const { data: albums } = await supabase
      .from("memory_albums")
      .select("id")
      .in(
        "id",
        data.map((p) => p.album_id),
      )
      .eq("visibility", "public");
    if (!albums || !data.every((p) => albums.some((a) => a.id === p.album_id)))
      throw Error();
  }
  const value = {
    chapters,
    background: v.background === true,
    surprise: v.surprise === true,
    maintenance: v.maintenance === true,
    messageEn: text(v.messageEn),
    messageKm: text(v.messageKm),
    noticeEn: text(v.noticeEn),
    noticeKm: text(v.noticeKm),
  };
  await publishFile(
    "journey.json",
    value,
    defaults,
    "Love Journey and visitor settings",
  );
  return value;
}
