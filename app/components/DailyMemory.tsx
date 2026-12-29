"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { cambodiaMemoryDay, isMemoryDate, selectDailyMemory, type DailyPhoto, type DailyAlbum } from "../../lib/dailyMemory";
import { isMoreMemoriesAlbum } from "../../lib/photos/destinations";
import { useLanguage } from "./LanguageContext";
import { formatStoryDate } from "../data/story";
import { galleryJson, prefetchPhotoDetail } from "./galleryPrefetch";
import type { LightboxPhoto } from "./PhotoLightbox";

const PhotoLightbox = dynamic(() => import("./PhotoLightbox"));
type Ledger = { photos: DailyPhoto[]; albums: DailyAlbum[]; events: { albums: string[] }[] };

export default function DailyMemory() {
  const { language } = useLanguage();
  const en = language === "en";
  const section = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [day, setDay] = useState("");
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [failedPhoto, setFailedPhoto] = useState("");
  const [opened, setOpened] = useState<LightboxPhoto | null>(null);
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
    const update = () => setDay(cambodiaMemoryDay());
    update();
    const timer = window.setInterval(() => { if (!document.hidden) update(); }, 60_000);
    document.addEventListener("visibilitychange", update);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", update); };
  }, [near]);

  useEffect(() => {
    if (!day) return;
    let active = true;
    async function load() {
      try {
        const [photos, albums] = await Promise.all([
          galleryJson<{ photos?: DailyPhoto[] }>("/api/gallery/photos?offset=0"),
          galleryJson<{ albums?: DailyAlbum[]; events?: { albums: string[] }[] }>("/api/gallery/albums"),
        ]);
        if (!Array.isArray(photos.photos) || !Array.isArray(albums.albums)) throw Error("Public gallery unavailable");
        const visible = albums.albums.filter(a => a && !isMoreMemoriesAlbum(a));
        if (active) {
          setLedger({ photos: photos.photos, albums: visible, events: Array.isArray(albums.events) ? albums.events : [] });
          setUnavailable(false);
        }
      } catch {
        if (active) { setLedger(null); setUnavailable(true); }
      }
    }
    void load();
    return () => { active = false; };
  }, [day]);

  const chosen = ledger ? selectDailyMemory(ledger.photos, ledger.albums, ledger.events, day) : null;
  const photo = chosen?.photo;
  const valid = !!photo && failedPhoto !== photo.id;
  const caption = photo?.description?.trim() || "";
  const date = photo && isMemoryDate(photo.memoryDate)
    ? formatStoryDate(photo.memoryDate, language)
    : "";
  const today = day
    ? formatStoryDate(day, language)
    : "";
  const show = () => {
    if (!photo || !valid) return;
    setOpened({ src: photo.src, alt: photo.title, caption: caption || photo.title, unoptimized: true, previewSrc: photo.src + "?thumb=1" });
  };

  return (
    <section ref={section} id="daily-memory" className="daily-memory-section" aria-labelledby="daily-memory-heading" data-memory-day={day} data-memory-id={valid ? photo?.id : undefined} data-state={valid ? "ready" : unavailable || ledger ? "empty" : "loading"}>
      <div className="daily-memory-card">
        <div className="daily-memory-copy">
          <p className="daily-memory-kicker"><span aria-hidden="true">✧</span> {en ? "A little moment for today" : "ពេលវេលាតូចមួយសម្រាប់ថ្ងៃនេះ"}</p>
          <h2 id="daily-memory-heading">{en ? "Memory of the Day" : "អនុស្សាវរីយ៍ប្រចាំថ្ងៃ"}</h2>
          {today && <p className="daily-memory-today"><time dateTime={day}>{today}</time> <span aria-hidden="true">·</span> {en ? "One memory, every day" : "អនុស្សាវរីយ៍មួយរៀងរាល់ថ្ងៃ"}</p>}
          {valid && chosen && photo ? (
            <div className="daily-memory-content">
              <p className="daily-memory-album">{chosen.album.name}{date && <> <span aria-hidden="true">·</span> <time dateTime={photo.memoryDate ?? undefined}>{date}</time></>}</p>
              <h3>{photo.title}</h3>
              <p className="daily-memory-description">{caption || (en ? "Some moments stay with us forever." : "ពេលវេលាខ្លះនៅជាមួយយើងជារៀងរហូត។")}</p>
              <div className="daily-memory-actions">
                <button type="button" className="daily-memory-primary" onClick={show} onPointerEnter={() => prefetchPhotoDetail(photo.src)}>{en ? "View this memory" : "មើលអនុស្សាវរីយ៍នេះ"} <span aria-hidden="true">↗</span></button>
                <Link href={"/gallery/albums?slug=" + encodeURIComponent(chosen.album.slug)} className="daily-memory-link">{en ? "Open album" : "បើកអាល់ប៊ុម"} <span aria-hidden="true">→</span></Link>
              </div>
            </div>
          ) : (
            <div className="daily-memory-content">
              <p className="daily-memory-description" aria-live="polite">{en ? "Every little moment is part of our story. Explore the memories we have shared." : "ពេលវេលាតូចៗជាផ្នែកមួយនៃរឿងរ៉ាវរបស់យើង។ ស្វែងរកអនុស្សាវរីយ៍ដែលយើងបានចែករំលែក។"}</p>
              <Link href="/gallery" className="daily-memory-primary">{en ? "Explore gallery" : "មើលសាលរូបថត"} <span aria-hidden="true">→</span></Link>
            </div>
          )}
        </div>
        <div className="daily-memory-frame">
          <span className="daily-memory-corner" aria-hidden="true">♡</span>
          {valid && chosen && photo ? (
            <button type="button" className="daily-memory-photo" aria-label={(en ? "View photo: " : "មើលរូបថត៖ ") + photo.title} onClick={show} onPointerEnter={() => prefetchPhotoDetail(photo.src)}>
              <Image src={photo.src + "?thumb=1"} alt={photo.title} fill sizes="(max-width: 759px) 90vw, 440px" loading="lazy" unoptimized style={{ objectPosition: photo.focus?.length === 2 ? photo.focus.join("% ") + "%" : undefined }} onError={() => setFailedPhoto(photo.id)}/>
            </button>
          ) : <div className="daily-memory-photo daily-memory-placeholder" aria-hidden="true"><span>✧</span></div>}
          <span className="daily-memory-frame-label" aria-hidden="true">{en ? "OUR MEMORIES" : "អនុស្សាវរីយ៍របស់យើង"} <span>·</span> ♡</span>
        </div>
      </div>
      {opened && <PhotoLightbox photos={[opened]} open onClose={close}/>}
    </section>
  );
}