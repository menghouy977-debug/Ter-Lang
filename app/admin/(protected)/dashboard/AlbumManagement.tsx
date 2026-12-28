"use client";
import PhotoOrder from "./PhotoOrder";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  AdminAlbumPhoto,
  AdminAlbumView,
} from "../../../../lib/albums/admin";
import type { AlbumVisibility } from "../../../../lib/supabase/database.types";
import type { PhotoContentType } from "../../../../lib/supabase/database.types";
import { MAX_PHOTO_BYTES } from "../../../../lib/photos/validation";
import { createSupabaseBrowserClient } from "../../../../lib/supabase/browser";
import { getPublicSupabaseConfig } from "../../../../lib/supabase/env";
import {
  beginAlbumCoverUpload,
  cancelAlbumCoverUpload,
  completeAlbumCoverUpload,
  createAlbum,
  deleteAlbum,
  removeAlbumCover,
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
    const result = await createAlbum({
      name,
      description,
      visibility,
      coverPhotoId: null,
      coverUploadId: null,
    });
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

  async function moveAlbum(index: number, direction: number) {
    const destination = index + direction;
    if (destination < 0 || destination >= albums.length || busy) return;
    const orderedIds = albums.map((album) => album.id);
    orderedIds.splice(destination,0,...orderedIds.splice(index,1));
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

      <details className="rounded-2xl border border-[#d8b576]/25 bg-[#d8b576]/5 p-3">
        <summary className="cursor-pointer rounded-xl px-3 py-2 text-sm font-semibold text-[#f4d9aa]">{isEnglish?"+ Create new album":"+ បង្កើតអាល់ប៊ុមថ្មី"}</summary>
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
      </details>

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
        <div className="mt-6 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {albums.map((album, index) => (
            <div key={album.id} onDragOver={e=>{if(e.dataTransfer.types.includes("application/x-memory-album"))e.preventDefault()}} onDrop={e=>{
 const id=e.dataTransfer.getData("application/x-memory-album");
 const source=albums.findIndex(a=>a.id===id)
 if(source>=0&&source!==index){e.preventDefault();void moveAlbum(source,index-source)}
 }}>
 <div className="cursor-grab px-2 py-3 text-sm" draggable onDragStart={e=>e.dataTransfer.setData("application/x-memory-album",album.id)}>⠿ {isEnglish?"Drag to reorder albums":"អូសដើម្បីតម្រៀបអាល់ប៊ុម"} · {index+1}</div>
 <AlbumEditor
              album={album}
              photos={photos.filter((photo) => photo.album_id === album.id)}
              position={index}
              total={albums.length}
              busy={busy}
              isEnglish={isEnglish}
              onReorder={moveAlbum}
              onChanged={() => router.refresh()}
            /></div>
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
  const [coverUploadId, setCoverUploadId] = useState(album.cover_upload_id ?? "");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const readyPhotos = photos.filter((photo) => photo.status === "ready");
  const coverOptions =
    visibility === "public"
      ? readyPhotos.filter((photo) => photo.visibility === "public")
      : readyPhotos;

  useEffect(() => {
    return () => {
      if (coverPreview?.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
    };
  }, [coverPreview]);

  function contentTypeFor(file: File): PhotoContentType | null {
    const supported: PhotoContentType[] = ["image/jpeg", "image/png", "image/webp"];
    if (supported.includes(file.type as PhotoContentType)) {
      return file.type as PhotoContentType;
    }
    if (file.type) return null;
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
    if (extension === "png") return "image/png";
    if (extension === "webp") return "image/webp";
    return null;
  }

  function selectCover(file: File | undefined) {
    if (!file) return;
    const contentType = contentTypeFor(file);
    if (!contentType || file.size < 1 || file.size > MAX_PHOTO_BYTES) {
      setError(
        isEnglish
          ? "Choose a JPG, PNG, or WebP image up to 10 MB."
          : "សូមជ្រើសរើសរូបភាព JPG, PNG ឬ WebP ដែលមានទំហំមិនលើស ១០ MB។",
      );
      if (coverInput.current) coverInput.current.value = "";
      return;
    }
    setError("");
    setMessage("");
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  }

  function localizeCoverError(text: string) {
    if (isEnglish) return text;
    if (text.includes("Storage")) {
      return "Storage បានបដិសេធការផ្ទុក។ សូមពិនិត្យគណនីអ្នកគ្រប់គ្រង និងអនុវត្ត migration សម្រាប់រូបថតគម្រប។";
    }
    if (text.includes("session") || text.includes("authorized admin")) {
      return "វគ្គអ្នកគ្រប់គ្រងមិនត្រឹមត្រូវទេ។ សូមចូលគណនីអ្នកគ្រប់គ្រងម្ដងទៀត។";
    }
    if (text.includes("cleanup")) {
      return "ការផ្ទុករូបថតគម្របបានបរាជ័យ ហើយការសម្អាតឯកសារមិនទាន់បញ្ចប់ទេ។";
    }
    if (text.includes("verify") || text.includes("verification")) {
      return "ការផ្ទៀងផ្ទាត់រូបថតគម្របបានបរាជ័យ។";
    }
    return "ការផ្ទុក ឬការរក្សាទុករូបថតគម្របបានបរាជ័យ។ សូមព្យាយាមម្ដងទៀត។";
  }

  function localizeCleanupWarning(warning: string | undefined, success: string) {
    if (!warning) return success;
    return isEnglish
      ? warning
      : "បានរក្សាទុករូបថតគម្របថ្មី ប៉ុន្តែមិនអាចសម្អាតឯកសារគម្របចាស់បានទេ។";
  }

  async function uploadCover() {
    if (!coverFile) return;
    const contentType = contentTypeFor(coverFile);
    if (!contentType) return;
    setSaving(true);
    setUploadProgress(0);
    setError("");
    setMessage("");
    let pendingId: string | null = null;
    try {
      const prepared = await beginAlbumCoverUpload(album.id, {
        contentType,
        fileSize: coverFile.size,
      });
      if (!prepared.ok) throw new Error(prepared.error);
      const uploadData = prepared.data;
      if (!uploadData) throw new Error("Cover upload preparation returned no upload details.");
      pendingId = uploadData.id;

      const client = createSupabaseBrowserClient();
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      const session = sessionData.session;
      if (sessionError || !session) {
        throw new Error(isEnglish ? "No active admin session was found." : "រកមិនឃើញវគ្គអ្នកគ្រប់គ្រងសកម្មទេ។");
      }
      const { data: userData, error: userError } = await client.auth.getUser(
        session.access_token,
      );
      if (userError || userData.user?.id !== uploadData.userId) {
        throw new Error(isEnglish ? "The browser session does not match the authorized admin." : "វគ្គកម្មវិធីរុករកមិនត្រូវនឹងអ្នកគ្រប់គ្រងដែលបានអនុញ្ញាតទេ។");
      }

      const { url, publishableKey } = getPublicSupabaseConfig();
      const encodedPath = uploadData.storagePath
        .split("/")
        .map((part) => encodeURIComponent(part))
        .join("/");
      await new Promise<void>((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open(
          "POST",
          `${url.replace(/\/$/, "")}/storage/v1/object/memories/${encodedPath}`,
        );
        request.setRequestHeader("apikey", publishableKey);
        request.setRequestHeader("Authorization", `Bearer ${session.access_token}`);
        request.setRequestHeader("Content-Type", contentType);
        request.setRequestHeader("x-upsert", "false");
        request.timeout = 120_000;
        request.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            setUploadProgress(Math.round((event.loaded / event.total) * 100));
          }
        };
        request.onload = () => {
          if (request.status >= 200 && request.status < 300) {
            resolve();
          } else {
            reject(
              new Error(
                request.status === 401 || request.status === 403
                  ? "Storage denied this upload. Verify the admin session and apply the cover upload migration."
                  : `Storage rejected the cover upload (${request.status || "network error"}).`,
              ),
            );
          }
        };
        request.onerror = () => reject(new Error("Network error during the cover upload."));
        request.ontimeout = () => reject(new Error("The cover upload timed out."));
        request.send(coverFile);
      });

      const completed = await completeAlbumCoverUpload(pendingId);
      if (!completed.ok) throw new Error(completed.error);
      setCoverUploadId(pendingId);
      setCoverPhotoId("");
      setCoverFile(null);
      setCoverPreview(null);
      if (coverInput.current) coverInput.current.value = "";
      setMessage(
        localizeCleanupWarning(
          completed.data?.cleanupWarning,
          isEnglish ? "Cover uploaded and saved." : "បានផ្ទុក និងរក្សាទុករូបថតគម្រប។",
        ),
      );
      onChanged();
    } catch (uploadError) {
      const text =
        uploadError instanceof Error
          ? uploadError.message
          : "The cover upload failed.";
      if (pendingId) {
        let cleanupFailed = false;
        try {
          const cleanup = await cancelAlbumCoverUpload(pendingId);
          cleanupFailed = !cleanup.ok;
        } catch {
          cleanupFailed = true;
        }
        if (cleanupFailed) {
          setError(
            localizeCoverError(
              `${text} ${isEnglish ? "Pending upload cleanup also needs attention." : "cleanup"}`,
            ),
          );
        } else {
          setError(localizeCoverError(text));
        }
      } else {
        setError(localizeCoverError(text));
      }
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  }

  async function clearCover() {
    setSaving(true);
    setError("");
    setMessage("");
    if (coverUploadId) {
      const result = await removeAlbumCover(album.id);
      setSaving(false);
      if (!result.ok) {
        setError(
          isEnglish
            ? result.error
            : result.stage === "cleanup"
              ? "ដករូបថតគម្របចេញពីអាល់ប៊ុមបានហើយ ប៉ុន្តែការសម្អាតឯកសារមិនទាន់បញ្ចប់ទេ។"
              : "មិនអាចដករូបថតគម្របចេញបានទេ។",
        );
        return;
      }
      setCoverUploadId("");
      setCoverPhotoId("");
      setMessage(isEnglish ? "Cover removed." : "បានដករូបថតគម្របចេញ។");
      onChanged();
      return;
    }

    const result = await updateAlbum(album.id, {
      name,
      description,
      visibility,
      coverPhotoId: null,
      coverUploadId: null,
    });
    setSaving(false);
    if (!result.ok) {
      setError(
        isEnglish
          ? result.error
          : "មិនអាចដករូបថតគម្របចេញបានទេ។",
      );
      return;
    }
    setCoverPhotoId("");
    setMessage(isEnglish ? "Cover removed." : "បានដករូបថតគម្របចេញ។");
    onChanged();
  }

  async function saveAlbum() {
    setSaving(true);
    setMessage("");
    setError("");
    const result = await updateAlbum(album.id, {
      name,
      description,
      visibility,
      coverPhotoId: coverPhotoId || null,
      coverUploadId: coverUploadId || null,
    });
    setSaving(false);
    if (!result.ok) {
      setError(isEnglish ? result.error : "មិនអាចរក្សាទុកការផ្លាស់ប្ដូរអាល់ប៊ុមបានទេ។");
      return;
    }
    setMessage(
      localizeCleanupWarning(
        result.data?.cleanupWarning,
        isEnglish ? "Album saved." : "បានរក្សាទុកអាល់ប៊ុម។",
      ),
    );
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
      {coverPreview || coverUploadId || coverPhotoId ? (
        <div className="relative aspect-[16/7] bg-black/20">
          <Image
            src={
              coverPreview ??
              (coverUploadId
                ? `/api/admin/albums/${album.id}/cover`
                : `/api/admin/photos/${coverPhotoId}/image`)
            }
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
      <div className="flex items-start justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div className="min-w-0">
          <h3 className="break-words font-semibold">{album.name}</h3>
          <p className="mt-1 text-xs text-slate-400">{album.photoCount} {isEnglish?"photos":"រូបថត"} · {album.visibility==="public"?(isEnglish?"Public":"សាធារណៈ"):(isEnglish?"Private":"ឯកជន")}</p>
        </div>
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
      </div>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-[#f4d9aa] hover:bg-white/5"><span>{isEnglish?"Edit album & cover":"កែអាល់ប៊ុម និងរូបគម្រប"}</span><span aria-hidden className="transition group-open:rotate-180">⌄</span></summary>
      <div className="space-y-4 p-4 sm:p-5">{readyPhotos.length>1&&<PhotoOrder key={readyPhotos.map(p=>p.id).join()} album={album.id} photos={readyPhotos} en={isEnglish}/>}
        <div className="grid gap-3 sm:grid-cols-1">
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
              onChange={(event) => {
                setCoverPhotoId(event.target.value);
                setCoverUploadId("");
              }}
              className="w-full rounded-lg border border-white/10 bg-[#171319] px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
            >
              <option value="">{isEnglish ? "No cover photo" : "គ្មានរូបថតគម្រប"}</option>
              {coverOptions.map((photo) => (
                <option key={photo.id} value={photo.id}>{photo.title}</option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            <input
              ref={coverInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              className="sr-only"
              onChange={(event) => selectCover(event.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => coverInput.current?.click()}
              disabled={saving || busy}
              className="rounded-full border border-[#d8a7b1]/40 px-4 py-2 text-sm text-[#edc5cb] transition hover:bg-rose-200/10 disabled:opacity-40"
            >
              {isEnglish ? "Upload Cover Photo" : "ផ្ទុករូបថតគម្រប"}
            </button>
            {coverFile && (
              <>
                <span className="max-w-full truncate text-xs text-slate-400">
                  {coverFile.name} · {(coverFile.size / 1024 / 1024).toFixed(1)} MB
                </span>
                <button
                  type="button"
                  onClick={() => void uploadCover()}
                  disabled={saving || busy}
                  className="rounded-full bg-gradient-to-r from-[#c98092] to-[#d8b576] px-4 py-2 text-sm font-medium text-[#1b1317] disabled:opacity-50"
                >
                  {isEnglish ? "Upload and save cover" : "ផ្ទុក និងរក្សាទុករូបថតគម្រប"}
                </button>
              </>
            )}
            {(coverUploadId || coverPhotoId) && (
              <button
                type="button"
                onClick={() => void clearCover()}
                disabled={saving || busy}
                className="rounded-full border border-rose-300/20 px-4 py-2 text-sm text-rose-200/80 transition hover:bg-rose-200/10 disabled:opacity-40"
              >
                {isEnglish ? "Remove cover" : "ដករូបថតគម្រប"}
              </button>
            )}
          </div>
          {coverPreview && (
            <p className="text-xs text-slate-400 sm:col-span-2">
              {isEnglish
                ? "Preview shown. The current cover remains unchanged until upload completes."
                : "នេះជាការមើលជាមុន។ រូបថតគម្របបច្ចុប្បន្ននៅដដែលរហូតដល់ការផ្ទុកបញ្ចប់។"}
            </p>
          )}
          {uploadProgress !== null && (
            <div className="space-y-1 sm:col-span-2">
              <div className="flex justify-between text-xs text-slate-400">
                <span>{isEnglish ? "Uploading cover" : "កំពុងផ្ទុករូបថតគម្រប"}</span>
                <span>{uploadProgress}%</span>
              </div>
              <progress
                value={uploadProgress}
                max={100}
                className="h-2 w-full accent-[#c98092]"
                aria-label={isEnglish ? "Cover upload progress" : "វឌ្ឍនភាពផ្ទុករូបថតគម្រប"}
              />
            </div>
          )}
        </div>
        {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
        {message && <p role="status" className="text-sm text-[#edc5cb]">{message}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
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
              disabled={saving || busy || album.photoCount > 0 || Boolean(coverUploadId)}
              title={
                coverUploadId
                  ? isEnglish
                    ? "Remove the uploaded cover before deleting this album."
                    : "ដករូបថតគម្របដែលបានផ្ទុកចេញ មុននឹងលុបអាល់ប៊ុមនេះ។"
                  : album.photoCount > 0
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
      </details>
    </article>
  );
}
