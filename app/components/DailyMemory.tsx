"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { isMemoryDate, selectDailyMemory } from "../../lib/dailyMemory";
import { watchCambodiaDay } from "./watchCambodiaDay";
import { loadDailyMemoryLedger, type DailyMemoryLedger } from "./dailyMemoryFeed";
import { useStory } from "./StoryProvider";
import { useLanguage } from "./LanguageContext";
import { formatStoryDate } from "../data/story";
import { prefetchPhotoDetail } from "./galleryPrefetch";
import type { LightboxPhoto } from "./PhotoLightbox";
import { captureLightboxReturn, type LightboxReturn } from "./lightboxReturn";

const PhotoLightbox = dynamic(() => import("./PhotoLightbox"));


export default function DailyMemory() {
  const { language } = useLanguage();
  const { visitorCopy, features } = useStory();
  const en = language === "en";
  const section = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [day, setDay] = useState("");
  const [ledger, setLedger] = useState<DailyMemoryLedger | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [failedPhoto, setFailedPhoto] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [opened, setOpened] = useState<LightboxPhoto | null>(null);
  const [opener,setOpener]=useState<LightboxReturn|null>(null);
  const close = useCallback(() => setOpened(null), []);

  useEffect(() => {
    const element = section.current;
    if (!element || !("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: "180px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    return watchCambodiaDay(setDay);
  }, [near]);

  useEffect(() => {
    if (!day) return;
    let active = true;
    async function load() {
      try {
        const nextLedger = await loadDailyMemoryLedger(retryCount > 0);
        if (active) {
          setLedger(nextLedger);
          setUnavailable(false);
        }
      } catch {
        if (active) { setLedger(null); setUnavailable(true); }
      }
    }
    void load();
    return () => { active = false; };
  }, [day, retryCount]);

  const chosen = ledger ? selectDailyMemory(ledger.photos, ledger.albums, ledger.events, day, features.dailyMemoryPhotoId) : null;
  const photo = chosen?.photo;
  const photoKey = photo ? `${day}:${photo.id}:${retryCount}` : "";
  const imageFailed = !!photo && failedPhoto === photoKey;
  const canRetry = unavailable || imageFailed;
  const valid = !!photo && !imageFailed;
  const retry = () => {
    // Re-check public eligibility before restoring any caption or image.
    setUnavailable(false);
    setFailedPhoto("");
    setLedger(null);
    setRetryCount(count => count + 1);
  };
  const caption = photo?.description?.trim() || "";
  const date = photo && isMemoryDate(photo.memoryDate)
    ? formatStoryDate(photo.memoryDate, language)
    : "";
  const today = day
    ? formatStoryDate(day, language)
    : "";
  const show = (event:MouseEvent<HTMLButtonElement>) => {
    if (!photo || !valid) return;
    setOpener(captureLightboxReturn(event.currentTarget));
    setOpened({ src: photo.src, alt: photo.title, caption: caption || photo.title, unoptimized: true, previewSrc: photo.src + "?thumb=1" });
  };

  return (
    <section ref={section} id="daily-memory" className="daily-memory-section" aria-labelledby="daily-memory-heading" data-memory-day={day} data-memory-mode={chosen?.pinned ? "fixed" : "automatic"} data-memory-id={valid ? photo?.id : undefined} data-state={valid ? "ready" : canRetry ? "error" : ledger ? "empty" : "loading"}>
      <div className="daily-memory-card">
        <div className="daily-memory-copy">
          <p className="daily-memory-kicker"><span aria-hidden="true">✧</span> {en ? "From the album shelf" : "ពីអាល់ប៊ុមរូបថត"}</p>
          <h2 id="daily-memory-heading">{en ? "Memory of the Day" : "អនុស្សាវរីយ៍ប្រចាំថ្ងៃ"}</h2>
          {today && <p className="daily-memory-today"><time dateTime={day}>{today}</time> <span aria-hidden="true">·</span> {chosen?.pinned ? (en ? "Chosen by us" : "ជ្រើសរើសដោយយើង") : (en ? "Changes daily" : "ផ្លាស់ប្តូររាល់ថ្ងៃ")}</p>}
          {valid && chosen && photo ? (
            <div className="daily-memory-content">
              <p className="daily-memory-album">{chosen.album.name}{date && <> <span aria-hidden="true">·</span> <time dateTime={photo.memoryDate ?? undefined}>{date}</time></>}</p>
              <h3>{photo.title}</h3>
              {caption && <p className="daily-memory-description">{caption}</p>}
              <div className="daily-memory-actions">
                <button type="button" className="daily-memory-primary" onClick={show} onPointerEnter={() => prefetchPhotoDetail(photo.src)}>{en ? "View this memory" : "មើលអនុស្សាវរីយ៍នេះ"} <span aria-hidden="true">↗</span></button>
                <Link href={"/gallery/albums?slug=" + encodeURIComponent(chosen.album.slug)} className="daily-memory-link">{en ? "Open album" : "បើកអាល់ប៊ុម"} <span aria-hidden="true">→</span></Link>
              </div>
            </div>
          ) : (
            <div className="daily-memory-content">
              <p className="daily-memory-description" aria-live="polite">{visitorCopy.dailyEmpty}</p>
              <div className="daily-memory-actions">
                {canRetry && <button type="button" data-gallery-retry="daily-memory" onClick={retry} className="daily-memory-primary min-h-11">{en ? "Try again" : "សាកល្បងម្តងទៀត"} <span aria-hidden="true">↻</span></button>}
                <Link href="/gallery" className={canRetry ? "daily-memory-link" : "daily-memory-primary"}>{en ? "Explore gallery" : "មើលសាលរូបថត"} <span aria-hidden="true">→</span></Link>
              </div>
            </div>
          )}
        </div>
        <div className="daily-memory-frame">
          <span className="daily-memory-corner" aria-hidden="true">♡</span>
          {valid && chosen && photo ? (
            <button type="button" className="daily-memory-photo" aria-label={(en ? "View photo: " : "មើលរូបថត៖ ") + photo.title} onClick={show} onPointerEnter={() => prefetchPhotoDetail(photo.src)}>
              <Image key={photoKey} src={photo.src + "?thumb=1" + (retryCount ? "&retry=" + retryCount : "")} alt={photo.title} fill sizes="(max-width: 759px) 90vw, 440px" loading="lazy" unoptimized style={{ objectPosition: photo.focus?.length === 2 ? photo.focus.join("% ") + "%" : undefined }} onError={() => setFailedPhoto(photoKey)}/>
            </button>
          ) : <div className="daily-memory-photo daily-memory-placeholder" aria-hidden="true"><span>✧</span></div>}
          <span className="daily-memory-frame-label" aria-hidden="true">{en ? "OUR MEMORIES" : "អនុស្សាវរីយ៍របស់យើង"} <span>·</span> ♡</span>
        </div>
      </div>
      {opened && <PhotoLightbox photos={[opened]} open onClose={close} returnOrigin={opener}/>}
    </section>
  );
}