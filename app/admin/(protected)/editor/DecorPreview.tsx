"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { Content } from "../../../../lib/site";
import {
  DISPLAY_THEMES,
  WEEKDAY_THEMES,
  resolveWeekdayTheme,
  getCambodiaDate,
  scheduledTheme,
  type FestivalScheduleRow,
} from "../../../../config/festivalThemes";
import { useLanguage } from "../../../components/LanguageContext";
import { RELATIONSHIP_START_DATE } from "../../../data/story";
import WeekdayArtwork, {type SceneKind} from "../../../components/WeekdayArtwork";
const artworkKinds: readonly SceneKind[] = ["sunrise","petals","aurora","conservatory","cosmos","sunset","pearls"];
const HomePreview = dynamic(() => import("./HomePreview"), { ssr: false });
const Stage = dynamic(() => import("../../../components/FestivalStage"));
export default function DecorPreview({
  open,
  expanded,
  show,
  close,
  lang,
  draft,
  update,
}: {
  open: boolean;
  expanded: boolean;
  show: () => void;
  close: () => void;
  lang: "en" | "km";
  draft: Content;
  update: (v: Content["decor"]) => void;
}) {
  const { language } = useLanguage(),
    en = language === "en";
  const t = (a: string, b: string) => (en ? a : b);
  const [day, setDay] = useState("");
  const [theme, setTheme] = useState("");
  const [calendar, setCalendar] = useState<{
    year: string;
    source: string;
    events: FestivalScheduleRow[];
  }>();
  useEffect(() => {
    const id = requestAnimationFrame(() => setDay(getCambodiaDate(new Date())));
    return () => cancelAnimationFrame(id);
  }, []);
  const year = day.slice(0, 4);
  useEffect(() => {
    if (!year) return;
    const abort = new AbortController();
    fetch("/api/festival-calendar?year=" + year, { signal: abort.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => setCalendar({ ...data, year }))
      .catch(() => {
        if (!abort.signal.aborted)
          setCalendar({ year, source: "offline", events: [] });
      });
    return () => abort.abort();
  }, [year]);
  const ok = calendar?.year === year;
  const active =
    day && ok
      ? scheduledTheme(new Date(day + "T05:00Z"), calendar.events, draft)
      : null;
  const selected = DISPLAY_THEMES.find(
    (f) => f.id === (theme || active?.themeId),
  );
  const d = draft.decor;
  const weekdayId = theme ? WEEKDAY_THEMES.find(f => f.id === theme)?.id :
    day && ok ? resolveWeekdayTheme(day, { enabled: d.weekly, hasEvent: !!active, birthdays: draft.birthdays, relationshipStart: RELATIONSHIP_START_DATE }) : null;
  const weekday = WEEKDAY_THEMES.find(f => f.id === weekdayId);
  return (
    <div data-theme-settings className="mt-4 space-y-4">
      {open && (
        <HomePreview
          draft={draft}
          initialLanguage={lang}
          close={close}
          theme={selected?.id}
          weekday={weekday?.id}
          day={day || getCambodiaDate(new Date())}
        />
      )}
      <section data-theme-published className="space-y-4 rounded-xl border border-[#d8b576]/30 bg-white/[0.025] p-3 sm:p-4">
        <div>
          <h3 className="font-semibold text-[#f4d9aa]">{t("1. Live website settings","១. ការកំណត់គេហទំព័រ")}</h3>
          <p className="mt-1 text-xs leading-5 text-slate-300">{t("These changes go live only when you publish.","ការផ្លាស់ប្តូរនេះនឹងបង្ហាញនៅពេលបង្ហោះប៉ុណ្ណោះ។")}</p>
        </div>
        <label className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-white/15 bg-white/[0.045] p-3 font-medium">
          <span>{t("Automatic weekday themes","រូបរាងស្វ័យប្រវត្តិតាមថ្ងៃ")}</span>
          <input type="checkbox" className="size-5 shrink-0" data-weekday-toggle checked={d.weekly} onChange={e => update({...d,weekly:e.target.checked})} />
        </label>
        <p className="text-xs leading-5 text-slate-300">{t("Auto follows Cambodia's weekday calendar. Special dates take priority. Turning this off keeps the original design on ordinary days; visitors may still choose a style.","ស្វ័យប្រវត្តិប្តូរតាមថ្ងៃនៅកម្ពុជា។ ថ្ងៃពិសេសមានអាទិភាព។ បិទដើម្បីប្រើរូបរាងដើមនៅថ្ងៃធម្មតា។ អ្នកទស្សនានៅតែអាចជ្រើសបាន។")}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Default animation intensity","កម្រិតចលនាលំនាំដើម")}
            <select className="min-h-12 w-full min-w-0" aria-label={t("Intensity","កម្រិតចលនា")} value={d.level} onChange={e=>update({...d,level:e.target.value})}>
              {["light","normal","full"].map((v,i)=><option key={v} value={v}>{en?["Light","Normal","Full"][i]:["តិច","ធម្មតា","ពេញ"][i]}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Festival effect / still mode","បែបផែនពិធី / រូបភាពស្ងៀម")}
            <select className="min-h-12 w-full min-w-0" aria-label={t("Effects","បែបផែន")} value={d.effect} onChange={e=>update({...d,effect:e.target.value})}>{["theme","sparkle","hearts","petals","still"].map((k,i)=><option key={k} value={k}>{en?["Theme effects","Starlight","Hearts","Blossoms","Still / no particles"][i]:["តាមប្រធានបទ","ផ្កាយ","បេះដូង","ផ្កា","រូបភាពស្ងៀម"][i]}</option>)}</select>
          </label>
        </div>
        <p className="text-xs leading-5 text-slate-300">{t("The theme follows every public page. Still mode stops decorative motion throughout the site; visitors can set their personal animation intensity.","រូបរាងអនុវត្តលើទំព័រសាធារណៈទាំងអស់។ រូបភាពស្ងៀមបញ្ឈប់ចលនាទូទាំងគេហទំព័រ។ អ្នកទស្សនាអាចកំណត់កម្រិតផ្ទាល់ខ្លួន។")}</p>
        <div className="border-t border-white/10 pt-4">
          <h4 className="mb-3 text-sm font-semibold">{t("Festival timing & color","ពេលវេលា និងពណ៌ពិធីបុណ្យ")}</h4>
          <div className="grid grid-cols-2 gap-3">
            {(["before","after"] as const).map((k,i)=><label key={k} className="grid gap-1.5 text-sm">{i?t("Days after","ថ្ងៃក្រោយ"):t("Days before","ថ្ងៃមុន")}<select className="min-h-12 w-full min-w-0" value={d[k]} onChange={e=>update({...d,[k]:+e.target.value})}>{Array.from({length:8},(_,n)=><option key={n}>{n}</option>)}</select></label>)}
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <label className="grid gap-1.5 text-sm">{t("Festival accent","ពណ៌ពិធីបុណ្យ")}<input type="color" className="h-12 w-20" value={d.color||"#ffcd87"} onChange={e=>update({...d,color:e.target.value})}/></label>
            <button type="button" className="min-h-12" onClick={()=>update({...d,color:""})}>{t("Use theme colors","ប្រើពណ៌ដើម")}</button>
          </div>
        </div>
      </section>
      <section data-theme-private-preview className="space-y-4 rounded-xl border border-white/15 bg-white/[0.025] p-3 sm:p-4">
        <div>
          <h3 className="font-semibold text-[#f4d9aa]">{t("2. Private preview","២. មើលជាមុន")}</h3>
          <p className="mt-1 text-xs leading-5 text-slate-300">{t("Try any date or style below. Preview choices never change the live website.","សាកល្បងកាលបរិច្ឆេទ ឬរូបរាងខាងក្រោម។ ការមើលជាមុនមិនប៉ះពាល់គេហទំព័រផ្ទាល់ទេ។")}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid min-w-0 gap-1.5 text-sm font-medium">{t("Preview date","កាលបរិច្ឆេទមើលជាមុន")}
            <input type="date" className="min-h-12 w-full min-w-0" value={day} onChange={e=>{setDay(e.target.value);setTheme("")}}/>
          </label>
          <label className="grid min-w-0 gap-1.5 text-sm font-medium">{t("Preview style","រូបរាងមើលជាមុន")}
            <select className="min-h-12 w-full min-w-0" aria-label={t("Preview only","មើលជាមុន")} value={theme} onChange={e=>setTheme(e.target.value)}>
              <option value="">{t("Auto by date","ស្វ័យប្រវត្តិតាមថ្ងៃ")}</option>
              <option value="original">{t("Original","ដើម")}</option>
              <optgroup label={t("Weekday themes","រូបរាងតាមថ្ងៃ")}>{WEEKDAY_THEMES.map(f=><option key={f.id} value={f.id}>{f[language]}</option>)}</optgroup>
              <optgroup label={t("Festival themes","រូបរាងពិធីបុណ្យ")}>{DISPLAY_THEMES.map(f=><option key={f.id} value={f.id}>{f[language]}</option>)}</optgroup>
            </select>
          </label>
        </div>
        <div className="grid grid-cols-1 gap-2 min-[390px]:grid-cols-2 sm:grid-cols-4">
          {WEEKDAY_THEMES.map(f=><button key={f.id} type="button" aria-pressed={weekday?.id===f.id} data-admin-weekday-choice={f.id} onClick={()=>setTheme(f.id)} className="flex min-h-12 items-center gap-2 rounded-lg border border-white/15 px-2 py-2 text-left text-xs" style={{borderColor:weekday?.id===f.id?f.swatch:undefined}}>
            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full text-[#171319]" style={{background:f.swatch}}>{f.icon}</span>{f[language]}
          </button>)}
        </div>
        {expanded && <div className="relative grid min-h-56 place-items-center overflow-hidden rounded-xl bg-[#16121c] text-white">
          {selected ? <><Stage key={selected.id} theme={selected.id} preview={d}/><strong>{selected[language]}</strong></> : weekday ? (
            <div data-weekday-preview={weekday.id} className="weekday-mini-preview relative isolate overflow-hidden">
              <div className="absolute inset-0 -z-10 opacity-70" data-motion="still" aria-hidden="true"><WeekdayArtwork kind={artworkKinds[WEEKDAY_THEMES.indexOf(weekday)] || "aurora"}/></div>
              <strong className="rounded-full border border-white/20 bg-black/60 px-4 py-2">{weekday[language]}</strong>
            </div>
          ) : t("Original","ដើម")}
        </div>}
        <button type="button" className="min-h-12 w-full" onClick={show}>{t("Open full preview","បើកមើលជាមុនពេញ")}</button>
        <p role="status" className="text-xs leading-5 text-slate-300">{!ok?t("Loading calendar…","កំពុងផ្ទុកប្រតិទិន…"):calendar.source==="offline"?t("Calendar unavailable","ប្រតិទិនមិនដំណើរការ"):t("Calendar connected","បានភ្ជាប់ប្រតិទិន")+" · "+calendar.events.filter(e=>e.enabled).length+" "+t("enabled schedules","កាលវិភាគបានបើក")}</p>
        {(!draft.engagement||!draft.wedding||draft.birthdays.includes(""))&&<p className="text-xs leading-5 text-amber-200">{t("Blank personal dates will not trigger celebrations.","ថ្ងៃពិសេសដែលមិនទាន់កំណត់នឹងមិនដំណើរការទេ។")}</p>}
      </section>
    </div>
  );
}
