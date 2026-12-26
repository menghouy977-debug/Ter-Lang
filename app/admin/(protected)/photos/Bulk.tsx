"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { updatePhoto } from "../../actions";
import type { AdminPhotoView } from "../../../../lib/photos/admin";
export default function Bulk({
  photos,
  albums,
  en,
}: {
  photos: AdminPhotoView[];
  albums: { name: string; id: string }[];
  en: boolean;
}) {
  const router = useRouter(),
    t = (a: string, b: string) => (en ? a : b);
  const [selected, select] = useState<string[]>([]),
    [busy, lock] = useState(false),
    [msg, say] = useState("");
  const items = photos.filter((p) => selected.includes(p.id));
  return (
    <details className="journey-edit my-4 rounded-xl border border-current/15 px-4 text-sm">
      <summary>
        {t("Select, move & edit photos", "ជ្រើស ផ្លាស់ទី និងកែរូបថត")} ·{" "}
        {items.length}
      </summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget),
            album = String(d.get("album")),
            date = String(d.get("date")),
            vis = d.get("visibility");
          if (!album && !date && !vis) return;
          if (
            !confirm(
              (en
                ? "Update selected photos? Moving to a public album or making photos public may expose them to everyone."
                : "កែរូបថតទាំងនេះ? ការផ្លាស់ទៅអាល់ប៊ុមសាធារណៈអាចធ្វើឱ្យគ្រប់គ្នាមើលឃើញ។") +
                " (" +
                items.length +
                ")",
            )
          )
            return;
          lock(true);
          const failed: string[] = [];
          for (const [i, p] of items.entries()) {
            say(i + 1 + " / " + items.length);
            try {
              const r = await updatePhoto(p.id, {
                title: p.title,
                description: p.description,
                memoryDate: date || p.memory_date,
                visibility:
                  vis === "public" || vis === "private" ? vis : p.visibility,
                category: p.category,
                albumId: album || p.album_id,
              });
              if (!r.ok) failed.push(p.id);
            } catch {
              failed.push(p.id);
            }
          }
          select(failed);
          say(
            t("Updated", "បានកែ") +
              " " +
              (items.length - failed.length) +
              " / " +
              items.length,
          );
          lock(false);
          router.refresh();
        }}
      >
        <fieldset disabled={busy} className="space-y-3 pb-5">
          <button
            type="button"
            className="account-pill"
            onClick={() =>
              select(
                items.length === photos.length ? [] : photos.map((p) => p.id),
              )
            }
          >
            {items.length === photos.length
              ? t("Clear selection", "ដកការជ្រើស")
              : t("Select all filtered", "ជ្រើសទាំងអស់")}
          </button>
          <div className="grid max-h-56 gap-2 overflow-auto sm:grid-cols-2">
            {photos.map((p) => (
              <label key={p.id}>
                <input
                  type="checkbox"
                  checked={selected.includes(p.id)}
                  onChange={(e) =>
                    select(
                      e.target.checked
                        ? [...selected, p.id]
                        : selected.filter((id) => id !== p.id),
                    )
                  }
                />{" "}
                {p.title} · {p.memory_date}
              </label>
            ))}
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <label>
              {t("Move to", "ផ្លាស់ទៅ")}
              <select name="album">
                <option value="">—</option>
                {albums.map((a) => (
                  <option value={a.id} key={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Date", "ថ្ងៃ")}
              <input type="date" name="date" />
            </label>
            <label>
              {t("Visibility", "ការបង្ហាញ")}
              <select name="visibility">
                <option value="">—</option>
                <option value="private">{t("Private", "ឯកជន")}</option>
                <option value="public">{t("Public", "សាធារណៈ")}</option>
              </select>
            </label>
          </div>
          <button className="account-pill" disabled={!items.length}>
            {t("Apply to selection", "អនុវត្ត")}
          </button>
        </fieldset>
      </form>
      <p role="status">{msg}</p>
    </details>
  );
}
