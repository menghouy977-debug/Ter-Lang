"use client";

import {setFocus} from '../../library-actions';
import {duplicateTitle} from "../../../../lib/photos/duplicate";
import { MORE_MEMORIES_ALBUM_ID, MORE_MEMORIES_ALBUM_SLUG } from "../../../../lib/photos/destinations";
import Bulk from "./Bulk";
import DateReview from "./DateReview";
import {photoSuggestion,type Suggestion} from "../../../../lib/photos/dateSuggestion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { photoViewFromHash, pushAdminHash, photoUploadExitReason, resolveUploadBatchAlbum } from "../../navigationState";
import type { AdminAlbumOption } from "../../../../lib/albums/admin";
import type { AdminPhotoView } from "../../../../lib/photos/admin";
import {
  MAX_PHOTO_BYTES,
  MAX_PHOTO_DESCRIPTION_LENGTH,
  MAX_PHOTO_TITLE_LENGTH,
  PHOTO_CATEGORIES,
  type PhotoMetadataInput,
} from "../../../../lib/photos/validation";
import type {
  PhotoCategory,
  PhotoContentType,
  PhotoVisibility,
} from "../../../../lib/supabase/database.types";
import { getPublicSupabaseConfig } from "../../../../lib/supabase/env";
import { createSupabaseBrowserClient } from "../../../../lib/supabase/browser";
import {
  beginPhotoUpload,
  cancelPhotoUpload,
  completePhotoUpload,
  deletePhoto, binAction,
  updatePhoto,
} from "../../actions";
import { useLanguage } from "../../../components/LanguageContext";
import { libraryScopes, matchesLibraryScope, isInPhotoBin as inBin, type LibraryScope } from "../../../../lib/photos/libraryScope";
import { matchesGalleryText } from "../../../../lib/gallerySearch";

type UploadDraft = {
  key: string;
  file: File;
  preview: string;
  contentType: PhotoContentType;
  title: string;
  description: string;
  memoryDate: string;
  suggestion?: Suggestion|null;
  category: PhotoCategory;
  albumId: string;
  visibility: PhotoVisibility;
  progress: number;
  status: "queued" | "uploading" | "complete" | "error";
  error?: string;
};

type UploadStage = "identity" | "storage" | "metadata" | "verification" | "finalize" | "cleanup" | "album" | "cover";

class PhotoUploadError extends Error {
  constructor(
    message: string,
    readonly stage: UploadStage,
  ) {
    super(message);
    this.name = "PhotoUploadError";
  }
}

const CATEGORY_LABELS: Record<PhotoCategory, { en: string; km: string }> = {
  trip: { en: "Trips", km: "ដំណើរកម្សាន្ត" },
  graduation: { en: "Graduation", km: "បញ្ចប់ការសិក្សា" },
  future: { en: "Our Future", km: "អនាគតរួមគ្នា" },
  other: { en: "Other", km: "ផ្សេងៗ" },
};

function getContentType(file: File): PhotoContentType | null {
  const allowed: PhotoContentType[] = ["image/jpeg", "image/png", "image/webp"];
  if (allowed.includes(file.type as PhotoContentType)) {
    return file.type as PhotoContentType;
  }
  if (file.type) return null;

  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  return null;
}

async function uploadWithProgress(
  file: File,
  storagePath: string,
  contentType: PhotoContentType,
  expectedUserId: string,
  onProgress: (progress: number) => void,
) {
  const client = createSupabaseBrowserClient();
  const { data, error } = await client.auth.getSession();
  if (error || !data.session) {
    throw new PhotoUploadError("No active Supabase session was found.", "identity");
  }

  const { data: verified, error: verificationError } = await client.auth.getUser(
    data.session.access_token,
  );
  if (
    verificationError ||
    !verified.user ||
    verified.user.id !== expectedUserId
  ) {
    throw new PhotoUploadError(
      "The active browser session does not match the authorized admin session.",
      "identity",
    );
  }

  const { url, publishableKey } = getPublicSupabaseConfig();
  const encodedPath = storagePath
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");

  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open(
      "POST",
      `${url.replace(/\/$/, "")}/storage/v1/object/memories/${encodedPath}`,
    );
    request.setRequestHeader("apikey", publishableKey);
    request.setRequestHeader("Authorization", `Bearer ${data.session.access_token}`);
    request.setRequestHeader("Content-Type", contentType);
    request.setRequestHeader("cache-control", "max-age=3600");
    request.setRequestHeader("x-upsert", "false");
    request.timeout = 120_000;
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        onProgress(100);
        resolve();
        return;
      }

      let detail = "";
      try {
        const body = JSON.parse(request.responseText) as {
          message?: string;
          error?: string;
        };
        detail = body.message || body.error || "";
      } catch {
        detail = "";
      }
      const isRlsError =
        request.status === 401 ||
        request.status === 403 ||
        /row-level security|row level security|rls/i.test(detail);
      reject(
        new PhotoUploadError(
          isRlsError
            ? `Storage rejected the object insert under its row policies (${request.status || "authorization"}). Verify the admin session and apply the photo upload policy migration.`
            : `Storage rejected the object insert (${request.status || "network error"}).`,
          "storage",
        ),
      );
    };
    request.onerror = () =>
      reject(new PhotoUploadError("Network error during the storage insert.", "storage"));
    request.ontimeout = () =>
      reject(new PhotoUploadError("Storage insert timed out.", "storage"));
    request.send(file);
  });
}

function localizeError(error: string, isEnglish: boolean) {
  if (isEnglish) return error;
  if (error.includes("Title must")) return "ចំណងជើងត្រូវមានពី ១ ដល់ ១៦០ តួអក្សរ។";
  if (error.includes("Description must")) return "ការពិពណ៌នាវែងពេក។";
  if (error.includes("valid memory date")) return "សូមជ្រើសរើសកាលបរិច្ឆេទត្រឹមត្រូវ។";
  if (error.includes("visibility")) return "សូមជ្រើសរើសភាពមើលឃើញត្រឹមត្រូវ។";
  if (error.includes("category")) return "សូមជ្រើសរើសប្រភេទរូបថតត្រឹមត្រូវ។";
  if (error.includes("10 MB") || error.includes("supported image")) {
    return "ប្រើរូបភាព JPG, PNG ឬ WebP ដែលមានទំហំមិនលើស ១០ MB។";
  }
  return "មិនអាចបញ្ចប់សកម្មភាពនេះបានទេ។ សូមព្យាយាមម្ដងទៀត។";
}

