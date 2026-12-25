"use client";
import { useEffect, useState } from "react";
import DecorPreview from "./DecorPreview";
import Dates from "./Dates";
import Image from "next/image";
import { useLanguage } from "../../../components/LanguageContext";
import { tracks } from "../../../data/tracks";
import { original, parseContent, portraits } from "../../../../lib/site";
import { publishStory, saveProfile } from "../../editor-actions";

function Picker({
  value,
  update,
}: {
  value: string;
  update: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
      {portraits.map((src, i) => (
        <button
          type="button"
          key={src}
          aria-pressed={value === src}
          onClick={() => update(src)}
          className="rounded-xl aria-pressed:ring-2 aria-pressed:ring-rose-300 aria-pressed:ring-offset-2 aria-pressed:ring-offset-black"
        >
          <Image
            src={src}
            width={112}
            height={112}
            alt={"Portrait " + (i + 1)}
            className="aspect-square w-full rounded-xl object-cover"
          />
        </button>
      ))}
    </div>
  );
}
export default function Editor({
  name,
  avatar,
}: {
  name: string;
  avatar: string;
}) {
  const { language } = useLanguage();
  const en = language === "en";
  const t = (a: string, b: string) => (en ? a : b);
  const [lang, setLang] = useState(language);
  const [profile, setProfile] = useState({ name, avatar });
  const [draft, setDraft] = useState(original);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [personal, setPersonal] = useState("");
  useEffect(() => {
    fetch("/api/story", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        setDraft(parseContent(await r.json()));
        setLoaded(true);
      })
      .catch(() => setMessage("Reload to retry · សូមព្យាយាមម្ដងទៀត។"));
  }, []);
  const fields = {
    first: t("First name", "ឈ្មោះទីមួយ"),
    second: t("Second name", "ឈ្មោះទីពីរ"),
    description: t("Welcome message", "សារស្វាគមន៍"),
    story: t("Our story", "រឿងរ៉ាវរបស់យើង"),
    letter: t("Public love letter", "សំបុត្រស្នេហាសាធារណៈ"),
  };
  const failed = t(
    "Save failed. Check your entries and try again.",
    "មិនអាចរក្សាទុកបាន។ សូមពិនិត្យម្ដងទៀត។",
  );
  return (
    <main className="editor mx-auto max-w-4xl space-y-8 px-5 py-12">
      <form
        id="profile"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setPersonal("");
          try {
            if (await saveProfile(profile.name, profile.avatar))
              window.location.reload();
            else setPersonal(failed);
          } catch {
            setPersonal(failed);
          } finally {
            setBusy(false);
          }
        }}
      >
        <h1>{t("My profile", "ប្រវត្តិរូប")}</h1>
        <label>
          {t("Admin display name", "ឈ្មោះអ្នកគ្រប់គ្រង")}
          <input
            required
            maxLength={40}
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          />
        </label>
        <Picker
          value={profile.avatar}
          update={(avatar) => setProfile({ ...profile, avatar })}
        />
        <button disabled={busy} type="submit">
          {t("Save profile", "រក្សាទុកប្រវត្តិរូប")}
        </button>
        <p role="status">{personal}</p>
      </form>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!loaded || busy) return;
          setBusy(true);
          setMessage("");
          try {
            if (await publishStory(parseContent(draft)))
              window.location.reload();
            else setMessage(failed);
          } catch {
            setMessage(failed);
          } finally {
            setBusy(false);
          }
        }}
      >
        <h2>{t("Public website", "គេហទំព័រសាធារណៈ")}</h2>
        <p>
          {t(
            "Publishing updates both languages for all visitors. Separate story paragraphs with a blank line.",
            "ការផ្សាយនឹងបង្ហាញភាសាទាំងពីរដល់អ្នកទស្សនាទាំងអស់។",
          )}
        </p>
        {loaded && (
          <>
            <div className="flex gap-4">
              {(["km", "en"] as const).map((l) => (
                <button
                  type="button"
                  key={l}
                  aria-pressed={l === lang}
                  className="rounded-full px-5 py-2 aria-pressed:bg-rose-200 aria-pressed:text-black"
                  onClick={() => setLang(l)}
                >
                  {l === "km" ? "ខ្មែរ" : "English"}
                </button>
              ))}
            </div>
            {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
              <label key={k}>
                {fields[k]}
                <textarea
                  lang={lang}
                  rows={
                    k === "first" || k === "second"
                      ? 1
                      : k === "description"
                        ? 3
                        : 6
                  }
                  required
                  maxLength={
                    k === "first" || k === "second"
                      ? 60
                      : k === "description"
                        ? 500
                        : 8000
                  }
                  value={draft[lang][k]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      [lang]: { ...draft[lang], [k]: e.target.value },
                    })
                  }
                />
              </label>
            ))}
            <h3>{t("Homepage portrait", "រូបថតទំព័រដើម")}</h3>
            <Picker
              value={draft.portrait}
              update={(portrait) => setDraft({ ...draft, portrait })}
            />
            <fieldset className="grid gap-3">
              <legend>
                {t(
                  "Public celebrations · repeat every year",
                  "ពិធីសាធារណៈប្រចាំឆ្នាំ",
                )}
              </legend>
              {(["engagement", "wedding"] as const).map((key) => (
                <label
                  key={key}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  {key === "engagement"
                    ? t("💍 Engagement", "💍 ពិធីភ្ជាប់ពាក្យ")
                    : t("💒 Wedding", "💒 អាពាហ៍ពិពាហ៍")}
                  <input
                    type="date"
                    className="rounded-lg border p-2"
                    value={draft[key]}
                    onChange={(e) =>
                      setDraft({ ...draft, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
            </fieldset>
            <DecorPreview
              draft={draft}
              update={(decor) => setDraft({ ...draft, decor })}
            />
            <Dates
              names={[draft[lang].first, draft[lang].second]}
              birthdays={draft.birthdays}
              update={(birthdays) => setDraft({ ...draft, birthdays })}
            />
            <h3>
              {t(
                "Playlist · select in playback order",
                "បញ្ជីចម្រៀង · ជ្រើសតាមលំដាប់",
              )}
            </h3>
            {tracks.map((track, i) => (
              <label className="flex items-center gap-3" key={track.src}>
                <input
                  type="checkbox"
                  checked={draft.music.includes(i)}
                  disabled={draft.music.length === 1 && draft.music[0] === i}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      music: e.target.checked
                        ? [...draft.music, i]
                        : draft.music.filter((n) => n !== i),
                    })
                  }
                />
                {draft.music.includes(i)
                  ? draft.music.indexOf(i) + 1 + ". "
                  : ""}
                {track.title}
              </label>
            ))}
            <button disabled={busy} type="submit">
              {t("Publish to website", "ផ្សាយលើគេហទំព័រ")}
            </button>
          </>
        )}
        <p role="status">
          {message || (!loaded ? t("Loading…", "កំពុងផ្ទុក…") : "")}
        </p>
      </form>
    </main>
  );
}
