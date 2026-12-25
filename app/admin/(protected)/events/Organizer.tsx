"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "../../../components/LanguageContext";
import EventBanner from "../../../components/EventBanner";
import {
  assignAlbum,
  moveTo,
  occasions,
  type GalleryEvent,
} from "../../../../lib/albums/events";
import type { AdminAlbumOption } from "../../../../lib/albums/admin";
import { saveEvents } from "../../event-actions";
import { createAlbum } from "../../actions";
import css from "./Organizer.module.css";

function Position({
  index,
  total,
  name,
  move,
}: {
  index: number;
  total: number;
  name: string;
  move: (i: number) => void;
}) {
  const en = useLanguage().language === "en";
  return (
    <label className="flex items-center gap-2 text-sm">
      {en ? "Position" : "លំដាប់"}
      <select
        aria-label={(en ? "Position of " : "លំដាប់ ") + name}
        value={index}
        onChange={(e) => move(Number(e.target.value))}
      >
        {Array.from({ length: total }, (_, n) => (
          <option key={n} value={n}>
            {n + 1}
            {n === 0
              ? en
                ? " · First"
                : " · ដំបូង"
              : n === total - 1
                ? en
                  ? " · Last"
                  : " · ចុងក្រោយ"
                : ""}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function Organizer({
  initial,
  albums,
}: {
  initial: GalleryEvent[];
  albums: AdminAlbumOption[];
}) {
  const { language } = useLanguage();
  const en = language === "en";
  const t = (a: string, b: string) => (en ? a : b);
  const router = useRouter();
  const [events, setEvents] = useState(initial);
  const [target, setTarget] = useState(initial[0].id);
  const [albumName, setAlbumName] = useState("");
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(false);
  const byId = new Map(albums.map((a) => [a.id, a]));
  const assigned = new Set(events.flatMap((e) => e.albums));
  const current = events.find((e) => e.id === target)!;
  function edit(next: GalleryEvent[]) {
    setEvents(next);
    setDirty(true);
    setMessage("");
  }
  function patch(e: GalleryEvent, changes: Partial<GalleryEvent>) {
    edit(
      events.map((item) => (item.id === e.id ? { ...item, ...changes } : item)),
    );
  }
  const failure = t(
    "Could not save. Please try again.",
    "មិនអាចរក្សាទុកបានទេ។ សូមព្យាយាមម្ដងទៀត។",
  );
  async function publish() {
    setBusy(true);
    try {
      if (!(await saveEvents(events))) {
        setMessage(failure);
        return;
      }
      setMessage(t("Gallery updated.", "បានកែប្រែវិចិត្រសាល។"));
      setDirty(false);
      router.refresh();
    } catch {
      setMessage(failure);
    } finally {
      setBusy(false);
    }
  }
  async function create() {
    if (!albumName.trim() || busy) return;
    setBusy(true);
    try {
      const result = await createAlbum({
        name: albumName.trim(),
        visibility: "private",
        description: "",
        coverPhotoId: null,
        coverUploadId: null,
      });
      if (!result.ok || !result.data) {
        setMessage(!result.ok && en ? result.error : failure);
        return;
      }
      edit(assignAlbum(events, result.data.id, target));
      setAlbumName("");
      setMessage(
        t(
          "Private album created. Save the event layout, then make the album public in Albums.",
          "បានបង្កើតអាល់ប៊ុមឯកជន។ រក្សាទុកប្លង់ រួចប្ដូរទៅសាធារណៈក្នុងអាល់ប៊ុម។",
        ),
      );
      router.refresh();
    } catch {
      setMessage(failure);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className={css.organizer}>
      <Link href="/admin/dashboard">← {t("Dashboard", "ផ្ទាំងគ្រប់គ្រង")}</Link>
      <h1 className="my-4 font-serif text-4xl">
        {t("Gallery events", "ព្រឹត្តិការណ៍វិចិត្រសាល")}
      </h1>
      <p>
        {t(
          "Pick a position to move an event or album. Only events with public albums appear in the gallery. Unassigned public albums appear last.",
          "ជ្រើសលំដាប់ដើម្បីផ្លាស់ទីព្រឹត្តិការណ៍ ឬអាល់ប៊ុម។ មានតែព្រឹត្តិការណ៍ដែលមានអាល់ប៊ុមសាធារណៈប៉ុណ្ណោះដែលបង្ហាញ។ អាល់ប៊ុមផ្សេងទៀតនៅចុងក្រោយ។",
        )}
      </p>
      <fieldset disabled={busy} className="min-w-0">
        <div className={css.panel}>
          <label>
            {t("Choose an event", "ជ្រើសព្រឹត្តិការណ៍")}
            <select
              id="event-picker"
              className="mt-2 w-full"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            >
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.emoji} {e[language]}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Select an existing album", "ជ្រើសអាល់ប៊ុមដែលមានស្រាប់")}
            <select
              className="mt-2 w-full"
              value=""
              onChange={(e) => {
                if (e.target.value)
                  edit(assignAlbum(events, e.target.value, target));
              }}
            >
              <option value="">
                {t(
                  "Choose an album to move here…",
                  "ជ្រើសអាល់ប៊ុមដើម្បីផ្លាស់ទីមកទីនេះ…",
                )}
              </option>
              {albums
                .filter((a) => !current.albums.includes(a.id))
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ·{" "}
                    {events.find((e) => e.albums.includes(a.id))?.[language] ??
                      t("Unassigned", "មិនទាន់កំណត់")}{" "}
                    {a.visibility === "private" ? "🔒" : ""}
                  </option>
                ))}
            </select>
          </label>
          <div className={css.row}>
            <input
              maxLength={120}
              placeholder={t("New album name", "ឈ្មោះអាល់ប៊ុមថ្មី")}
              aria-label={t("New album name", "ឈ្មោះអាល់ប៊ុមថ្មី")}
              value={albumName}
              onChange={(e) => setAlbumName(e.target.value)}
            />
            <button disabled={!albumName.trim()} onClick={create}>
              {t("Create private album", "បង្កើតអាល់ប៊ុមឯកជន")}
            </button>
          </div>
          <div className={css.row}>
            <input
              maxLength={80}
              placeholder={t("Custom event name", "ឈ្មោះព្រឹត្តិការណ៍ថ្មី")}
              aria-label={t("Custom event name", "ឈ្មោះព្រឹត្តិការណ៍ថ្មី")}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
            />
            <button
              disabled={!custom.trim() || events.length >= 60}
              onClick={() => {
                const id = crypto.randomUUID();
                edit([
                  ...events,
                  {
                    id,
                    en: custom.trim(),
                    km: custom.trim(),
                    emoji: "🎉",
                    albums: [],
                  },
                ]);
                setTarget(id);
                setCustom("");
              }}
            >
              {t("Add event", "បន្ថែមព្រឹត្តិការណ៍")}
            </button>
          </div>
          <div className="flex flex-wrap gap-5">
            <Link href="/admin/dashboard#admin-albums-heading">
              {t("Manage albums", "គ្រប់គ្រងអាល់ប៊ុម")}
            </Link>
            <Link href="/admin/photos#upload">
              {t("Upload photos", "បង្ហោះរូបថត")}
            </Link>
          </div>
        </div>
        <div className={css.save}>
          <button
            disabled={
              !dirty ||
              events.some(
                (e) => !e.emoji.trim() || !e.en.trim() || !e.km.trim(),
              )
            }
            onClick={publish}
          >
            {busy
              ? t("Working…", "កំពុងដំណើរការ…")
              : t("Save event layout", "រក្សាទុកប្លង់")}
          </button>
          <span role="status">
            {message || (dirty ? t("Unsaved changes", "មិនទាន់រក្សាទុក") : "")}
          </span>
          <Link href="/gallery" target="_blank">
            {t("View gallery", "មើលវិចិត្រសាល")} ↗
          </Link>
        </div>
        {events.map((event, index) => (
          <section className={css.panel} key={event.id}>
            <EventBanner event={event} />
            <div className={css.row}>
              <Position
                name={event[language]}
                total={events.length}
                index={index}
                move={(to) => edit(moveTo(events, index, to))}
              />
              <button
                onClick={() => {
                  setTarget(event.id);
                  document.getElementById("event-picker")?.focus();
                }}
              >
                {t("+ Assign album", "+ ជ្រើសអាល់ប៊ុម")}
              </button>
            </div>
            <details>
              <summary className="cursor-pointer">
                {t("Edit names and emoji", "កែឈ្មោះ និងរូបអារម្មណ៍")}
              </summary>
              <div className={css.row}>
                <label>
                  {t("Event date", "កាលបរិច្ឆេទ")}
                  <input
                    type="date"
                    value={event.date ?? ""}
                    onChange={(e) => patch(event, { date: e.target.value })}
                  />
                </label>
                <label>
                  {t("Public location", "ទីតាំងសាធារណៈ")}
                  <input
                    maxLength={120}
                    value={event.location ?? ""}
                    onChange={(e) => patch(event, { location: e.target.value })}
                  />
                </label>
                {(["emoji", "km", "en"] as const).map((k) => (
                  <label key={k}>
                    {k === "emoji" ? "Emoji" : k === "km" ? "ខ្មែរ" : "English"}
                    <input
                      className="block w-full"
                      value={event[k]}
                      maxLength={k === "emoji" ? 16 : 80}
                      onChange={(e) => patch(event, { [k]: e.target.value })}
                    />
                  </label>
                ))}
              </div>
              {!occasions.some(([id]) => id === event.id) && (
                <button
                  disabled={!!event.albums.length}
                  onClick={() => {
                    edit(events.filter((e) => e.id !== event.id));
                    if (target === event.id) setTarget(events[0].id);
                  }}
                >
                  {t("Remove empty event", "លុបព្រឹត្តិការណ៍ទទេ")}
                </button>
              )}
            </details>
            {!event.albums.length && (
              <p>{t("No albums assigned", "មិនទាន់មានអាល់ប៊ុម")}</p>
            )}
            {event.albums.map((id, i) => {
              const album = byId.get(id);
              return (
                <div
                  key={id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const from = event.albums.indexOf(
                      e.dataTransfer.getData("text/plain"),
                    );
                    if (from >= 0)
                      patch(event, { albums: moveTo(event.albums, from, i) });
                  }}
                  className={css.row}
                >
                  ↕
                  <strong>
                    {album?.name ?? albumName}{" "}
                    {album?.visibility === "private" ? "🔒" : ""}
                  </strong>
                  <Position
                    name={album?.name ?? ""}
                    total={event.albums.length}
                    index={i}
                    move={(to) =>
                      patch(event, { albums: moveTo(event.albums, i, to) })
                    }
                  />
                  <button onClick={() => edit(assignAlbum(events, id, ""))}>
                    {t("Unassign", "ដកចេញ")}
                  </button>
                </div>
              );
            })}
          </section>
        ))}
        <p>
          {t("Unassigned", "មិនទាន់កំណត់")} ·{" "}
          {albums
            .filter((a) => !assigned.has(a.id))
            .map((a) => a.name)
            .join(", ") || "—"}
        </p>
      </fieldset>
    </main>
  );
}
