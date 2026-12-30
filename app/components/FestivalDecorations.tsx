"use client";

import SpecialDay from "./SpecialDay";
import { useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  DISPLAY_THEMES,
  formatFestivalEndDate,
} from "../../config/festivalThemes";
import { useFestivalTheme } from "./FestivalThemeContext";
import dynamic from "next/dynamic";
const FestivalStage = dynamic(() => import("./FestivalStage"));
const FestivalArtwork = dynamic(() => import("./FestivalArtwork"));
import { useLanguage } from "./LanguageContext";

export default function FestivalDecorations() {
  const { language } = useLanguage();
  const pathname = usePathname();
  const { mode, activeTheme, activeEvent, currentCambodiaDate, calendarError } =
    useFestivalTheme();
  if (

    pathname.startsWith("/admin") ||
    pathname === "/preview-admin"
  )
    return null;

  const special=mode==="auto"&&currentCambodiaDate?<SpecialDay date={currentCambodiaDate} theme={activeTheme}/>:null;
  if(!activeTheme)return special;
  const definition = DISPLAY_THEMES.find(
    (festival) => festival.id === activeTheme,
  );
  const title =
    activeEvent?.[language === "km" ? "nameKm" : "nameEn"] ??
    definition?.[language === "km" ? "km" : "en"] ??
    "";
  const preview = mode === "manual";
  const endDate = activeEvent?.endDate
    ? formatFestivalEndDate(activeEvent.endDate, language)
    : null;
  const dateStatus = activeEvent
    ? language === "km"
      ? `បញ្ចប់ ${endDate}`
      : `Until ${endDate}`
    : preview
      ? language === "km"
        ? "មើលជាមុន"
        : "Theme preview"
      : null;

  return (
    <>
      {special}<FestivalStage key={activeTheme} theme={activeTheme} title={title} />
      <FestivalRibbon calendarError={calendarError} date={currentCambodiaDate??undefined}>
        {activeTheme !== "wedding" &&
          activeTheme !== "engagement" &&
          activeTheme !== "chinese-new-year" && (
            <FestivalArtwork theme={activeTheme} />
          )}
        <div className="festival-ribbon-label" role="status" aria-live="polite">
          <span className="festival-ribbon-title">
            {preview
              ? language === "km"
                ? `មើលជាមុន៖ ${title}`
                : `Preview · ${title}`
              : title}
          </span>
          {dateStatus && (
            <span className="festival-ribbon-date">{dateStatus}</span>
          )}
        </div>
      </FestivalRibbon>
    </>
  );
}

/** Ordinary weekday themes never need the festival scroll listener. */
const ribbonAtTop=()=>typeof window==="undefined"||window.scrollY<72;
function subscribeRibbon(notify:()=>void){
  window.addEventListener("scroll",notify,{passive:true});
  return ()=>window.removeEventListener("scroll",notify);
}
function FestivalRibbon({calendarError,date,children}:{calendarError:boolean;date?:string;children:ReactNode}){
  const atPageTop=useSyncExternalStore(subscribeRibbon, ribbonAtTop, ()=>true);
  return <div className={`festival-ribbon ${atPageTop?"":"festival-ribbon--hidden"}`} aria-hidden={!atPageTop} data-calendar-unavailable={calendarError} data-current-date={date}>{children}</div>;
}
