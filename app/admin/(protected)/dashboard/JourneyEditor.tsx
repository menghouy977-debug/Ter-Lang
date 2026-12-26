"use client";
import { useState } from "react";
import { defaults, type Journey, type Chapter } from "../../../../lib/journey";
import { loadJourney, publishJourney } from "../../journey-actions";
import Link from "next/link";
import Image from "next/image";
export default function JourneyEditor({
  en,
  photos,
}: {
  en: boolean;
  photos: { id: string; title: string }[];
}) {
  const t = (a: string, b: string) => (en ? a : b);
  const [v, set] = useState<Journey>(),
    [busy, lock] = useState(false),
    [msg, say] = useState("");
  async function run(save: boolean) {
    if (busy) return;
    if (
      save &&
      v &&
      !confirm(
        v.maintenance
          ? t(
              "Show maintenance mode on all visitor pages? Admin remains available.",
              "បើករបៀបថែទាំលើទំព័រសាធារណៈ?",
            )
          : t(
              "Publish these changes to the website?",
              "ផ្សាយការផ្លាស់ប្ដូរទាំងនេះ?",
            ),
      )
    )
      return;
    lock(true);
    say("");
    try {
      set(save && v ? await publishJourney(v) : await loadJourney());
      if (save) say(t("Published", "បានផ្សាយ"));
    } catch {
      say(
        t(
          "Unable to save or load. Check that all selected photos are still public.",
          "មិនជោគជ័យ។ ពិនិត្យថារូបថតនៅតែសាធារណៈ។",
        ),
      );
    } finally {
      lock(false);
    }
  }
  function patch(i: number, change: Partial<Chapter>) {
    if (v)
      set({
        ...v,
        chapters: v.chapters.map((c, j) => (i === j ? { ...c, ...change } : c)),
      });
  }
  function move(i: number, to: number) {
    if (!v) return;
    const a = v.chapters.slice();
    const [item] = a.splice(i, 1);
    if (to >= 0) a.splice(to, 0, item);
    set({ ...v, chapters: a });
  }
  return (
    <details
      className="journey-edit my-6 rounded-3xl border border-current/15 p-5"
      onToggle={(e) => {
        if (e.currentTarget.open && !v) void run(false);
      }}
    >
      <summary className="font-serif text-2xl">
        ♡ {t("Love Journey & visitor settings", "ដំណើរស្នេហា និងការកំណត់")}
      </summary>
      {v && (
        <fieldset disabled={busy} className="space-y-3 text-sm">
          <Link className="account-pill" href="/journey" target="_blank">
            {t("View published journey", "មើលដំណើរស្នេហា")} ↗
          </Link>
          <p>
            {t(
              "Choose public photos. The first and last selected photos form the comparison. Hidden chapters stay unpublished.",
              "ជ្រើសរូបសាធារណៈ។ រូបដំបូង និងចុងក្រោយប្រើសម្រាប់ប្រៀបធៀប។",
            )}
          </p>
          {v.chapters.map((c, i) => (
            <details
              key={i}
              className="rounded-xl border border-current/15 px-4 pb-2"
            >
              <summary>
                {i + 1} · {(en ? c.en : c.km) || c.en || c.km || "…"}{" "}
                {c.visible ? "" : "◌"}
              </summary>
              <div className="grid gap-3 sm:grid-cols-2">
                {(["en", "km"] as const).map((k) => (
                  <label key={k}>
                    {k.toUpperCase()} · {t("Title", "ចំណងជើង")}
                    <input
                      maxLength={80}
                      value={c[k]}
                      onChange={(e) => patch(i, { [k]: e.target.value })}
                    />
                  </label>
                ))}
                {(["textEn", "textKm"] as const).map((k) => (
                  <label key={k}>
                    {k.slice(-2).toUpperCase()} · {t("Story", "រឿងរ៉ាវ")}
                    <textarea
                      rows={4}
                      maxLength={700}
                      value={c[k]}
                      onChange={(e) => patch(i, { [k]: e.target.value })}
                    />
                  </label>
                ))}
                <label>
                  {t("Date", "កាលបរិច្ឆេទ")}
                  <input
                    type="date"
                    value={c.date}
                    onChange={(e) => patch(i, { date: e.target.value })}
                  />
                </label>
                <label>
                  {t("Photo", "រូបថត")}
                  <select
                    value={c.photo}
                    onChange={(e) => patch(i, { photo: e.target.value })}
                  >
                    <option value="">—</option>
                    {c.photo && !photos.some((p) => p.id === c.photo) && (
                      <option value={c.photo}>⚠</option>
                    )}
                    {photos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </label>
                {c.photo && (
                  <Image
                    unoptimized
                    alt=""
                    src={
                      "/api/gallery/photos/" + c.photo + "/image?thumb=1&w=240"
                    }
                    width={100}
                    height={100}
                  />
                )}
              </div>
              <div className="my-3 flex flex-wrap items-center gap-4">
                <label>
                  <input
                    type="checkbox"
                    checked={c.visible}
                    onChange={(e) => patch(i, { visible: e.target.checked })}
                  />{" "}
                  {t("Visible", "បង្ហាញ")}
                </label>
                <button
                  className="account-pill"
                  disabled={!i}
                  onClick={() => move(i, i - 1)}
                >
                  ↑
                </button>
                <button
                  className="account-pill"
                  disabled={i === v.chapters.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  ↓
                </button>
                <button
                  onClick={() => {
                    if (confirm(t("Remove chapter from draft?", "ដកជំពូក?")))
                      move(i, -1);
                  }}
                >
                  {t("Remove", "ដកចេញ")}
                </button>
              </div>
            </details>
          ))}
          <button
            className="account-pill"
            disabled={v.chapters.length >= 30}
            onClick={() =>
              set({
                ...v,
                chapters: [
                  ...v.chapters,
                  {
                    ...defaults.chapters[0],
                    km: "",
                    en: "",
                    textEn: "",
                    textKm: "",
                  },
                ],
              })
            }
          >
            + {t("Add chapter", "បន្ថែមជំពូក")}
          </button>
          {(["background", "surprise", "maintenance"] as const).map(
            (key, i) => (
              <div key={key}>
                <label>
                  <input
                    type="checkbox"
                    checked={v[key]}
                    onChange={(e) => set({ ...v, [key]: e.target.checked })}
                  />{" "}
                  {
                    (en
                      ? [
                          "Floating lights & petals",
                          "Homepage surprise",
                          "Maintenance screen · public pages only, APIs remain available",
                        ]
                      : [
                          "ផ្កា និងពន្លឺ",
                          "កាដូទំព័រដើម",
                          "អេក្រង់ថែទាំទំព័រសាធារណៈ",
                        ])[i]
                  }
                </label>
                {i > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(i === 1
                      ? (["messageEn", "messageKm"] as const)
                      : (["noticeEn", "noticeKm"] as const)
                    ).map((k) => (
                      <textarea
                        key={k}
                        maxLength={700}
                        aria-label={k}
                        placeholder={k.slice(-2).toUpperCase()}
                        value={v[k]}
                        onChange={(e) => set({ ...v, [k]: e.target.value })}
                      />
                    ))}
                  </div>
                )}
              </div>
            ),
          )}
          <button onClick={() => run(true)} className="account-pill">
            {t("Publish changes", "ផ្សាយការផ្លាស់ប្ដូរ")}
          </button>
        </fieldset>
      )}
      <p role="status">{busy ? "…" : msg}</p>
    </details>
  );
}