function formatUploadError(error: unknown, isEnglish: boolean) {
  const stage =
    error instanceof PhotoUploadError ? error.stage : undefined;
  const message = error instanceof Error ? error.message : "Photo upload failed.";

  if (!isEnglish && stage === "identity") {
    return `ផ្ទៀងផ្ទាត់គណនីបានបរាជ័យ៖ ${message.includes("authorized admin") ? "គណនីកម្មវិធីរុករកមិនត្រូវគ្នានឹងអ្នកគ្រប់គ្រងដែលបានអនុញ្ញាតទេ។" : "សូមចូលគណនីអ្នកគ្រប់គ្រងម្ដងទៀត។"}`;
  }
  if (!isEnglish && stage === "storage") {
    return `ការរក្សាទុកក្នុង Storage ត្រូវបានបដិសេធ៖ ${message.includes("row policies") ? "សិទ្ធិ RLS បានបដិសេធការបង្កើតវត្ថុ។ សូមផ្ទៀងផ្ទាត់គណនីអ្នកគ្រប់គ្រង និងអនុវត្ត migration គោលការណ៍ upload។" : "ការបង្កើតវត្ថុក្នុង Storage បានបរាជ័យ។"}`;
  }
  if (!isEnglish && stage === "metadata") {
    return "ការបង្កើតកំណត់ត្រារូបថតកំពុងរង់ចាំបានបរាជ័យ។";
  }
  if (!isEnglish && stage === "verification") {
    return "ការផ្ទៀងផ្ទាត់រូបភាពដែលបានផ្ទុកបានបរាជ័យ។";
  }
  if (!isEnglish && stage === "finalize") {
    return "ឯកសារបានផ្ទុក ប៉ុន្តែមិនអាចបញ្ចប់កំណត់ត្រារូបថតបានទេ។";
  }
  if (!isEnglish && stage === "cleanup") {
    return "ការសម្អាតឯកសារផ្នែកខ្លះមិនបានបញ្ចប់ទេ។ សូមពិនិត្យធាតុដែលកំពុងរង់ចាំនៅក្នុង Manage Photos។";
  }
  if (!isEnglish && stage === "album") {
    return "សកម្មភាពអាល់ប៊ុមបានបរាជ័យ។ សូមផ្ទៀងផ្ទាត់អាល់ប៊ុម ហើយសាកល្បងម្ដងទៀត។";
  }

  if (stage === "identity") return `Account verification failed: ${message}`;
  if (stage === "storage") return `Storage object insert failed: ${message}`;
  if (stage === "metadata") return `Pending metadata insert failed: ${message}`;
  if (stage === "verification") return `Uploaded-file verification failed: ${message}`;
  if (stage === "finalize") return `Photo finalization failed: ${message}`;
  if (stage === "cleanup") return `Partial-upload cleanup failed: ${message}`;
  if (stage === "album") return `Album operation failed: ${message}`;
  return localizeError(message, isEnglish);
}

