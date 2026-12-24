"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  AdminAlbumPhoto,
  AdminAlbumView,
} from "../../../../lib/albums/admin";
import type { AlbumVisibility } from "../../../../lib/supabase/database.types";
import {
  createAlbum,
  deleteAlbum,
  reorderAlbums,
  updateAlbum,
} from "../../actions";
import { useLanguage } from "../../../components/LanguageContext";

export default function AlbumManagement({
  albums,
  photos,
}: {
  albums: AdminAlbumView[];
  photos: AdminAlbumPhoto[];
}) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<AlbumVisibility>("private");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function addAlbum(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const result = await createAlbum({ name, description, visibility, coverPhotoId: null });
    setBusy(false);
    if (!result.ok) {
      setError(isEnglish ? result.error : "មិនអាចបង្កើតអាល់ប៊ុមបានទេ។ សូមពិនិត្យឈ្មោះ និងសាកល្បងម្ដងទៀត។");
      return;
    }
    setName("");
    setDescription("");
    setVisibility("private");
    setMessage(isEnglish ? "Album created." : "បានបង្កើតអាល់ប៊ុម។");
    router.refresh();
  }

  async function moveAlbum(index: number, direction: -1 | 1) {
    const destination = index + direction;
    if (destination < 0 || destination >= albums.length || busy) return;
    const orderedIds = albums.map((album) => album.id);
    [orderedIds[index], orderedIds[destination]] = [
      orderedIds[destination],
      orderedIds[index],
    ];
    setBusy(true);
    setError("");
    const result = await reorderAlbums(orderedIds);
    setBusy(false);
    if (!result.ok) {
      setError(isEnglish ? result.error : "មិនអាចរៀបលំដាប់អាល់ប៊ុមបានទេ។");
      return;
    }
    router.refresh();
  }

  return (
    <section
      aria-labelledby="admin-albums-heading"
      className="mt-10 rounded-[1.75rem] border border-white/10 bg-[#171319]/90 p-5 sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#d8b576]">
            {isEnglish ? "Organize your collection" : "រៀបចំបណ្ដុំរូបថត"}
          </p>
          <h2 id="admin-albums-heading" className="mt-2 font-serif text-3xl">
            {isEnglish ? "Albums" : "អាល់ប៊ុម"}
          </h2>
        </div>
        <p className="text-sm text-slate-400">
          {isEnglish
            ? "Photos stay in their current storage location."
            : "រូបថតនៅតែរក្សាទុកនៅទីតាំងដដែល។"}
        </p>
      </div>

      <form
        onSubmit={addAlbum}
        className="grid gap-4 rounded-2xl border border-[#d8a7b1]/20 bg-black/15 p-4 sm:grid-cols-2 sm:p-5"
      >
        <label className="space-y-1.5 text-xs text-slate-400">
          <span>{isEnglish ? "Album name" : "ឈ្មោះអាល់ប៊ុម"}</span>
          <input
            required
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <label className="space-y-1.5 text-xs text-slate-400">
          <span>{isEnglish ? "Visibility" : "ភាពមើលឃើញ"}</span>
          <select
            value={visibility}
            onChange={(event) => setVisibility(event.target.value as AlbumVisibility)}
            className="w-full rounded-lg border border-white/10 bg-[#171319] px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
          >
            <option value="private">{isEnglish ? "Private" : "ឯកជន"}</option>
            <option value="public">{isEnglish ? "Public" : "សាធារណៈ"}</option>
          </select>
        </label>
        <label className="space-y-1.5 text-xs text-slate-400 sm:col-span-2">
          <span>{isEnglish ? "Description" : "ការពិពណ៌នា"}</span>
          <textarea
            rows={2}
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="w-full resize-y rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
          <p role="status" className="text-sm text-[#edc5cb]">
            {message}
          </p>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-gradient-to-r from-[#c98092] to-[#d8b576] px-5 py-2.5 text-sm font-medium text-[#1b1317] transition hover:brightness-110 disabled:opacity-50"
          >
            {busy
              ? isEnglish
                ? "Saving…"
                : "កំពុងរក្សាទុក..."
              : isEnglish
                ? "Create album"
                : "បង្កើតអាល់ប៊ុម"}
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-rose-200/20 bg-rose-200/[0.05] p-3 text-sm text-rose-100">
          {error}
        </p>
      )}

      {albums.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-slate-400">
          {isEnglish ? "No albums yet. Create one to start organizing photos." : "មិនទាន់មានអាល់ប៊ុមទេ។ បង្កើតអាល់ប៊ុមដើម្បីរៀបចំរូបថត។"}
        </p>
      ) : (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {albums.map((album, index) => (
            <AlbumEditor
              key={album.id}
              album={album}
              photos={photos.filter((photo) => photo.album_id === album.id)}
              position={index}
              total={albums.length}
              busy={busy}
              isEnglish={isEnglish}
              onReorder={moveAlbum}
              onChanged={() => router.refresh()}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function AlbumEditor({
  album,
  photos,
  position,
  total,
  busy,
  isEnglish,
  onReorder,
  onChanged,
}: {
  album: AdminAlbumView;
  photos: AdminAlbumPhoto[];
  position: number;
  total: number;
  busy: boolean;
  isEnglish: boolean;
  onReorder: (index: number, direction: -1 | 1) => Promise<void>;
  onChanged: () => void;
}) {
  const [name, setName] = useState(album.name);
  const [description, setDescription] = useState(album.description);
  const [visibility, setVisibility] = useState<AlbumVisibility>(album.visibility);
  const [coverPhotoId, setCoverPhotoId] = useState(album.cover_photo_id ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const readyPhotos = photos.filter((photo) => photo.status === "ready");
  const coverOptions =
    visibility === "public"
      ? readyPhotos.filter((photo) => photo.visibility === "public")
      : readyPhotos;

  async function saveAlbum() {
    setSaving(true);
    setMessage("");
    setError("");
    const result = await updateAlbum(album.id, {
      name,
      description,
      visibility,
      coverPhotoId: coverPhotoId || null,
    });
    setSaving(false);
    if (!result.ok) {
      setError(isEnglish ? result.error : "មិនអាចរក្សាទុកការផ្លាស់ប្ដូរអាល់ប៊ុមបានទេ។");
      return;
    }
    setMessage(isEnglish ? "Album saved." : "បានរក្សាទុកអាល់ប៊ុម។");
    onChanged();
  }

  async function removeAlbum() {
    if (album.photoCount > 0) return;
    const confirmed = window.confirm(
      isEnglish
        ? `Delete the empty album "${album.name}"?`
        : `លុបអាល់ប៊ុមទទេ "${album.name}" ឬ?`,
    );
    if (!confirmed) return;
    setSaving(true);
    setError("");
    const result = await deleteAlbum(album.id);
    setSaving(false);
    if (!result.ok) {
      setError(isEnglish ? result.error : "មិនអាចលុបអាល់ប៊ុមបានទេ។ ត្រូវប្រាកដថាវាទទេ។");
      return;
    }
    onChanged();
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-black/15">
      {album.cover_photo_id ? (
        <div className="relative aspect-[16/7] bg-black/20">
          <Image
            src={`/api/admin/photos/${album.cover_photo_id}/image`}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs text-white backdrop-blur">
            {album.photoCount} {isEnglish ? "photos" : "រូបថត"}
          </span>
        </div>
      ) : (
        <div className="flex aspect-[16/7] items-end bg-gradient-to-br from-[#d8a7b1]/20 via-[#211a22] to-[#d8b576]/10 p-4">
          <span className="rounded-full border border-white/15 bg-black/35 px-3 py-1 text-xs text-white">
            {album.photoCount} {isEnglish ? "photos" : "រូបថត"}
          </span>
        </div>
      )}
      <div className="space-y-4 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs text-slate-400">
            <span>{isEnglish ? "Album name" : "ឈ្មោះអាល់ប៊ុម"}</span>
            <input
              value={name}
              maxLength={120}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
            />
          </label>
          <label className="space-y-1.5 text-xs text-slate-400">
            <span>{isEnglish ? "Visibility" : "ភាពមើលឃើញ"}</span>
            <select
              value={visibility}
              onChange={(event) => {
                setVisibility(event.target.value as AlbumVisibility);
                if (
                  event.target.value === "public" &&
                  !readyPhotos.some(
                    (photo) =>
                      photo.id === coverPhotoId && photo.visibility === "public",
                  )
                ) {
                  setCoverPhotoId("");
                }
              }}
              className="w-full rounded-lg border border-white/10 bg-[#171319] px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
            >
              <option value="private">{isEnglish ? "Private" : "ឯកជន"}</option>
              <option value="public">{isEnglish ? "Public" : "សាធារណៈ"}</option>
            </select>
          </label>
          <label className="space-y-1.5 text-xs text-slate-400 sm:col-span-2">
            <span>{isEnglish ? "Description" : "ការពិពណ៌នា"}</span>
            <textarea
              rows={2}
              maxLength={2000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full resize-y rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
            />
          </label>
          <label className="space-y-1.5 text-xs text-slate-400 sm:col-span-2">
            <span>{isEnglish ? "Cover photo" : "រូបថតគម្រប"}</span>
            <select
              value={coverPhotoId}
              onChange={(event) => setCoverPhotoId(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#171319] px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
            >
              <option value="">{isEnglish ? "No cover photo" : "គ្មានរូបថតគម្រប"}</option>
              {coverOptions.map((photo) => (
                <option key={photo.id} value={photo.id}>{photo.title}</option>
              ))}
            </select>
          </label>
        </div>
        {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
        {message && <p role="status" className="text-sm text-[#edc5cb]">{message}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void onReorder(position, -1)}
              disabled={busy || position === 0}
              aria-label={isEnglish ? `Move ${album.name} up` : `ផ្លាស់ទី ${album.name} ឡើងលើ`}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-slate-300 transition hover:border-[#d8b576]/40 disabled:opacity-30"
            >
              ↑
            </button>
            <button
              type="button"
              onClick={() => void onReorder(position, 1)}
              disabled={busy || position === total - 1}
              aria-label={isEnglish ? `Move ${album.name} down` : `ផ្លាស់ទី ${album.name} ចុះក្រោម`}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-slate-300 transition hover:border-[#d8b576]/40 disabled:opacity-30"
            >
              ↓
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void saveAlbum()}
              disabled={saving || busy}
              className="rounded-full border border-[#d8a7b1]/40 px-4 py-2 text-sm text-[#edc5cb] transition hover:bg-rose-200/10 disabled:opacity-40"
            >
              {isEnglish ? "Save album" : "រក្សាទុក"}
            </button>
            <button
              type="button"
              onClick={() => void removeAlbum()}
              disabled={saving || busy || album.photoCount > 0}
              title={
                album.photoCount > 0
                  ? isEnglish
                    ? "Move or delete photos before deleting this album."
                    : "ផ្លាស់ទី ឬលុបរូបថតមុននឹងលុបអាល់ប៊ុមនេះ។"
                  : undefined
              }
              className="rounded-full border border-rose-300/20 px-4 py-2 text-sm text-rose-200/80 transition hover:bg-rose-200/10 disabled:opacity-35"
            >
              {isEnglish ? "Delete empty album" : "លុបអាល់ប៊ុមទទេ"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
