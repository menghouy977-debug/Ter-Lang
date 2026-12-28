"use client";
import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import { catalog, original, type Content } from "../../../../lib/site";
import { moveTo } from "../../../../lib/albums/events";
import { checkMusic, prepareMusic, previewMusic } from "../../editor-actions";
import { createSupabaseBrowserClient } from "../../../../lib/supabase/browser";

function SortList({
  label,
  items,
  active,
  change,
  minimum = 0,
  preview,
}: {
  label: string;
  items: string[];
  active: number[];
  change: (v: number[]) => void;
  minimum?: number;
  preview?: (i: number) => void;
}) {
  const ordered = [
    ...active,
    ...items.map((_, i) => i).filter((i) => !active.includes(i)),
  ];
  const mime = preview ? "application/x-song" : "application/x-home";
  return (
    <fieldset className="space-y-2">
      <legend className="mb-3 font-serif text-2xl">{label}</legend>
      {ordered.map((i) => {
        const pos = active.indexOf(i);
        return (
          <div
            key={i}
            draggable={pos >= 0}
            onDragStart={(e) => e.dataTransfer.setData(mime, String(pos))}
            onDragOver={(e) => {
              if (pos >= 0) e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              const src = e.dataTransfer.getData(mime);
              if (src !== "" && pos >= 0) change(moveTo(active, +src, pos));
            }}
            className={
              "flex flex-wrap items-center gap-2 rounded-xl border border-white/15 px-3 py-2 " +
              (pos < 0 ? "opacity-70" : "cursor-grab bg-rose-200/5")
            }
          >
            <label className="flex min-w-32 flex-1 items-center gap-2 break-words">
              <input
                type="checkbox"
                checked={pos >= 0}
                disabled={pos >= 0 && active.length <= minimum}
                onChange={() =>
                  change(
                    pos >= 0 ? active.filter((id) => id !== i) : [...active, i],
                  )
                }
              />
              <span className="min-w-0 break-words">{items[i]}</span>
            </label>
            {preview && (
              <button
                type="button"
                aria-label={"▶ " + items[i]}
                onClick={() => preview(i)}
              >
                ▶
              </button>
            )}
            {pos >= 0 && (
              <label className="flex items-center gap-1">
                ⠿{" "}
                <select
                  style={{ width: "auto" }}
                  aria-label={label + " · " + items[i]}
                  value={pos}
                  onChange={(e) => change(moveTo(active, pos, +e.target.value))}
                >
                  {active.map((id, n) => (
                    <option key={id} value={n}>
                      {n + 1}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        );
      })}
    </fieldset>
  );
}
export default function SiteControls({
  draft,
  update,
  en,
  busy,
  lock,
}: {
  draft: Content;
  update: Dispatch<SetStateAction<Content>>;
  en: boolean;
  busy: boolean;
  lock: (v: boolean) => void;
}) {
  const t = (a: string, b: string) => (en ? a : b);
  const [title, name] = useState(""),
    [artist, credit] = useState(""),
    [status, report] = useState("");
  const [file, select] = useState<File | null>(null);
  const [sample, play] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const songs = catalog(draft.uploads);
  async function upload() {
    if (!file || busy || !title.trim()) return;
    if (
      file.size > 20 * 1024 * 1024 ||
      !file.size ||
      !file.name.toLowerCase().endsWith(".mp3")
    ) {
      report(t("Choose an MP3 up to 20 MB.", "ជ្រើស MP3 ត្រឹម ២០ MB"));
      return;
    }
    lock(true);
    report(t("Uploading…", "កំពុងបង្ហោះ…"));
    try {
      const signed = await prepareMusic();
      if (!signed) throw Error();
      const { error } = await createSupabaseBrowserClient()
        .storage.from("our-memories-audio")
        .uploadToSignedUrl(signed.id + ".mp3", signed.token, file, {
          contentType: "audio/mpeg",
        });
      if (error) throw error;
      if (!(await checkMusic(signed.id))) {
        report(
          t(
            "Could not verify MP3. Choose a different file.",
            "មិនអាចផ្ទៀងផ្ទាត់ MP3 បានទេ។",
          ),
        );
        return;
      }
      update((prev) => ({
        ...prev,
        uploads: [
          ...prev.uploads,
          { id: signed.id, title: title.trim(), artist: artist.trim() },
        ],
        music: [...prev.music, original.music.length + prev.uploads.length],
      }));
      if (input.current) input.current.value = "";
      name("");
      credit("");
      select(null);
      report(
        t(
          "Added to draft. Publish to make it available.",
          "បានបញ្ចូលក្នុងសេចក្ដីព្រាង។ សូមចុចផ្សាយ។",
        ),
      );
    } catch {
      report(
        t(
          "Upload failed. Check storage and retry.",
          "បង្ហោះមិនបាន។ សូមព្យាយាមម្ដងទៀត។",
        ),
      );
    } finally {
      lock(false);
    }
  }
  async function preview(i: number) {
    try {
      const upload = draft.uploads[i - original.music.length];
      const url = upload ? await previewMusic(upload.id) : songs[i].src;
      if (!url) throw Error();
      document
        .querySelector<HTMLAudioElement>(".music-player-shell audio")
        ?.pause();
      play(url);
    } catch {
      report(t("Preview unavailable", "មិនអាចស្តាប់បានទេ"));
    }
  }
  return (
    <fieldset disabled={busy} className="min-w-0 space-y-6">
      <p>
        {t(
          "Drag rows or select a position. Uncheck to hide. The portrait stays first.",
          "អូស ឬជ្រើសទីតាំង។ ដកធីកដើម្បីលាក់។ រូបដើមនៅខាងលើ។",
        )}
      </p>
      <details open className="rounded-xl border border-white/10 p-3">
        <summary className="cursor-pointer font-semibold text-[#f4d9aa]">{t("Homepage sections","ផ្នែកទំព័រដើម")}</summary>
      <SortList
        label={t("Homepage sections", "ផ្នែកទំព័រដើម")}
        items={
          en
            ? ["Special dates & surprise", "Time together", "Love letter"]
            : ["ថ្ងៃពិសេស និងកាដូ", "ពេលវេលារបស់យើង", "សំបុត្រស្នេហា"]
        }
        active={draft.sections.map((k) => original.sections.indexOf(k))}
        change={(v) =>
          update({ ...draft, sections: v.map((i) => original.sections[i]) })
        }
      />
      </details>
      <details className="rounded-xl border border-white/10 p-3">
        <summary className="cursor-pointer font-semibold text-[#f4d9aa]">{t("Music & playlist","តន្ត្រី និងបញ្ជីចាក់")}</summary>
      <section className="mt-3 space-y-3 rounded-xl border border-amber-200/30 p-4">
        <h3>{t("Add an MP3", "បន្ថែមបទចម្រៀង MP3")}</h3>
        <p className="text-sm">
          {t(
            "Upload only music you have permission to publish. Up to 20 MB per song.",
            "បង្ហោះតែតន្ត្រីដែលអ្នកមានសិទ្ធិផ្សាយ។ អតិបរមា ២០ MB។",
          )}
        </p>
        <input
          type="file"
          ref={input}
          accept="audio/mpeg,.mp3"
          aria-label="MP3"
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            select(f);
            name(f?.name.replace(/\.mp3$/i, "").slice(0, 120) ?? "");
            report("");
          }}
        />
        <label>
          {t("Song title", "ចំណងជើង")}
          <input
            value={title}
            maxLength={120}
            onChange={(e) => name(e.target.value)}
          />
        </label>
        <label>
          {t("Artist", "សិល្បករ")}
          <input
            value={artist}
            maxLength={100}
            onChange={(e) => credit(e.target.value)}
          />
        </label>
        <button
          className="account-pill"
          type="button"
          disabled={!file || !title.trim() || draft.uploads.length >= 100}
          onClick={upload}
        >
          {t("Upload to draft", "បង្ហោះ")}
        </button>
        <p role="status">{status}</p>
      </section>
      {sample && (
        <div className="sticky top-24 z-10 rounded-full bg-black">
          <audio
            key={sample}
            controls
            autoPlay
            src={sample}
            className="w-full"
          />
        </div>
      )}
      <SortList
        label={t("Playlist", "បញ្ជីចម្រៀង")}
        items={songs.map((s) =>
          [s.title, s.artist].filter(Boolean).join(" · "),
        )}
        active={draft.music}
        minimum={1}
        preview={preview}
        change={(music) => update({ ...draft, music })}
      />
      </details>
    </fieldset>
  );
}