export default function PhotoManagement({
  photos,
  albums,
}: {
  photos: AdminPhotoView[];
  albums: AdminAlbumOption[];
}) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const router = useRouter();
  const [drafts, setDrafts] = useState<UploadDraft[]>([]);
  const [photoView,setPhotoView]=useState<"upload"|"manage">("upload");
  const [filterAlbumId, setFilterAlbumId] = useState("");
  const [term,setTerm]=useState("");
  const [scope,setScope]=useState<LibraryScope>("");
  const [destinationFilter,setDestinationFilter]=useState<"all"|"albums"|"more">("all");
  useEffect(()=>{
    let frame=0, scrollFrame=0;
    const applyHash=()=>{
      cancelAnimationFrame(frame); cancelAnimationFrame(scrollFrame);
      frame=requestAnimationFrame(()=>{
        const target=window.location.hash.slice(1);
        setPhotoView(photoViewFromHash(window.location.hash));
        if(target==="dates") {setScope("missing");setTerm("");setFilterAlbumId("");setDestinationFilter("all");}
        if(target)scrollFrame=requestAnimationFrame(()=>{const section=document.getElementById(target);if(section instanceof HTMLDetailsElement) section.open=true;section?.scrollIntoView({block:"start",behavior:"instant"});});
      });
    };
    applyHash();window.addEventListener("hashchange",applyHash);window.addEventListener("popstate",applyHash);
    return()=>{cancelAnimationFrame(frame);cancelAnimationFrame(scrollFrame);window.removeEventListener("hashchange",applyHash);window.removeEventListener("popstate",applyHash)};
  },[]);
  function chooseView(view:"upload"|"manage"){
    setPhotoView(view); pushAdminHash("#"+view);
  }
  const albumPicker = useRef<HTMLInputElement>(null);
  const moreMemoriesPicker = useRef<HTMLInputElement>(null);
  const normalAlbums = albums.filter((album) =>
    album.id !== MORE_MEMORIES_ALBUM_ID && album.slug !== MORE_MEMORIES_ALBUM_SLUG,
  );
  const [selectedBatchAlbum, setSelectedBatchAlbum] = useState("");
  const batchAlbumId = resolveUploadBatchAlbum(selectedBatchAlbum, normalAlbums.map(album => album.id));
  const managementAlbums = albums.map((album) =>
    album.id === MORE_MEMORIES_ALBUM_ID || album.slug === MORE_MEMORIES_ALBUM_SLUG
      ? { ...album, name: isEnglish ? "More memories" : "អនុស្សាវរីយ៍បន្ថែម (More memories)" }
      : album,
  );
  const [selectionError, setSelectionError] = useState("");
  const pause=useRef(false);const [paused,setPaused]=useState(false);
  const [uploading, setUploading] = useState(false);
  const unfinishedCount = drafts.filter(draft => draft.status !== "complete").length;
  const uploadExitReason = photoUploadExitReason(uploading, drafts.map(draft => draft.status));
  useEffect(() => {
    if (!uploadExitReason) return;
    const guard = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [uploadExitReason]);
  const matchingPhotos=photos.filter(p=>(destinationFilter==="all"||(destinationFilter==="more"?p.album_id===MORE_MEMORIES_ALBUM_ID:p.album_id!==MORE_MEMORIES_ALBUM_ID))&&(!filterAlbumId||p.album_id===filterAlbumId)&&matchesGalleryText(term,p.title,p.description,p.memory_date));
  const filtered=matchingPhotos.filter(p=>matchesLibraryScope(p,scope));
  const counts=Object.fromEntries(libraryScopes.map(key=>[key,matchingPhotos.filter(photo=>matchesLibraryScope(photo,key)).length])) as Record<LibraryScope,number>;
  const scopeLabels:Record<LibraryScope,[string,string]>={"":["All photos","រូបថតទាំងអស់"],public:["Public","សាធារណៈ"],private:["Private","ឯកជន"],missing:["Missing dates","ខ្វះកាលបរិច្ឆេទ"],pending:["Pending","រង់ចាំ"],bin:["Recycle bin","ធុងសំរាម"]};
  const filtersActive=!!(term||scope||filterAlbumId||destinationFilter!=="all");
  function chooseScope(key:LibraryScope){setScope(key);if(key!=="missing"&&window.location.hash==="#dates")pushAdminHash("#manage");}
  function clearFilters(){setTerm("");chooseScope("");setFilterAlbumId("");setDestinationFilter("all");}

  const draftsRef = useRef(drafts);

  useEffect(() => {
    draftsRef.current = drafts;
  }, [drafts]);
  useEffect(
    () => () => {
      draftsRef.current.forEach((draft) => URL.revokeObjectURL(draft.preview));
    },
    [],
  );

  function addFiles(files: FileList | null, destination: "album" | "more") {
    if (!files || uploading) return;
    if (destination === "album" && !batchAlbumId) {
      setSelectionError(isEnglish
        ? "Choose a photo album first, or use Upload to More memories."
        : "សូមបង្កើតអាល់ប៊ុមរូបថតជាមុន ឬប្រើ Upload to More memories។");
      return;
    }
    setSelectionError("");
    const accepted: UploadDraft[] = [];
    const errors: string[] = [];

    for (const file of Array.from(files)) {
      const contentType = getContentType(file);
      if (!contentType) {
        errors.push(`${file.name}: ${isEnglish ? "Use JPG, PNG, or WebP." : "ប្រើ JPG, PNG ឬ WebP។"}`);
        continue;
      }
      if (file.size < 1 || file.size > MAX_PHOTO_BYTES) {
        errors.push(`${file.name}: ${isEnglish ? "Maximum size is 10 MB." : "ទំហំអតិបរមា ១០ MB។"}`);
        continue;
      }

      accepted.push({
        key: crypto.randomUUID(),
        file,
        preview: URL.createObjectURL(file),
        contentType,
        title: file.name.replace(/\.[^.]+$/, "").slice(0, MAX_PHOTO_TITLE_LENGTH),
        description: "",
        memoryDate: "",
        category: "other",
        albumId: destination === "more" ? MORE_MEMORIES_ALBUM_ID : batchAlbumId,
        visibility: "private",
        progress: 0,
        status: "queued",
      });
    }

    if (accepted.length) {
      setDrafts((current) => [...current, ...accepted]);
      void (async()=>{for(const item of accepted){const suggestion=await photoSuggestion(item.file,item.file.name).catch(()=>null);if(suggestion)patchDraft(item.key,{suggestion})}})();
    }
    if (errors.length) setSelectionError(errors.join("\n"));
  }

  function patchDraft(key: string, patch: Partial<UploadDraft>) {
    setDrafts((current) =>
      current.map((draft) => (draft.key === key ? { ...draft, ...patch } : draft)),
    );
  }

  function removeDraft(key: string) {
    const draft = drafts.find((item) => item.key === key);
    if (draft) URL.revokeObjectURL(draft.preview);
    setDrafts((current) => current.filter((item) => item.key !== key));
  }

  async function uploadQueued(only?:string) {
    if (uploading) return;
    const queued = drafts.filter(
      (draft) => (!only||only===draft.key)&&(draft.status === "queued" || draft.status === "error"),
    );
    if (!queued.length) return;

    pause.current=false;setPaused(false);setUploading(true);
    const seen=drafts.filter(d=>d.status==="complete");
    let completed = 0;
    for (const draft of queued) {
      if(pause.current)break;
      if (draft.albumId !== MORE_MEMORIES_ALBUM_ID && !normalAlbums.some((album) => album.id === draft.albumId)) {
        patchDraft(draft.key, {
          status: "error",
          error: isEnglish ? "Choose a photo album or More memories before uploading." : "សូមជ្រើសអាល់ប៊ុមរូបថត ឬអនុស្សាវរីយ៍បន្ថែម មុនពេលបង្ហោះ។",
        });
        continue;
      }
      patchDraft(draft.key, { status: "uploading", progress: 0, error: undefined });
      let photoId: string | undefined;
      let failureStage: UploadStage = "metadata";

      try {
        let duplicate:string|null
        try{duplicate=await duplicateTitle(draft.file,seen,photos)}
        catch{duplicate=isEnglish?"Unable to check every existing file":"មិនអាចពិនិត្យឯកសារទាំងអស់"}
        if(duplicate!==null&&!window.confirm(draft.file.name+" — "+(isEnglish?"Possible duplicate":"រូបថតអាចស្ទួន")+" · "+duplicate+"\n"+(isEnglish?"Upload anyway?":"បង្ហោះដែរឬទេ?"))){
          patchDraft(draft.key,{status:"queued",progress:0});continue
        }
        const started = await beginPhotoUpload({
          title: draft.title,
          description: draft.description,
          memoryDate: draft.memoryDate || null,
          category: draft.category,
          visibility: draft.visibility,
          albumId: draft.albumId,
          contentType: draft.contentType,
          fileSize: draft.file.size,
        });
        if (!started.ok || !started.data) {
          const error = new PhotoUploadError(
            started.ok ? "Upload could not be prepared." : started.error,
            started.ok ? "metadata" : started.stage ?? "metadata",
          );
          throw error;
        }
        photoId = started.data.id;
        failureStage = "identity";

        await uploadWithProgress(
          draft.file,
          started.data.storagePath,
          draft.contentType,
          started.data.userId,
          (progress) => patchDraft(draft.key, { progress }),
        );

        failureStage = "finalize";
        const finalized = await completePhotoUpload(photoId);
        if (!finalized.ok) {
          throw new PhotoUploadError(
            finalized.error,
            finalized.stage ?? "finalize",
          );
        }
        patchDraft(draft.key, { status: "complete", progress: 100 });
        seen.push(draft);completed += 1;
      } catch (uploadError) {
        let reportedError = uploadError;
        if (photoId) {
          try {
            const cleanup = await cancelPhotoUpload(photoId);
            if (!cleanup.ok) {
              reportedError = new PhotoUploadError(
                cleanup.error,
                cleanup.stage ?? "cleanup",
              );
            }
          } catch {
            reportedError = new PhotoUploadError(
              "The pending file or record could not be cleaned up.",
              "cleanup",
            );
          }
        } else if (!(uploadError instanceof PhotoUploadError)) {
          reportedError = new PhotoUploadError(
            uploadError instanceof Error
              ? uploadError.message
              : "Unable to prepare the photo record.",
            failureStage,
          );
        }
        patchDraft(draft.key, {
          status: "error",
          error: formatUploadError(reportedError, isEnglish),
        });
      }
    }

    setUploading(false);
    if (completed) router.refresh();
  }

  return (
    <main data-admin-photos data-photo-view={photoView} data-photo-upload-exit={uploadExitReason || undefined} className="px-4 py-7 pb-24 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <p className="text-[10px] uppercase tracking-[0.32em] text-[#d8b576]">
          {isEnglish ? "Your private collection" : "បណ្ដុំរូបថតឯកជនរបស់អ្នក"}
        </p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
          {isEnglish ? "Photo management" : "ការគ្រប់គ្រងរូបថត"}
        </h1>

        <nav data-photo-task-nav className="admin-photo-task-nav mt-5 grid grid-cols-2 items-stretch gap-2 sm:flex sm:flex-wrap sm:items-center" aria-label={isEnglish ? "Photo tasks" : "មុខងាររូបថត"}>
          {(["upload","manage"] as const).map(view=><button key={view} data-photo-task={view} type="button" aria-controls={view} aria-pressed={photoView===view} onClick={()=>chooseView(view)} className={`min-h-11 rounded-lg px-3 py-2 text-sm font-semibold leading-snug transition sm:px-4 ${photoView===view?"bg-[#d8b576]/15 text-[#f4d9aa] ring-1 ring-[#d8b576]/30":"border border-white/15 text-slate-200 hover:bg-white/5"}`}>{view==="upload"?(isEnglish?"Upload photos":"បង្ហោះរូបថត"):(isEnglish?"Manage existing photos":"គ្រប់គ្រងរូបថត")}</button>)}
          {uploadExitReason && <div data-photo-upload-reminder className="col-span-2 flex flex-wrap items-center gap-2 rounded-lg border border-[#d8b576]/25 bg-[#d8b576]/10 px-3 py-2 text-xs text-[#f4d9aa] sm:text-sm">
            <span role="status">{isEnglish ? (uploadExitReason === "uploading" ? "Upload in progress. " : "") + unfinishedCount + " photo(s) not uploaded yet." : unfinishedCount + " រូបថតមិនទាន់បង្ហោះរួច"}</span>
            {photoView === "manage" && <button type="button" onClick={() => chooseView("upload")} className="rounded-md border border-current/30 px-3 py-1.5 font-semibold hover:bg-white/10">{isEnglish ? "Return to upload" : "ត្រឡប់ទៅការបង្ហោះ"}</button>}
          </div>}
        </nav>
        <section
          id="upload" hidden={photoView!=="upload"}
          className="mt-6 scroll-mt-4 sm:scroll-mt-40 rounded-[1.75rem] border border-white/10 bg-[#171319]/90 p-5 sm:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl">
                {isEnglish ? "Upload photos" : "បង្ហោះរូបថត"}
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                {isEnglish
                  ? "JPG, PNG, or WebP · up to 10 MB each. New photos are private by default."
                  : "JPG, PNG ឬ WebP · មិនលើស ១០ MB ក្នុងមួយរូប។ រូបថតថ្មីចាប់ផ្ដើមជាឯកជន។"}
              </p>
            </div>
          </div>

          {normalAlbums.length > 0 && (
            <div className="mt-6 rounded-xl border border-[#d8b576]/25 bg-[#d8b576]/5 p-4">
              <label className="block space-y-1.5 text-sm text-slate-300">
                <span>{isEnglish ? "Album for the next batch" : "អាល់ប៊ុមសម្រាប់រូបថតក្រុមបន្ទាប់"}</span>
                <select data-upload-batch-album value={batchAlbumId} disabled={uploading}
                  onChange={(event) => setSelectedBatchAlbum(event.target.value)}
                  className="min-h-11 w-full rounded-lg border border-white/10 bg-[#171319] px-3 py-2 text-sm text-white focus:border-[#d8b576]/60 disabled:opacity-50">
                  {!batchAlbumId && <option value="" disabled>{isEnglish ? "Select an album first" : "ជ្រើសរើសអាល់ប៊ុមជាមុន"}</option>}
                  {normalAlbums.map(album => <option key={album.id} value={album.id}>{album.name}{album.visibility === "private" ? (isEnglish ? " (Private album)" : " (អាល់ប៊ុមឯកជន)") : ""}</option>)}
                </select>
              </label>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{isEnglish ? "Applies only to newly selected album photos. Existing drafts and More memories stay unchanged; each photo can still be edited individually." : "អនុវត្តតែលើរូបថតអាល់ប៊ុមដែលជ្រើសថ្មី។ រូបថតដែលបានជ្រើសរួច និង More memories មិនផ្លាស់ប្តូរទេ។ អ្នកនៅតែអាចកែរូបថតនីមួយៗបាន។"}</p>
            </div>
          )}
          <div className="mt-6 grid gap-4 sm:grid-cols-2" role="group" aria-label={isEnglish ? "Choose an upload destination" : "ជ្រើសទីតាំងបង្ហោះរូបថត"}>
            <button
              type="button"
              disabled={uploading || !batchAlbumId}
              id="upload-album"
              onClick={() => albumPicker.current?.click()}
              className="group scroll-mt-4 sm:scroll-mt-40 rounded-2xl border border-[#d8b576]/45 bg-[#d8b576]/10 p-5 text-left transition hover:bg-[#d8b576]/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="block font-serif text-xl font-semibold text-[#f2d6a0]">
                {isEnglish ? "Upload to Photo Album" : "បង្ហោះទៅអាល់ប៊ុមរូបថត (Photo Album)"}
              </span>
              <span className="mt-2 block text-sm text-slate-300">
                {isEnglish ? "Add photos to a selected album. They will stay inside that album." : "បន្ថែមរូបថតទៅអាល់ប៊ុមដែលបានជ្រើស។ រូបថតនឹងស្ថិតក្នុងអាល់ប៊ុមនោះ។"}
              </span>
              <span className="mt-4 inline-block rounded-full border border-current/30 px-4 py-2 text-sm text-[#f2d6a0]">
                {isEnglish ? "Choose photos" : "ជ្រើសរូបថត"} →
              </span>
              {normalAlbums.length > 0 && !batchAlbumId && <span className="mt-3 block text-xs text-[#f2d6a0]">{isEnglish ? "Select the album above to choose photos." : "ជ្រើសរើសអាល់ប៊ុមខាងលើជាមុន។"}</span>}
              {normalAlbums.length === 0 && (
                <span className="mt-3 block text-xs text-rose-200">
                  {isEnglish ? "Create a photo album on the dashboard first." : "សូមបង្កើតអាល់ប៊ុមរូបថតនៅផ្ទាំងគ្រប់គ្រងជាមុន។"}
                </span>
              )}
            </button>
            <input
              ref={albumPicker}
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              multiple
              hidden
              disabled={uploading || !batchAlbumId}
              aria-label={isEnglish ? "Choose album photos" : "ជ្រើសរូបថតអាល់ប៊ុម"}
              onChange={(event) => {
                addFiles(event.currentTarget.files, "album");
                event.currentTarget.value = "";
              }}
            />
            <button
              type="button"
              disabled={uploading}
              id="upload-more"
              onClick={() => moreMemoriesPicker.current?.click()}
              className="group scroll-mt-4 sm:scroll-mt-40 rounded-2xl border border-[#d8a7b1]/50 bg-[#d8a7b1]/10 p-5 text-left transition hover:bg-[#d8a7b1]/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="block font-serif text-xl font-semibold text-[#f3cbd1]">
                {isEnglish ? "Upload to More memories" : "បង្ហោះទៅអនុស្សាវរីយ៍បន្ថែម (More memories)"}
              </span>
              <span className="mt-2 block text-sm text-slate-300">
                {isEnglish ? "Add standalone photos to the lower More memories section, without choosing an album." : "បន្ថែមរូបថតដោយឡែកទៅផ្នែកអនុស្សាវរីយ៍បន្ថែមខាងក្រោម ដោយមិនបាច់ជ្រើសអាល់ប៊ុម។"}
              </span>
              <span className="mt-4 inline-block rounded-full border border-current/30 px-4 py-2 text-sm text-[#f3cbd1]">
                {isEnglish ? "Choose photos" : "ជ្រើសរូបថត"} →
              </span>
            </button>
            <input
              ref={moreMemoriesPicker}
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              multiple
              hidden
              disabled={uploading}
              aria-label={isEnglish ? "Choose More memories photos" : "ជ្រើសរូបថតអនុស្សាវរីយ៍បន្ថែម"}
              onChange={(event) => {
                addFiles(event.currentTarget.files, "more");
                event.currentTarget.value = "";
              }}
            />
          </div>
          <p className="mt-3 text-sm text-slate-400">
            {isEnglish ? "Choose Public for photos you want displayed on your website. Private photos remain for admin only." : "ជ្រើសសាធារណៈ (Public) សម្រាប់រូបថតដែលចង់បង្ហាញលើគេហទំព័រ។ រូបថតឯកជនសម្រាប់អ្នកគ្រប់គ្រងតែប៉ុណ្ណោះ។"}
          </p>

          {selectionError && (
            <p role="alert" className="mt-5 whitespace-pre-line rounded-xl border border-rose-200/20 bg-rose-200/[0.05] p-4 text-sm text-rose-100">
              {selectionError}
            </p>
          )}

          <div className="mt-6 space-y-5">
            {drafts.map((draft) => (
              <article
                key={draft.key}
                className="grid gap-5 rounded-2xl border border-white/10 bg-black/15 p-4 sm:grid-cols-[180px_1fr]"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-black/20 sm:aspect-auto sm:min-h-40">
                  <Image src={draft.preview} alt="" fill unoptimized className="object-cover" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5 text-xs text-slate-400">
                    <span>{isEnglish ? "Title" : "ចំណងជើង"}</span>
                    <input
                      value={draft.title}
                      maxLength={MAX_PHOTO_TITLE_LENGTH}
                      onChange={(event) => patchDraft(draft.key, { title: event.target.value })}
                      className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs text-slate-400">
                    <span>{isEnglish ? "Memory date" : "កាលបរិច្ឆេទអនុស្សាវរីយ៍"}</span>
                    <input
                      type="date"
                      value={draft.memoryDate}
                      onChange={(event) => patchDraft(draft.key, { memoryDate: event.target.value })}
                      className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
                    />
                  </label>
                  {draft.suggestion&&!draft.memoryDate&&<button type="button" disabled={uploading} className="account-pill" onClick={()=>patchDraft(draft.key,{memoryDate:draft.suggestion!.date})}>{isEnglish?"Use suggested date":"ប្រើកាលបរិច្ឆេទ"} · {draft.suggestion.date} ({draft.suggestion.source==="camera"?"EXIF":isEnglish?"file name":"ឈ្មោះឯកសារ"})</button>}
                  <label className="space-y-1.5 text-xs text-slate-400">
                    <span>{isEnglish ? "Category" : "ប្រភេទ"}</span>
                    <select
                      value={draft.category}
                      onChange={(event) =>
                        patchDraft(draft.key, { category: event.target.value as PhotoCategory })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#171319] px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
                    >
                      {PHOTO_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {isEnglish
                            ? CATEGORY_LABELS[category].en
                            : CATEGORY_LABELS[category].km}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1.5 text-xs text-slate-400">
                    <span>{isEnglish ? "Upload destination" : "ទីតាំងបង្ហោះ"}</span>
                    <select
                      value={draft.albumId === MORE_MEMORIES_ALBUM_ID ? "more" : "album"}
                      disabled={uploading || draft.status === "complete"}
                      onChange={(event) => patchDraft(draft.key, {
                        albumId: event.target.value === "more" ? MORE_MEMORIES_ALBUM_ID : normalAlbums[0]?.id ?? "",
                      })}
                      className="w-full rounded-lg border border-white/10 bg-[#171319] px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60 disabled:opacity-50"
                    >
                      <option value="album" disabled={normalAlbums.length === 0}>{isEnglish ? "Photo Album" : "អាល់ប៊ុមរូបថត (Photo Album)"}</option>
                      <option value="more">{isEnglish ? "More memories" : "អនុស្សាវរីយ៍បន្ថែម (More memories)"}</option>
                    </select>
                  </label>
                  {draft.albumId !== MORE_MEMORIES_ALBUM_ID ? (
                    <label className="space-y-1.5 text-xs text-slate-400">
                      <span>{isEnglish ? "Choose photo album" : "ជ្រើសអាល់ប៊ុមរូបថត"}</span>
                      <select
                        value={normalAlbums.some((album) => album.id === draft.albumId) ? draft.albumId : ""}
                        required
                        disabled={uploading || draft.status === "complete" || normalAlbums.length === 0}
                        onChange={(event) => patchDraft(draft.key, { albumId: event.target.value })}
                        className="w-full rounded-lg border border-white/10 bg-[#171319] px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60 disabled:opacity-50"
                      >
                        {!normalAlbums.some((album) => album.id === draft.albumId) && <option value="" disabled>{isEnglish ? "Select an album" : "ជ្រើសអាល់ប៊ុម"}</option>}
                        {normalAlbums.map((album) => (
                          <option key={album.id} value={album.id}>
                            {album.name}{album.visibility === "private" ? (isEnglish ? " (Private album)" : " (អាល់ប៊ុមឯកជន)") : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <p className="self-end rounded-lg border border-[#d8a7b1]/25 bg-[#d8a7b1]/10 px-3 py-2.5 text-sm text-[#f3cbd1]">
                      {isEnglish ? "Standalone photo • No album required" : "រូបថតដោយឡែក • មិនត្រូវការអាល់ប៊ុម"}
                    </p>
                  )}
                  <label className="space-y-1.5 text-xs text-slate-400">
                    <span>{isEnglish ? "Visibility" : "ភាពមើលឃើញ"}</span>
                    <select
                      value={draft.visibility}
                      disabled={uploading || draft.status === "complete"}
                      onChange={(event) =>
                        patchDraft(draft.key, {
                          visibility: event.target.value as PhotoVisibility,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#171319] px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
                    >
                      <option value="private">{isEnglish ? "Private — Admin only" : "ឯកជន — អ្នកគ្រប់គ្រងតែប៉ុណ្ណោះ"}</option>
                      <option value="public">{isEnglish ? "Public — Show on website" : "សាធារណៈ — បង្ហាញលើគេហទំព័រ"}</option>
                    </select>
                    {draft.visibility === "public" && normalAlbums.some((album) => album.id === draft.albumId && album.visibility === "private") && (
                      <span className="block text-amber-200/90">
                        {isEnglish ? "This album is private. Make the album public before the photo can appear on the website." : "អាល់ប៊ុមនេះឯកជន។ សូមកំណត់អាល់ប៊ុមជាសាធារណៈ មុនពេលរូបថតអាចបង្ហាញលើគេហទំព័រ។"}
                      </span>
                    )}
                  </label>
                  <label className="space-y-1.5 text-xs text-slate-400 sm:col-span-2">
                    <span>{isEnglish ? "Description" : "ការពិពណ៌នា"}</span>
                    <textarea
                      value={draft.description}
                      maxLength={MAX_PHOTO_DESCRIPTION_LENGTH}
                      rows={2}
                      onChange={(event) =>
                        patchDraft(draft.key, { description: event.target.value })
                      }
                      className="w-full resize-y rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
                    />
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                    <div className="min-w-36 flex-1">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>
                          {draft.status === "complete"
                            ? isEnglish
                              ? "Uploaded"
                              : "បានបង្ហោះ"
                            : draft.status === "error"
                              ? isEnglish
                                ? "Needs attention"
                                : "ត្រូវការការកែតម្រូវ"
                              : draft.status === "uploading"
                                ? isEnglish
                                  ? "Uploading"
                                  : "កំពុងបង្ហោះ"
                                : isEnglish
                                  ? `${(draft.file.size / 1024 / 1024).toFixed(1)} MB`
                                  : `${(draft.file.size / 1024 / 1024).toFixed(1)} MB`}
                        </span>
                        <span>{draft.progress}%</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#c98092] to-[#d8b576] transition-[width]"
                          style={{ width: `${draft.progress}%` }}
                        />
                      </div>
                      {draft.error && (
                        <><p role="alert" className="mt-2 text-xs text-rose-200">{draft.error}</p><button type="button" disabled={uploading} className="account-pill" onClick={()=>uploadQueued(draft.key)}>{isEnglish?"Retry this photo":"ព្យាយាមម្ដងទៀត"}</button></>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => removeDraft(draft.key)}
                      className="rounded-full px-3 py-2 text-xs text-slate-400 transition hover:text-rose-200 disabled:opacity-40"
                    >
                      {isEnglish ? "Remove" : "ដកចេញ"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {uploading&&<button className="account-pill mt-5" onClick={()=>{pause.current=!pause.current;setPaused(pause.current)}}>{paused?(isEnglish?"Continue queue":"បន្ត"):(isEnglish?"Pause after this file":"ផ្អាកបន្ទាប់ពីឯកសារនេះ")}</button>}
          {drafts.some((draft) => draft.status === "queued" || draft.status === "error") && (
            <button
              type="button"
              onClick={() => void uploadQueued()}
              disabled={uploading}
              className="mt-6 rounded-full bg-gradient-to-r from-[#c98092] to-[#d8b576] px-6 py-3 text-sm font-medium text-[#1b1317] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
            >
              {paused&&!uploading?(isEnglish?"Resume queue":"បន្តការបង្ហោះ"):uploading
                ? isEnglish
                  ? "Uploading…"
                  : "កំពុងបង្ហោះ..."
                : isEnglish
                  ? `Upload ${drafts.filter((draft) => draft.status === "queued" || draft.status === "error").length} photo(s)`
                  : `បង្ហោះរូបថត ${drafts.filter((draft) => draft.status === "queued" || draft.status === "error").length} សន្លឹក`}
            </button>
          )}
        </section>

        <section id="manage" hidden={photoView!=="manage"} className="mt-12 scroll-mt-4 sm:scroll-mt-40">
          <div className="mb-6">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#d8b576]">
              {isEnglish ? "Library" : "បណ្ណាល័យ"}
            </p>
            <h2 className="mt-2 font-serif text-3xl">
              {isEnglish ? "Manage photos" : "គ្រប់គ្រងរូបថត"}
            </h2>
            <label className="mt-5 block max-w-sm space-y-1.5 text-sm text-slate-400">
              <span>{isEnglish ? "Filter by album" : "ត្រងតាមអាល់ប៊ុម"}</span>
              <select
                value={filterAlbumId}
                onChange={(event) => setFilterAlbumId(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#171319] px-4 py-3 text-sm text-white outline-none focus:border-[#d8b576]/60"
              >
                <option value="">{isEnglish ? "All albums" : "អាល់ប៊ុមទាំងអស់"}</option>
                {managementAlbums.filter(album=>destinationFilter==="all"||(destinationFilter==="more"?album.id===MORE_MEMORIES_ALBUM_ID:album.id!==MORE_MEMORIES_ALBUM_ID)).map((album) => (
                  <option key={album.id} value={album.id}>{album.name}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={isEnglish?"Filter by destination":"ត្រងតាមទីតាំង"}>
            {(["all","albums","more"] as const).map(choice=><button key={choice} type="button" aria-pressed={destinationFilter===choice} onClick={()=>{setDestinationFilter(choice);setFilterAlbumId("")}} className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${destinationFilter===choice?"border-[#d8b576]/40 bg-[#d8b576]/15 text-[#f4d9aa]":"border-white/10 text-slate-300 hover:bg-white/5"}`}>
              {choice==="all"?(isEnglish?"All destinations":"ទីតាំងទាំងអស់"):choice==="albums"?(isEnglish?"Photo albums":"អាល់ប៊ុមរូបថត"):(isEnglish?"More memories":"អនុស្សាវរីយ៍បន្ថែម")}
            </button>)}
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#171319] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#f4d9aa]">{isEnglish?"Photo status":"ស្ថានភាពរូបថត"}</h3>
              {filtersActive && <button type="button" data-library-clear-filters onClick={clearFilters} className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-200 hover:border-[#d8b576]/50">{isEnglish?"Clear all filters":"សម្អាតតម្រងទាំងអស់"}</button>}
            </div>
            <div role="group" aria-label={isEnglish?"Filter by photo status":"តម្រងតាមស្ថានភាពរូបថត"} className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {libraryScopes.map(key=><button key={key} type="button" data-admin-library-scope={key||"all"} aria-pressed={scope===key} onClick={()=>chooseScope(key)} className="min-h-16 rounded-xl border border-white/10 p-3 text-left text-slate-300 transition aria-pressed:border-[#d8b576]/50 aria-pressed:bg-[#d8b576]/10 aria-pressed:text-[#f4d9aa]"><span className="block text-xs">{scopeLabels[key][isEnglish?0:1]}</span><strong className="mt-1 block text-xl tabular-nums">{counts[key]}</strong></button>)}
            </div>
            <div className="memory-filters mt-3 flex flex-wrap gap-3"><input type="search" aria-label={isEnglish?"Search library":"ស្វែងរក"} placeholder={isEnglish?"Title, description or date":"ចំណងជើង ការពិពណ៌នា ឬកាលបរិច្ឆេទ"} value={term} onChange={e=>setTerm(e.target.value)} className="w-full sm:max-w-md"/></div>
          </div>
 <p data-library-result-count className="my-5 text-sm" role="status">{filtered.length} {isEnglish?"photos in selection":"រូបថត"} · {(filtered.reduce((sum,p)=>sum+p.file_size,0)/1048576).toFixed(2)} MiB</p>
 {filtered.some(p=>p.status==="ready")&&<Bulk photos={filtered.filter(p=>p.status==="ready")} albums={managementAlbums} en={isEnglish}/>}
 {(scope==="missing"||filtered.some(p=>p.status==="ready"&&!p.memory_date))&&<DateReview photos={filtered.filter(p=>p.status==="ready"&&!p.memory_date)} en={isEnglish} key={filtered.map(p=>p.id).join()}/>}
 {filtered.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-white/[0.035] p-8 text-center text-sm text-slate-400">
              {photos.length === 0
                ? isEnglish
                  ? "No photos uploaded yet."
                  : "មិនទាន់មានរូបថតដែលបានបង្ហោះទេ។"
                : isEnglish
                  ? "No photos match these filters."
                  : "មិនមានរូបថតក្នុងអាល់ប៊ុមនេះទេ។"}
            </p>
          ) : (
            <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered
                .map((photo) => (
                <PhotoRecord key={photo.id+photo.updated_at} photo={photo} albums={managementAlbums} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function PhotoRecord({
  photo,
  albums,
}: {
  photo: AdminPhotoView;
  albums: AdminAlbumOption[];
}) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const router = useRouter();
  const [values, setValues] = useState<PhotoMetadataInput & { albumId: string }>({
    title: photo.title,
    description: photo.description,
    memoryDate: photo.memory_date,
    category: photo.category,
    albumId: photo.album_id,
    visibility: photo.visibility,
  });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [point,move]=useState<[number,number]>(photo.focus??[50,50]);
  async function saveDetails() {
    setBusy(true);
    setMessage("");
    const result = await updatePhoto(photo.id, values);
    setBusy(false);
    if (!result.ok) {
      setMessage(localizeError(result.error, isEnglish));
      return;
    }
    setMessage(isEnglish ? "Photo details saved." : "បានរក្សាទុកព័ត៌មានរូបថត។");
    router.refresh();
  }


if(photo.status==="pending"){
const bin=inBin(photo)
const until=new Date(Date.parse(photo.updated_at)+30*86400000)
async function run(purge:boolean){
if(purge&&!confirm(isEnglish?"Delete permanently? This cannot be undone.":"លុបជារៀងរហូត? មិនអាចស្ដារឡើងវិញបានទេ។"))return
setBusy(true)
try{const result=bin?await binAction(photo.id,photo.updated_at,purge?"purge":"restore"):await cancelPhotoUpload(photo.id)
if(result.ok)router.refresh()
else setMessage(result.error)
}catch{setMessage(isEnglish?"Action failed":"មិនជោគជ័យ")}finally{setBusy(false)}
}
return <article className="rounded-2xl border border-white/15 p-5"><h3>{photo.title}</h3>
{bin&&<p className="my-3 text-sm">{isEnglish?"Protected until ":"ការពារដល់ "}{until.toLocaleDateString(isEnglish?"en-GB":"km-KH")}</p>}
<button className="account-pill" disabled={busy} onClick={()=>run(!bin)}>{bin?(isEnglish?"Restore":"ស្ដារឡើងវិញ"):(isEnglish?"Cancel upload":"បោះបង់ការបង្ហោះ")}</button>
{bin&&Date.parse(photo.updated_at)+30*86400000<=new Date().getTime()&&<button className="account-pill" disabled={busy} onClick={()=>run(true)}>{isEnglish?"Delete permanently":"លុបជារៀងរហូត"}</button>}
<p role="status">{message}</p></article>
}
  async function removePhoto() {
    const confirmed = window.confirm(
      isEnglish
        ? `Move "${photo.title}" to the recycle bin? Recoverable for at least 30 days.` : `ផ្លាស់ទី "${photo.title}" ទៅធុងសំរាម? អាចស្ដារឡើងវិញយ៉ាងតិច ៣០ ថ្ងៃ។`,
    );
    if (!confirmed) return;
    setBusy(true);
    setMessage("");
    const result = await deletePhoto(photo.id).catch(()=>({ok:false as const,error:"Unable to move photo."}));
    setBusy(false);
    if (!result.ok) {
      setMessage(localizeError(result.error, isEnglish));
      return;
    }
    router.refresh();
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-[#171319]">
      {photo.imageUrl ? (
        <div className="relative aspect-[16/9] bg-black/25">
          <Image
            src={photo.imageUrl} style={{objectPosition:point[0]+"% "+point[1]+"%"}}
            alt={photo.title}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="grid aspect-[16/9] place-items-center bg-black/20 text-sm text-slate-500">
          {isEnglish ? "Pending upload" : "កំពុងរង់ចាំការបង្ហោះ"}
        </div>
      )}
      <div className="border-b border-white/10 px-4 py-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 break-words text-base font-semibold">{photo.title}</h3>
          <span className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold ${photo.visibility==="public"?"bg-emerald-400/10 text-emerald-200":"bg-slate-400/10 text-slate-300"}`}>{photo.visibility==="public"?(isEnglish?"Public":"សាធារណៈ"):(isEnglish?"Private":"ឯកជន")}</span>
        </div>
        <p className="mt-1 text-xs text-slate-400">{albums.find(a=>a.id===photo.album_id)?.name || (isEnglish?"Album":"អាល់ប៊ុម")}{photo.memory_date ? " · "+photo.memory_date : ""}</p>
      </div>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-[#f4d9aa] hover:bg-white/5">
          <span>{isEnglish?"Edit photo details":"កែព័ត៌មានរូបថត"}</span><span aria-hidden className="transition group-open:rotate-180">⌄</span>
        </summary>
        <div className="space-y-4 border-t border-white/10 p-4">
<details><summary className="cursor-pointer">{isEnglish?"Photo framing":"កំណត់ទីតាំងរូបថត"}</summary>{point.map((v,i)=><label key={i} className="my-3 flex gap-3">{i?"↕":"↔"} <input type="range" min="0" max="100" value={v} onChange={e=>move(i?[point[0],+e.target.value]:[+e.target.value,point[1]])}/>{v}%</label>)}<button type="button" className="account-pill" disabled={busy} onClick={async()=>{setBusy(true);try{await setFocus(photo.id,...point);setMessage(isEnglish?"Framing saved":"បានរក្សាទុក")}catch{setMessage(isEnglish?"Save failed":"មិនជោគជ័យ")}finally{setBusy(false)}}}>{isEnglish?"Save framing":"រក្សាទុកទីតាំង"}</button></details>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-400">
            {photo.status === "ready"
              ? isEnglish
                ? "Verified"
                : "បានផ្ទៀងផ្ទាត់"
              : isEnglish
                ? "Pending verification"
                : "កំពុងរង់ចាំការផ្ទៀងផ្ទាត់"}
          </span>
          <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[#edc5cb]">
            {values.visibility === "public"
              ? isEnglish
                ? "Public"
                : "សាធារណៈ"
              : isEnglish
                ? "Private"
                : "ឯកជន"}
          </span>
        </div>
        <label className="block space-y-1.5 text-xs text-slate-400">
          <span>{isEnglish ? "Title" : "ចំណងជើង"}</span>
          <input
            value={values.title}
            maxLength={MAX_PHOTO_TITLE_LENGTH}
            onChange={(event) => setValues({ ...values, title: event.target.value })}
            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <label className="block space-y-1.5 text-xs text-slate-400">
          <span>{isEnglish ? "Description" : "ការពិពណ៌នា"}</span>
          <textarea
            value={values.description}
            maxLength={MAX_PHOTO_DESCRIPTION_LENGTH}
            rows={2}
            onChange={(event) => setValues({ ...values, description: event.target.value })}
            className="w-full resize-y rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs text-slate-400">
            <span>{isEnglish ? "Album" : "អាល់ប៊ុម"}</span>
            <select
              value={values.albumId}
              onChange={(event) => setValues({ ...values, albumId: event.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#171319] px-2 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
            >
              {albums.map((album) => (
                <option key={album.id} value={album.id}>{album.name}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 text-xs text-slate-400">
            <span>{isEnglish ? "Memory date" : "កាលបរិច្ឆេទ"}</span>
            <input
              type="date"
              value={values.memoryDate ?? ""}
              onChange={(event) =>
                setValues({ ...values, memoryDate: event.target.value || null })
              }
              className="w-full rounded-lg border border-white/10 bg-[#171319] px-2 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
            />
          </label>
          <label className="space-y-1.5 text-xs text-slate-400">
            <span>{isEnglish ? "Category" : "ប្រភេទ"}</span>
            <select
              value={values.category}
              onChange={(event) =>
                setValues({ ...values, category: event.target.value as PhotoCategory })
              }
              className="w-full rounded-lg border border-white/10 bg-[#171319] px-2 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
            >
              {PHOTO_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {isEnglish
                    ? CATEGORY_LABELS[category].en
                    : CATEGORY_LABELS[category].km}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 text-xs text-slate-400">
            <span>{isEnglish ? "Visibility" : "ភាពមើលឃើញ"}</span>
            <select
              value={values.visibility}
              onChange={(event) =>
                setValues({
                  ...values,
                  visibility: event.target.value as PhotoVisibility,
                })
              }
              className="w-full rounded-lg border border-white/10 bg-[#171319] px-2 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
            >
              <option value="private">{isEnglish ? "Private" : "ឯកជន"}</option>
              <option value="public">{isEnglish ? "Public" : "សាធារណៈ"}</option>
            </select>
          </label>
        </div>
        {message && (
          <p role="status" className="text-sm text-[#edc5cb]">{message}</p>
        )}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void saveDetails()}
            disabled={busy}
            className="rounded-full border border-[#d8a7b1]/40 px-4 py-2 text-sm text-[#edc5cb] transition hover:bg-rose-200/10 disabled:opacity-50"
          >
            {isEnglish ? "Save details" : "រក្សាទុកព័ត៌មាន"}
          </button>
          <button
            type="button"
            onClick={() => void removePhoto()}
            disabled={busy}
            className="rounded-full border border-rose-300/20 px-4 py-2 text-sm text-rose-200/80 transition hover:bg-rose-200/10 disabled:opacity-50"
          >
            {isEnglish ? "Move to recycle bin" : "ផ្លាស់ទីទៅធុងសំរាម"}
          </button>
        </div>
        </div>
      </details>
    </article>
  );
}
