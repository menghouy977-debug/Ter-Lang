"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  DISPLAY_THEMES,
  WEEKDAY_THEMES,
  type WeekdayThemeId,
  type DisplayThemeId,
} from "../../../../config/festivalThemes";
import type { Content } from "../../../../lib/site";
import Homepage from "../../../Homepage";
import { Story } from "../../../components/StoryProvider";
import {
  LanguageContext,
  useLanguage,
  type Language,
} from "../../../components/LanguageContext";
import { useTheme, ThemeContext } from "../../../components/ThemeContext";
import SiteHeader from "../../../components/SiteHeader";
import LanguageSwitcher from "../../../components/LanguageSwitcher";
import SpecialDay from "../../../components/SpecialDay";
import FestivalStage from "../../../components/FestivalStage";
import FestivalArtwork from "../../../components/FestivalArtwork";
import ThemePageMotion from "../../../components/ThemePageMotion";
import styles from "./HomePreview.module.css";

type Props = {
  draft: Content;
  initialLanguage: Language;
  close: () => void;
  day: string;
  theme?: DisplayThemeId;
  weekday?: WeekdayThemeId;
};
const devices = [
  { en: "Mobile", km: "ទូរស័ព្ទ", width: 390, height: 844 },
  { en: "Desktop", km: "កុំព្យូទ័រ", width: 1440, height: 900 },
];

