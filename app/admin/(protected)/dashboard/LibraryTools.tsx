"use client";
import Access from "./Access";
import type { Letter } from "../../../../lib/library";
import { useState } from "react";
import {
  albumStyle,
  auditLibrary,
  changeLetter,
  letters,
  type Look,
} from "../../library-actions";
export default function LibraryTools({
  albums,
  en,
}: {
  albums: { id: string; name: string;visibility:string }[];
  en: boolean;
}) {
  const t = (a: string, b: string) => (en ? a : b);
  const [busy, wait] = useState(false),
    [msg, say] = useState(""),
    [list, setList] = useState<Letter[]>(),
    [id, select] = useState(""),
    [look, set] = useState<Look>(),
    [health, report] = useState("");
  async function run(job: () => Promise<void>) {
    wait(true);
    say("");
    try {
      await job();
    } catch {
      say(
        t("Unable to complete. Please retry.", "មិនជោគជ័យ សូមព្យាយាមម្ដងទៀត"),
      );
    } finally {
      wait(false);
    }
  }
  return (
    <fieldset
      disabled={busy}
      className="my-8 space-y-4 rounded-3xl border border-current/15 p-5 text-sm [&_summary]:cursor-pointer [&_summary]:py-3 [&_summary]:text-lg [&_input]:rounded-lg [&_select]:rounded-lg [&_textarea]:rounded-lg [&_textarea]:p-3 [&_select]:p-2 [&_textarea]:bg-black/10 [&_select]:bg-black/10 [&_option]:text-black [&_option]:bg-white"
    >
      <details>
        <summary>
          💌 {t("Scheduled love letters", "កំណត់ពេលសំបុត្រស្នេហា")}
        </summary>
        <p>
          {t(
            "Public on the Surprise page from midnight in Cambodia. One per day, up to 20. A missing translation uses the other language.",
            "សាធារណៈនៅទំព័រកាដូចាប់ពីម៉ោង ០០ តាមម៉ោងកម្ពុជា។ មួយថ្ងៃមួយសំបុត្រ រហូតដល់ ២០។",
          )}
        </p>
        {!list ? (
          <button
            className="account-pill mt-3"
            onClick={() => run(async () => setList(await letters()))}
          >
            {t("Manage letters", "គ្រប់គ្រងសំបុត្រ")}
          </button>
        ) : (
          <>
            <form
              className="my-4 grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const f = e.currentTarget,
                  d = new FormData(f),
                  date = String(d.get("date")),
                  a = String(d.get("en")),
                  b = String(d.get("km"));
                if (!a.trim() && !b.trim()) {
                  say(t("Write a letter first.", "សូមសរសេរសំបុត្រ"));
                  return;
                }
                if (
                  !confirm(
                    (list.some((x) => x.day === date)
                      ? t("Replace letter? ", "ជំនួសសំបុត្រ? ")
                      : t("Publish from ", "ផ្សាយចាប់ពី ")) +
                      date +
                      "?",
                  )
                )
                  return;
                run(async () => {
                  setList(await changeLetter(date, a, b, false));
                  f.reset();
                  say(t("Scheduled", "បានកំណត់ពេល"));
                });
              }}
            >
              <label>
                {t("Reveal date", "ថ្ងៃបង្ហាញ")}{" "}
                <input type="date" name="date" required />
              </label>
              {["EN", "KM"].map((k) => (
                <textarea
                  key={k}
                  aria-label={k}
                  name={k.toLowerCase()}
                  maxLength={1500}
                  placeholder={k}
                  rows={3}
                />
              ))}
              <button className="account-pill justify-self-start">
                {t("Schedule letter", "កំណត់ពេល")}
              </button>
            </form>
            {list.map((l) => (
              <details key={l.day}>
                <summary>{l.day}</summary>
                <p className="whitespace-pre-wrap break-words">
                  {l.en + "\n" + l.km}
                </p>
                <button
                  className="account-pill"
                  onClick={() =>
                    confirm(t("Remove this letter?", "លុបសំបុត្រនេះ?")) &&
                    run(async () =>
                      setList(await changeLetter(l.day, "", "", true)),
                    )
                  }
                >
                  {t("Remove", "លុប")}
                </button>
              </details>
            ))}
          </>
        )}
      </details>
      <details>
        <summary>🎨 {t("Album appearance, map & PIN", "រូបរាងអាល់ប៊ុម ផែនទី និង PIN")}</summary>
        <div className="flex flex-wrap items-center gap-4">
          <select
            aria-label={t("Album", "អាល់ប៊ុម")}
            className="max-w-full"
            value={id}
            onChange={(e) => {
              const v = e.target.value;
              select(v);
              set(undefined);
              if (v) run(async () => set(await albumStyle(v)));
            }}
          >
            <option value="">{t("Choose album", "ជ្រើសអាល់ប៊ុម")}</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          {id&&<Access key={id} en={en} id={id} privateAlbum={albums.find(a=>a.id===id)?.visibility==="private"}/>}
          {look && (
            <>
              <label>
                {t("Accent", "ពណ៌")}{" "}
                <input
                  type="color"
                  value={look.color}
                  onChange={(e) => set({ ...look, color: e.target.value })}
                />
              </label>
              <select
                aria-label={t("Decoration", "តុបតែង")}
                value={look.icon}
                onChange={(e) => set({ ...look, icon: e.target.value })}
              >
                {["", "♡", "🌸", "✨", "🏝️", "💍", "🪷"].map((i) => (
                  <option key={i} value={i}>
                    {i || t("None", "គ្មាន")}
                  </option>
                ))}
              </select>
              <select
                aria-label={t("Layout", "ប្លង់")}
                value={look.layout}
                onChange={(e) => set({ ...look, layout: e.target.value })}
              >
                {["classic", "compact", "large"].map((i, n) => (
                  <option key={i} value={i}>
                    {en ? i : ["ធម្មតា", "តូច", "ធំ"][n]}
                  </option>
                ))}
              </select>
              <button
                className="account-pill"
                onClick={() =>
                  run(async () => {
                    await albumStyle(id, look);
                    say(t("Saved", "បានរក្សាទុក"));
                  })
                }
              >
                {t("Save", "រក្សាទុក")}
              </button>
            </>
          )}
        </div>
      </details>
      <details>
        <summary>✦ {t("Website health", "សុខភាពគេហទំព័រ")}</summary>
        <button
          className="account-pill"
          onClick={() =>
            run(async () => {
              report("");
              const paths = [
                "/",
                "/gallery",
                "/events",
                "/surprise",
                "/api/story",
                "/api/letters",
                "/api/gallery/albums",
              ];
              const failed = (
                await Promise.all(
                  paths.map(async (p) => {
                    try {
                      return (await fetch(p, { cache: "no-store" })).ok
                        ? ""
                        : p;
                    } catch {
                      return p;
                    }
                  }),
                )
              ).filter(Boolean);
              report(
                t("Failed pages / APIs", "ទំព័រមានបញ្ហា") +
                  " · " +
                  (failed.join(", ") || "0"),
              );
              const h = await auditLibrary();
              report(
                (v) =>
                  v +
                  "\n" +
                  t("Photo storage", "ទំហំរូបថត") +
                  " · " +
                  h.mb +
                  " MiB\n" +
                  t("Missing or wrong size", "បាត់ ឬទំហំខុស") +
                  " · " +
                  h.issues.length +
                  " / " +
                  h.count +
                  "\n" +
                  h.issues.join(", "),
              );
            })
          }
        >
          {t("Run check", "ពិនិត្យ")}
        </button>
        <p className="mt-3 whitespace-pre-line break-words">{health}</p>
      </details>
      <p role="status">{busy ? t("Working…", "កំពុងដំណើរការ…") : msg}</p>
    </fieldset>
  );
}
