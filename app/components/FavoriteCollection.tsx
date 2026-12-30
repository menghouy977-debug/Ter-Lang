"use client";

import {useCallback,useState} from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import {useLanguage} from "./LanguageContext";
import GalleryRetryButton from "./GalleryRetryButton";
import {useFavorites} from "./favorites";
import type {PublicMemoryPhoto} from "./usePublicMemoryPhotos";
import type { LightboxPhoto } from "./PhotoLightbox";
import { captureLightboxReturn, type LightboxReturn } from "./lightboxReturn";
import {publicFavoritePhotos} from "../../lib/favoriteCollection";
const PhotoLightbox = dynamic(()=>import("./PhotoLightbox"));

export default function FavoriteCollection({photos,loading,error,retry}: {photos:PublicMemoryPhoto[];loading:boolean;error:boolean;retry:()=>void}) {
  const {language}=useLanguage();
  const en=language==="en";
  const t=(a:string,b:string)=>en?a:b;
  const {saved,toggle}=useFavorites();
  const favorites=publicFavoritePhotos(photos,saved);
  const [expanded,setExpanded]=useState(false);
  const [limit,setLimit]=useState(6);
  const [viewer,setViewer]=useState<{photos:LightboxPhoto[];index:number}|null>(null);
  const [opener,setOpener]=useState<LightboxReturn|null>(null);
  const close=useCallback(()=>setViewer(null),[]);
  function open(index:number,button:HTMLButtonElement) {
    setOpener(captureLightboxReturn(button));
    setViewer({index,photos:favorites.map(photo=>({src:photo.src,alt:photo.title,caption:photo.description||photo.title,unoptimized:true,previewSrc:photo.src+"?thumb=1"}))});
  }
  return <section data-favorite-collection className="mx-auto mt-6 max-w-3xl rounded-[1.35rem] border border-[#d8b576]/25 bg-[#151218] p-3 shadow-sm sm:p-4">
    <button type="button" data-favorites-expand aria-expanded={expanded} aria-controls="my-favorite-photos" onClick={()=>setExpanded(value=>!value)} className="flex min-h-14 w-full items-center gap-3 rounded-xl px-2 py-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d8b576]">
      <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl border border-rose-200/25 bg-rose-200/10 text-2xl text-rose-200">♡</span>
      <span className="min-w-0 flex-1"><strong className="block font-serif text-xl text-[#f8f5f0]">{t("My Favorites","រូបថតដែលខ្ញុំចូលចិត្ត")}</strong><small className="mt-1 block text-xs text-slate-400">{t("Saved on this browser only","រក្សាទុកក្នុងកម្មវិធីរុករកនេះប៉ុណ្ណោះ")}</small></span>
      <span data-favorites-count className="rounded-full border border-[#d8b576]/30 px-3 py-1 text-xs font-semibold tabular-nums text-[#d8b576]">{loading?"…":favorites.length}</span>
      <span aria-hidden="true" className="text-[#d8b576]">{expanded?"▴":"▾"}</span>
    </button>
    <div id="my-favorite-photos" hidden={!expanded} className="mt-3">
      {expanded && <>
        {loading && <p role="status" className="p-3 text-sm text-slate-400">{t("Finding your saved photos…","កំពុងស្វែងរករូបថតដែលបានរក្សាទុក…")}</p>}
        {error && <div className="flex flex-wrap items-center gap-3 p-3 text-sm text-rose-200"><p role="status">{t("Some public photos could not be loaded. Your saved list is unchanged.","មិនអាចបង្ហាញរូបថតសាធារណៈខ្លះបាន។ បញ្ជីដែលបានរក្សាទុកមិនផ្លាស់ប្តូរ។")}</p><GalleryRetryButton kind="favorites" onRetry={retry} en={en}/></div>}
        {!loading && !error && favorites.length===0 && <div className="rounded-xl border border-dashed border-white/15 p-5 text-center text-sm text-slate-300">{t("Tap the heart on any photo to keep it here.","ចុចរូបបេះដូងលើរូបថតណាមួយ ដើម្បីរក្សាទុកនៅទីនេះ។")}</div>}
        {favorites.length>0 && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {favorites.slice(0,limit).map((photo,index)=><article key={photo.id} data-favorite-photo={photo.id} className="overflow-hidden rounded-xl border border-white/10 bg-[#1b151c]">
            <div className="relative aspect-[4/3]">
              <button type="button" data-favorite-open onClick={event=>open(index,event.currentTarget)} aria-label={t("Open photo","បើករូបថត")+": "+photo.title} className="relative block h-full w-full overflow-hidden"><Image src={photo.src+"?thumb=1&w=480"} alt={photo.title} fill unoptimized loading="lazy" sizes="(max-width: 640px) 50vw, 260px" className="object-cover" style={{objectPosition:photo.focus?photo.focus.join("% ")+"%":undefined}}/></button>
              <button type="button" data-favorite-remove aria-label={t("Remove from favorites","ដកចេញពីរូបថតដែលចូលចិត្ត")+": "+photo.title} onClick={()=>toggle(photo.src)} className="absolute right-2 top-2 grid size-10 place-items-center rounded-full border border-white/25 bg-black/65 text-xl text-rose-200">♥</button>
            </div><div className="p-3"><h3 className="line-clamp-2 font-serif text-base text-[#f8f5f0]">{photo.title}</h3><p className="mt-1 line-clamp-1 text-xs text-slate-400">{photo.albumName}</p></div>
          </article>)}
        </div>}
        {favorites.length>limit && <button type="button" className="account-pill mx-auto mt-4" onClick={()=>setLimit(n=>n+6)}>{t("Show more favorites","បង្ហាញរូបថតបន្ថែម")}</button>}
      </>}
    </div>
    {viewer && <PhotoLightbox photos={viewer.photos} initialIndex={viewer.index} open onClose={close} returnOrigin={opener}/>}
  </section>
}
