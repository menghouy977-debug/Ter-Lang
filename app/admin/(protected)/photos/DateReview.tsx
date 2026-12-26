"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  photoSuggestion,
  suggestDate,
  validMemoryDate,
  type Suggestion,
} from "../../../../lib/photos/dateSuggestion";
import type { AdminPhotoView } from "../../../../lib/photos/admin";
import { fillMissingDates } from "../../date-actions";

export default function DateReview({
  photos,
  en,
}: {
  photos: AdminPhotoView[];
  en: boolean;
}) {
  const router = useRouter();
  const [chosen, choose] = useState<string[]>([]);
  const [day, setDay] = useState("");
  const [busy, lock] = useState(false);
  const [status, report] = useState("");
  const [suggestions, record] = useState<Record<string, Suggestion | null>>({});
  const t = (a: string, b: string) => (en ? a : b);
  const selected = photos.filter((p) => chosen.includes(p.id));
  async function scan() {
    lock(true);
    let failed = 0;
    try {
      for (const [index, p] of selected.entries()) {
        report(
          t("Checking", "កំពុងពិនិត្យ") +
            " " +
            (index + 1) +
            " / " +
            selected.length,
        );
        try {
          const r = await fetch(p.imageUrl!);
          if (!r.ok || !r.headers.get("content-type")?.startsWith("image/"))
            throw Error();
          const value = await photoSuggestion(await r.blob(), p.title);
          record((prev) => ({ ...prev, [p.id]: value }));
        } catch {
          failed++;
        }
      }
      report(
        failed
          ? t("Could not check ", "មិនអាចពិនិត្យបាន ") + failed
          : t(
              "Review the suggestions or enter a date.",
              "ពិនិត្យសំណើ ឬបញ្ចូលកាលបរិច្ឆេទ។",
            ),
      );
    } finally {
      lock(false);
    }
  }
  async function save() {
    if (
      !validMemoryDate(day) ||
      !selected.length ||
      !window.confirm(
        t(
          "Set the memory date for these photos? Public photo dates will be visible to everyone.",
          "កំណត់កាលបរិច្ឆេទ? ថ្ងៃរូបថតសាធារណៈនឹងបង្ហាញដល់អ្នកគ្រប់គ្នា។",
        ) +
          "\n" +
          day +
          " · " +
          selected.length,
      )
    )
      return;
    lock(true);
    try {
      const n = await fillMissingDates(
        selected.map((p) => p.id),
        day,
      );
      if (n === null) throw Error();
      report(t("Saved", "បានរក្សាទុក") + " " + n + " / " + selected.length);
      setDay("");
      choose([]);
      router.refresh();
    } catch {
      report(t("Could not save. Refresh and retry.", "មិនអាចរក្សាទុកបានទេ។"));
    } finally {
      lock(false);
    }
  }
  return (
    <details
      id="dates"
      className="my-6 scroll-mt-28 rounded-3xl border border-rose-200/25 bg-rose-200/5 p-5"
    >
      <summary className="cursor-pointer font-serif text-2xl">
        {t("Missing memory dates", "រូបថតគ្មានកាលបរិច្ឆេទ")} · {photos.length}
      </summary>
      <p role="status" className="my-2 text-amber-200">
        {status}
      </p>
      {!!photos.length && (
        <fieldset disabled={busy} className="space-y-4">
          <p className="text-sm">
            {t(
              "Select up to 50 photos taken on the same day. Checking reads the original images. Dates are saved only after confirmation.",
              "ជ្រើសរូបថតរហូតដល់ ៥០ ដែលថតថ្ងៃតែមួយ។ ពិនិត្យឯកសារដើម ហើយបញ្ជាក់មុនរក្សាទុក។",
            )}
          </p>
          <div className="grid max-h-80 gap-2 overflow-auto sm:grid-cols-2">
            {photos.map((p) => {
              const hint = suggestions[p.id] ?? suggestDate(null, p.title);
              const checked = chosen.includes(p.id);
              return (
                <div
                  key={p.id}
                  className="rounded-xl border border-white/15 p-2"
                >
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!checked && chosen.length >= 50}
                      onChange={() =>
                        choose(
                          checked
                            ? chosen.filter((id) => id !== p.id)
                            : [...chosen, p.id],
                        )
                      }
                    />
                    <Image
                      unoptimized
                      src={p.imageUrl!}
                      width={52}
                      height={52}
                      alt=""
                      className="size-14 rounded-lg object-cover"
                    />
                    <span className="truncate">{p.title}</span>
                  </label>
                  {hint ? (
                    <button
                      type="button"
                      className="mt-1 text-sm underline"
                      onClick={() => {
                        choose([p.id]);
                        setDay(hint.date);
                      }}
                    >
                      {t("Use for this photo", "ប្រើសម្រាប់រូបនេះ")} ·{" "}
                      {hint.date} ·{" "}
                      {hint.source === "camera"
                        ? "EXIF"
                        : t("Title", "ចំណងជើង")}
                    </button>
                  ) : p.id in suggestions ? (
                    <small>{t("No date found", "រកមិនឃើញថ្ងៃ")}</small>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                choose(
                  chosen.length ? [] : photos.slice(0, 50).map((p) => p.id),
                )
              }
            >
              {chosen.length
                ? t("Clear selection", "ដកជម្រើស")
                : t("Select first", "ជ្រើស")}{" "}
              {chosen.length || Math.min(photos.length, 50)}
            </button>
            <button
              type="button"
              className="account-pill"
              disabled={!selected.length}
              onClick={scan}
            >
              {t("Check camera dates", "ពិនិត្យថ្ងៃថត")}
            </button>
            <input
              type="date"
              aria-label={t("Memory date", "ថ្ងៃថត")}
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="rounded-xl border p-2"
            />
            <button
              type="button"
              className="account-pill disabled:opacity-40"
              disabled={!selected.length || !validMemoryDate(day)}
              onClick={save}
            >
              {t("Save date", "រក្សាទុកថ្ងៃ")} · {selected.length}
            </button>
          </div>
        </fieldset>
      )}
    </details>
  );
}