export default function HomePreview({
  draft,
  initialLanguage,
  close,
  day,
  theme,
  weekday,
}: Props) {
  const { language: ui } = useLanguage();
  const en = ui === "en";
  const { theme: appearance } = useTheme();
  const [light, setLight] = useState(appearance === "light");
  const [language, setLanguage] = useState(initialLanguage);
  const [device, choose] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [size, resize] = useState({ w: 0, h: 0 });
  const [doc, setDoc] = useState<Document>();
  const [scrolled, scroll] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const { width, height } = devices[device];
  const scale = zoom ? 1 : Math.min(1, size.w / width, size.h / height);
  const title = DISPLAY_THEMES.find((f) => f.id === theme)?.[language] ?? WEEKDAY_THEMES.find(f => f.id === weekday)?.[language];
  const heading = en ? "Homepage preview" : "មើលទំព័រដើម";
  useLayoutEffect(() => {
    const modal = dialog.current!,
      host = area.current!,
      page = frame.current!.contentDocument!;
    const before = document.body.style.overflow;
    modal.showModal();
    document.body.style.overflow = "hidden";
    const observer = new ResizeObserver(([entry]) =>
      resize({ w: entry.contentRect.width, h: entry.contentRect.height }),
    );
    observer.observe(host);
    page.title = modal.getAttribute("aria-label") || "";
    page.documentElement.className = document.documentElement.className;
    page.body.className = document.body.className;
    // A blank, same-origin frame gives media queries a real viewport without serializing the draft.
    const copies = Array.from(
      document.head.querySelectorAll('link[rel="stylesheet"],style'),
      (el) => el.cloneNode(true),
    );
    page.head.append(...copies);
    const onScroll = () => scroll((page.defaultView?.scrollY ?? 0) > 72);
    page.addEventListener("scroll", onScroll);
    const id = requestAnimationFrame(() => setDoc(page));
    return () => {
      cancelAnimationFrame(id);
      observer.disconnect();
      page.removeEventListener("scroll", onScroll);
      copies.forEach((node) => node.parentNode?.removeChild(node));
      modal.close();
      document.body.style.overflow = before;
    };
  }, []);
  useEffect(() => {
    if (!doc) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    doc.addEventListener("keydown", escape);
    return () => doc.removeEventListener("keydown", escape);
  }, [doc, close]);
  useLayoutEffect(() => {
    if (!doc) return;
    const root = doc.documentElement;
    root.setAttribute("lang", language);
    root.setAttribute("data-theme", light ? "light" : "dark");
    root.setAttribute("data-festival-theme", theme ?? "original");
    if (weekday && !theme) root.setAttribute("data-weekday-theme", weekday);
    else root.removeAttribute("data-weekday-theme");
  }, [doc, language, theme, weekday, light]);
  return createPortal(
    <dialog
      ref={dialog}
      className={styles.modal}
      aria-label={heading}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className={styles.tools}>
        <strong>{heading}</strong>
        <div className={styles.group}>
          {devices.map((d, i) => (
            <button
              key={d.width}
              type="button"
              aria-pressed={i === device}
              onClick={() => {
                choose(i);
                setZoom(false);
              }}
            >
              {d[ui]}
            </button>
          ))}
        </div>
        <div className={styles.group}>
          {(["km", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={language === l}
              onClick={() => setLanguage(l)}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setLight(!light)}>
          {light ? (en ? "☾ Dark" : "☾ ងងឹត") : en ? "☀ Light" : "☀ ភ្លឺ"}
        </button>
        <button
          type="button"
          aria-pressed={zoom}
          onClick={() => setZoom(!zoom)}
        >
          {zoom ? (en ? "Fit" : "សម្រប") : "100%"}
        </button>
        <button type="button" className={styles.close} onClick={close}>
          {en ? "Close" : "បិទ"} ×
        </button>
      </div>
      <div ref={area} className={styles.area}>
        <div
          className={styles.screen}
          style={{ width: width * scale, height: height * scale }}
        >
          <iframe
            ref={frame}
            title={heading}
            style={{ width, height, transform: "scale(" + scale + ")" }}
          />
        </div>
      </div>
      <div className={styles.note}>
        {width} × {height} · {day} · {title ?? (en ? "Original" : "ដើម")} ·{" "}
        {en
          ? "Draft only. Scroll inside the preview."
          : "សេចក្ដីព្រាងប៉ុណ្ណោះ។ អូសដើម្បីមើល។"}
      </div>
      {doc &&
        createPortal(
          <Story.Provider value={draft}>
            <LanguageContext.Provider value={{ language, setLanguage }}>
              <ThemeContext.Provider value={light ? "light" : "dark"}>
                <div
                  className="relative isolate flex flex-1 flex-col"
                  onClickCapture={(e) => {
                    const link = (e.target as Element).closest("a");
                    if (!link) return;
                    e.preventDefault();
                    e.stopPropagation();
                    if (link.getAttribute("href") === "#home-sections")
                      doc.getElementById("home-sections")?.scrollIntoView();
                  }}
                  onAuxClickCapture={(e) => e.preventDefault()}
                >
                  {weekday && !theme && <ThemePageMotion weekday={weekday} preview />}
                  <SpecialDay date={day} theme={theme}/>
                  {theme && (
                    <>
                      <FestivalStage
                        theme={theme}
                        preview={{ ...draft.decor, fullPage: true }}
                      />
                      {!scrolled && (
                        <div className="festival-ribbon">
                          {theme !== "wedding" &&
                            theme !== "engagement" &&
                            theme !== "chinese-new-year" && (
                              <FestivalArtwork theme={theme} />
                            )}
                          <div className="festival-ribbon-label">
                            <span className="festival-ribbon-title">
                              {title}
                            </span>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  <div inert>
                    <SiteHeader preview />
                  </div>
                  <LanguageSwitcher />
                  <div
                    aria-hidden="true"
                    className="music-player-shell fixed bottom-24 left-4 z-[80] rounded-full border border-rose-200/40 bg-[#11141b] p-1.5"
                  >
                    <span className="music-mini-button grid size-10 place-items-center rounded-full bg-gradient-to-br from-[#e7b5bd] to-[#d8b576] text-xl text-[#21191d]">
                      ♫
                    </span>
                  </div>
                  <Homepage previewDay={day} previewWeekday={weekday} />
                </div>
              </ThemeContext.Provider>
            </LanguageContext.Provider>
          </Story.Provider>,
          doc.body,
        )}
    </dialog>,
    document.body,
  );
}
