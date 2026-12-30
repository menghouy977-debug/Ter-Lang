"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { filmstripIndices, filmstripSource } from "./lightboxFilmstrip";
import { useFavorites } from "./favorites";
import type { LightboxReturn } from "./lightboxReturn";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageContext";
import { useStory } from "./StoryProvider";

export type LightboxPhoto = {
  src: string;
  alt: string;
  caption?: string;
  unoptimized?: boolean;
  previewSrc?: string;
};

type PhotoLoadState = "loading" | "ready" | "failed";

function ProgressivePhoto({photo,zoom,playing}: {photo:LightboxPhoto;zoom:boolean;playing:boolean}) {
  const { language } = useLanguage();
  const en = language === "en";
  const publicPhoto = /^\/api\/gallery\/photos\/[a-f0-9-]{36}\/image$/.test(photo.src);
  const detailSrc = publicPhoto && !zoom ? photo.src + "?thumb=1&w=1600" : photo.src;
  const previewSrc = publicPhoto ? (photo.previewSrc ?? photo.src + "?thumb=1") : null;
  const [previewState, setPreviewState] = useState<PhotoLoadState>("loading");
  const [detailState, setDetailState] = useState<PhotoLoadState>("loading");
  const [previewRetry, setPreviewRetry] = useState(0);
  const [detailRetry, setDetailRetry] = useState(0);
  useEffect(() => {
    if (!previewSrc || previewState !== "loading") return;
    const timer = setTimeout(() => setPreviewState("failed"), 8000);
    return () => clearTimeout(timer);
  }, [previewSrc, previewState, previewRetry]);
  useEffect(() => {
    if (!publicPhoto || detailState !== "loading") return;
    const timer = setTimeout(() => setDetailState("failed"), 8000);
    return () => clearTimeout(timer);
  }, [publicPhoto, detailState, detailRetry]);
  const retry = () => {
    const stamp = Date.now();
    if (previewState !== "ready") { setPreviewRetry(stamp); setPreviewState("loading"); }
    setDetailRetry(stamp); setDetailState("loading");
  };
  const withRetry = (src: string, stamp: number) => stamp ? src + (src.includes("?") ? "&" : "?") + "retry=" + stamp : src;
  const style = zoom ? {width:"180vw",maxWidth:"none",maxHeight:"none",height:"auto"} : undefined;
  const className = "lightbox-photo-image max-w-[calc(100vw-2rem)] rounded-lg object-contain shadow-2xl";
  const sizes = "(max-width: 768px) calc(100vw - 2rem), 80vw";
  if (!previewSrc) return <Image src={detailSrc} alt={photo.alt} width={1600} height={1200} unoptimized={photo.unoptimized} loading="eager" sizes={sizes} style={style} data-cinema={playing?"yes":undefined} className={className}/>;
  return <div className="relative w-fit" data-cinema={playing?"yes":undefined} data-lightbox-image-state={detailState}>
    <Image key={"preview-" + previewRetry} src={withRetry(previewSrc,previewRetry)} alt={photo.alt} width={1600} height={1200} unoptimized loading="eager" sizes={sizes} style={{...style,opacity:previewState==="failed"?0:1}} className={className} onLoad={()=>setPreviewState("ready")} onError={()=>setPreviewState("failed")} data-lightbox-preview={previewState}/>
    <Image key={"detail-" + detailRetry} src={withRetry(detailSrc,detailRetry)} alt="" aria-hidden width={1600} height={1200} unoptimized loading="eager" sizes={sizes} className={className+" absolute inset-0 h-full w-full transition-opacity duration-200"} style={{maxHeight:"none",maxWidth:"none",width:"100%",height:"100%",opacity:detailState==="ready"?1:0}} onLoad={()=>setDetailState("ready")} onError={()=>setDetailState("failed")} data-lightbox-detail={detailState}/>
    {detailState !== "ready" && <div className={"absolute z-10 flex flex-wrap items-center justify-center gap-2 rounded-xl bg-black/75 px-3 py-2 text-center text-xs text-white " + (zoom ? "left-2 top-2 max-w-[min(85vw,340px)]" : "inset-x-2 bottom-2")}>
      <span role="status">{detailState==="loading" ? (en?"Loading full-quality photo…":"កំពុងផ្ទុករូបថតគុណភាពខ្ពស់…") : previewState==="ready" ? (en?"Showing preview":"កំពុងបង្ហាញរូបថតជាមុន") : (en?"Photo could not load":"មិនអាចផ្ទុករូបថតបាន")}</span>
      {detailState==="failed" && <button type="button" data-lightbox-retry onClick={retry} className="min-h-11 rounded-full border border-white/40 px-3 text-sm font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2">{en?"Try again":"សាកល្បងម្តងទៀត"}</button>}
    </div>}
  </div>;
}
export default function PhotoLightbox({
  photos,
  initialIndex = 0,
  autoStart = false,
  open,
  onClose,
  returnOrigin,
}: {
  photos: LightboxPhoto[];
  initialIndex?: number;
  autoStart?: boolean;
  open: boolean;
  onClose: () => void;
  returnOrigin?: LightboxReturn | null;
}) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const { features } = useStory();
  const reducedMotion = useReducedMotion();
  const { saved, toggle } = useFavorites();
  const [index, setIndex] = useState(initialIndex);
  const [playing, setPlaying] = useState(autoStart);
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    if (!open || !playing || photos.length < 2) return;
    const audio = document.querySelector<HTMLAudioElement>(
      ".music-player-shell audio",
    );
    let start = audio?.currentTime ?? 0,
      wall = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      if (document.hidden) {
        wall = now;
        start = audio?.currentTime ?? 0;
        return;
      }
      if (audio && !audio.paused) {
        if (audio.currentTime < start) start = audio.currentTime;
        if (audio.currentTime - start < 5) return;
        start = audio.currentTime;
      } else if (now - wall < 5000) return;
      wall = now;
      setIndex((i) => (i + 1) % photos.length);
    }, 200);
    return () => clearInterval(timer);
  }, [open, playing, photos.length]);
  const dialog = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!open || photos.length === 0) return;

    // The dynamic viewer can mount after the triggering button loses focus.
    const trigger = returnOrigin?.button ?? document.activeElement;
    const originalUrl = returnOrigin?.url ?? window.location.href;
    const originalScroll = returnOrigin?.scroll ?? {left: window.scrollX, top: window.scrollY};
    const getControls = () => Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>("button:not([disabled])") ?? []).filter(button => button.getClientRects().length > 0);
    getControls()[0]?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      const controls = getControls();
      if (event.key === "Tab" && controls.length) {
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (!dialog.current?.contains(document.activeElement) || document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
      if (event.key === "Escape") onClose();
      if (event.key === "Home" || event.key === "End") {
        event.preventDefault(); setPlaying(false); setZoom(false); setIndex(event.key === "Home" ? 0 : photos.length - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((current) => (current + 1) % photos.length);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((current) => (current - 1 + photos.length) % photos.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (window.location.href === originalUrl) {
        if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
        window.scrollTo({...originalScroll, behavior: "instant"});
      }
    };
  }, [open, onClose, photos.length, returnOrigin]);

  if (!open || photos.length === 0) return null;

  const currentIndex = ((index % photos.length) + photos.length) % photos.length;
  const photo = photos[currentIndex];
  const strip = filmstripIndices(currentIndex, photos.length);
  const showPrevious = () =>
    setIndex((current) => (current - 1 + photos.length) % photos.length);
  const showNext = () => setIndex((current) => (current + 1) % photos.length);

  return (
    <AnimatePresence>
      <motion.div
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={isEnglish ? "Photo viewer" : "កម្មវិធីមើលរូបថត"}
        data-filmstrip={features.photoFilmstrip && photos.length > 1 ? "on" : "off"}
        className="photo-lightbox fixed inset-0 z-[200] grid place-items-center bg-[#07080b] px-4 backdrop-blur-xl"
        onClick={onClose}
      >
        <button
          type="button"
          onClick={event => { event.stopPropagation(); onClose(); }}
          className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-white/15 text-xl text-white"
          aria-label={isEnglish ? "Close photo viewer" : "បិទកម្មវិធីមើលរូបថត"}
        >
          ×
        </button>

        <div
          className="absolute left-2 right-16 top-5 flex flex-wrap gap-1 text-sm text-white [&_button]:px-2 sm:[&_button]:px-4"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="rounded-full border border-white/30 px-3"
            aria-label={isEnglish ? "Play or pause music" : "ចាក់ឬផ្អាកតន្ត្រី"}
            onClick={() => {
              const a = document.querySelector<HTMLAudioElement>(
                ".music-player-shell audio",
              );
              if (a) {
                if (a.paused) void a.play().catch(() => {});
                else a.pause();
              }
            }}
          >
            ♫
          </button>
          <button
            aria-pressed={saved.has(photo.src)}
            aria-label={isEnglish ? "Favorite" : "ចំណូលចិត្ត"}
            className="rounded-full border border-white/30"
            onClick={() => toggle(photo.src)}
          >
            {saved.has(photo.src) ? "♥" : "♡"}
          </button>
          {photos.length > 1 && (
            <button
              className="rounded-full border border-white/30 px-4 py-2"
              onClick={() => {
                setPlaying(!playing);
                setZoom(false);
              }}
            >
              {playing
                ? isEnglish
                  ? "Pause"
                  : "ផ្អាក"
                : isEnglish
                  ? "Slideshow"
                  : "បញ្ចាំងរូបភាព"}
            </button>
          )}
          <button
            className="rounded-full border border-white/30 px-4 py-2"
            aria-pressed={zoom}
            onClick={() => {
              setZoom(!zoom);
              setPlaying(false);
            }}
          >
            {zoom ? "1×" : "2×"}
          </button>
        </div>
        <motion.div
          initial={reducedMotion ? false : { scale: 0.97, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={reducedMotion ? { opacity: 1 } : { scale: 0.97, opacity: 0 }}
          className={
            playing
              ? "lightbox-stage relative max-w-[96vw] overflow-hidden"
              : zoom ? "lightbox-stage relative max-w-[92vw] overflow-auto" : "lightbox-stage relative max-w-[92vw] overflow-y-auto overflow-x-hidden"
          }
          onClick={(event) => event.stopPropagation()}
          onTouchStart={(event) => {
            const touch = event.touches[0];
            touchStart.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            const touch = event.changedTouches[0];
            touchStart.current = null;
            if (zoom || !start || !touch) return;
            const deltaX = touch.clientX - start.x;
            const deltaY = touch.clientY - start.y;
            if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
              if (deltaX < 0) showNext();
              else showPrevious();
            }
          }}
        >
          {playing && (
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 z-10 h-0.5 bg-white/20"
            >
              <div
                key={index}
                className="cinema-progress h-full origin-left bg-rose-200"
              />
            </div>
          )}
          <ProgressivePhoto key={photo.src + (zoom ? "-zoom" : "")} photo={photo} zoom={zoom} playing={playing} />
          {photo.caption && (
            <p className="mt-4 text-center text-sm text-slate-300">
              {photo.caption}
            </p>
          )}
        </motion.div>

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/30 text-2xl"
              aria-label={isEnglish ? "Previous photo" : "រូបថតមុន"}
            >
              ‹
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/30 text-2xl"
              aria-label={isEnglish ? "Next photo" : "រូបថតបន្ទាប់"}
            >
              ›
            </button>
          </>
        )}
        <div
          className="lightbox-filmstrip absolute inset-x-0 bottom-0 z-10 flex flex-col items-center px-3 text-white"
          onClick={(event) => event.stopPropagation()}
          aria-label={isEnglish ? "Browse photos" : "ជ្រើសរូបថត"}
        >
          <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-[#f4d5bd]" role="status" aria-live={playing ? "off" : "polite"} data-photo-position>
            {isEnglish ? "PHOTO" : "រូបថត"} {currentIndex + 1} / {photos.length}
          </p>
          {features.photoFilmstrip && photos.length > 1 && (
            <div className="lightbox-filmstrip-tiles flex items-center justify-center gap-1.5 sm:gap-2" role="group" aria-label={isEnglish ? "Photo thumbnails" : "រូបថតតូចៗ"}>
              {strip.map((photoIndex) => {
                const item = photos[photoIndex];
                const selected = photoIndex === currentIndex;
                return (
                  <button
                    type="button"
                    key={photoIndex + ":" + item.src}
                    data-filmstrip-index={photoIndex}
                    aria-current={selected ? "true" : undefined}
                    aria-label={(isEnglish ? "View photo " : "មើលរូបថតទី ") + (photoIndex + 1) + ": " + item.alt}
                    onClick={() => { setPlaying(false); setZoom(false); setIndex(photoIndex); }}
                    className="lightbox-filmstrip-tile relative overflow-hidden rounded-lg border border-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5d3aa]"
                  >
                    <Image src={filmstripSource(item)} alt="" width={104} height={78} sizes="(max-width: 640px) 45px, 64px" unoptimized={item.unoptimized || item.src.startsWith("/api/gallery/photos/")} loading="lazy" className="h-full w-full object-cover"/>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
