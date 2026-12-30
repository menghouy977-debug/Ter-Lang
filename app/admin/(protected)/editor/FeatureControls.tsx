"use client";
import { useEffect, useState, type ReactNode } from "react";
import type { GalleryLayout, WebsiteFeatures } from "../../../../lib/site";
import { eligibleDailyMemories, type DailyPhoto, type DailyAlbum } from "../../../../lib/dailyMemory";
import { loadDailyMemoryLedger } from "../../../components/dailyMemoryFeed";
import { NewYearCard } from "../../../components/NewYearCountdown";
import { newYearMoment } from "../../../../lib/newYearCountdown";

function NewYearGreetingEditor({value,update,en,busy}: {value:WebsiteFeatures;update:(next:WebsiteFeatures)=>void;en:boolean;busy:boolean}) {
  const [language,setLanguage]=useState<"en"|"km"|null>(null);
  const [year,setYear]=useState(0);
  const t=(a:string,b:string)=>en?a:b;

  return <details className="admin-feature-select" data-new-year-greeting-editor>
    <summary className="cursor-pointer text-sm font-semibold text-[#f4d9aa]">{t("Personal New Year message","សារជូនពរឆ្នាំថ្មីផ្ទាល់ខ្លួន")}</summary>
    <div className="mt-3 grid gap-3 min-w-0">
      <p className="text-xs text-slate-400">{t("Write your own Jan 1 greeting. Leave either language empty for the original message. Saving publishes the wording; the card displays it on January 1.","សរសេរសារជូនពរផ្ទាល់ខ្លួនសម្រាប់ថ្ងៃទី ១ ខែមករា។ ទុកភាសាណាមួយឱ្យនៅទទេដើម្បីប្រើសារដើម។ ការរក្សាទុកនឹងផ្សព្វផ្សាយអត្ថបទ ហើយកាតនឹងបង្ហាញសារនេះនៅថ្ងៃទី ១ ខែមករា។")}</p>
      {([["newYearGreetingEn","en","English"],["newYearGreetingKm","km","ខ្មែរ"]] as const).map(([key,lang,label])=><label key={key} className="grid gap-1 min-w-0">
        {label}
        <textarea data-new-year-greeting={lang} lang={lang} value={value[key]} maxLength={240} rows={3} disabled={busy} placeholder={t("Original greeting","សារជូនពរដើម")} className="w-full min-w-0 rounded-lg border border-white/20 bg-black/30 p-2 text-sm text-white" onChange={e=>update({...value,[key]:e.target.value})}/>
        <span className="text-xs font-normal text-slate-400">{value[key].length}/240</span>
      </label>)}
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("Preview greeting","មើលសារជាមុន")}>
        {(["en","km"] as const).map(lang=><button key={lang} type="button" className="admin-feature-secondary" data-new-year-preview-language={lang} aria-pressed={language===lang} onClick={()=>{const now=Date.now();setYear(newYearMoment(now)?.year ?? new Date(now+7*60*60*1000).getUTCFullYear()+1);setLanguage(lang)}}>{lang==="en"?t("Preview English","មើលភាសាអង់គ្លេស"):t("Preview Khmer","មើលភាសាខ្មែរ")}</button>)}
        {language && <button type="button" className="admin-feature-secondary" onClick={()=>setLanguage(null)}>{t("Close preview","បិទការមើលជាមុន")}</button>}
      </div>
      {language && <div lang={language} className="min-w-0"><NewYearCard moment={{phase:"celebration",year}} en={language==="en"} message={language==="en"?value.newYearGreetingEn:value.newYearGreetingKm} preview/></div>}
    </div>
  </details>
}


const switches = [
  { id:"newYearCountdown", en:"New Year countdown", km:"រាប់ថយក្រោយឆ្លងឆ្នាំ", noteEn:"Show the homepage countdown on December 31 and celebration on January 1 (Cambodia time).", noteKm:"បង្ហាញការរាប់ថយក្រោយនៅទំព័រដើមថ្ងៃទី ៣១ ធ្នូ និងការអបអរឆ្នាំថ្មីថ្ងៃទី ១ មករា (ម៉ោងកម្ពុជា)។" },
  { id:"favoritesShelf", en:"My Favorites collection", km:"បណ្តុំរូបថតដែលចូលចិត្ត", noteEn:"Show the browser-only favorites collection, plus album heart buttons and the Favorites filter.", noteKm:"បង្ហាញបណ្តុំរូបថតដែលចូលចិត្តក្នុងកម្មវិធីរុករក ប៊ូតុងបេះដូង និងតម្រងក្នុងអាល់ប៊ុម។" },
  { id:"dailyMemory", en:"Memory of the Day", km:"អនុស្សាវរីយ៍ប្រចាំថ្ងៃ", noteEn:"Show or hide the homepage memory postcard.", noteKm:"បង្ហាញ ឬលាក់រូបអនុស្សាវរីយ៍នៅទំព័រដើម។" },
  { id:"memoryCalendar", en:"Memory calendar & year in review", km:"ប្រតិទិនអនុស្សាវរីយ៍ និងការរំលឹកប្រចាំឆ្នាំ", noteEn:"Show or hide the calendar and yearly slideshow in More memories. Photos and date filters stay unchanged.", noteKm:"បង្ហាញ ឬលាក់ប្រតិទិន និងការបញ្ចាំងរូបថតប្រចាំឆ្នាំ។ រូបថត និងតម្រងកាលបរិច្ឆេទនៅតែដដែល។" },
  { id:"galleryShortcuts", en:"Gallery shortcuts", km:"ផ្លូវកាត់សាលរូបថត", noteEn:"Photo albums, photobook and More memories navigation.", noteKm:"ផ្លូវកាត់ទៅអាល់ប៊ុម សៀវភៅរូបថត និងអនុស្សាវរីយ៍បន្ថែម។" },
  { id:"photoFilmstrip", en:"Photo thumbnail strip", km:"ជួររូបថតតូចៗ", noteEn:"Show clickable thumbnails in the photo viewer. Arrows, counter and zoom always remain.", noteKm:"បង្ហាញរូបតូចៗក្នុងកម្មវិធីមើលរូបថត។ ព្រួញ លេខរូប និងពង្រីកនៅតែដំណើរការ។" },
] as const;

export default function FeatureControls({ value, update, en, busy = false, children }: {
  value: WebsiteFeatures; update: (next: WebsiteFeatures) => void; en: boolean; busy?: boolean; children?: ReactNode;
}) {
  const [options, setOptions] = useState<{ photo: DailyPhoto; album: DailyAlbum }[]>([]);
  const [state, setState] = useState<"loading"|"ready"|"error">("loading");
  const [pickerOpen, setPickerOpen] = useState(Boolean(value.dailyMemoryPhotoId));
  useEffect(() => {
    // Automatic mode needs no gallery ledger until the admin chooses a photo.
    if (!value.dailyMemory || !pickerOpen || state !== "loading") return;
    let active = true;
    loadDailyMemoryLedger().then(data => {
      if (active) { setOptions(eligibleDailyMemories(data.photos, data.albums, data.events)); setState("ready"); }
    }).catch(() => { if (active) setState("error"); });
    return () => { active = false; };
  }, [value.dailyMemory, pickerOpen, state]);
  const missingPin = !!value.dailyMemoryPhotoId && !options.some(item => item.photo.id === value.dailyMemoryPhotoId);
  return (
    <section id="website-features" className="admin-feature-controls" aria-labelledby="website-features-heading">
      <div>
        <p className="admin-feature-kicker">{en ? "Quick control" : "ការគ្រប់គ្រងរហ័ស"}</p>
        <h2 id="website-features-heading">{en ? "Website features" : "មុខងារគេហទំព័រ"}</h2>
        <p className="text-sm text-slate-300">{en ? "Choose what visitors see. Save these controls separately from your story and playlist. Nothing is deleted." : "ជ្រើសរើសអ្វីដែលអ្នកទស្សនាអាចមើលឃើញ។ រក្សាទុកការកំណត់នេះដោយឡែកពីរឿងរ៉ាវ និងបទចម្រៀង។ មិនមានអ្វីត្រូវបានលុបឡើយ។"}</p>
      </div>
      <div className="admin-feature-list">
        {switches.map(item => (
          <div key={item.id} className="admin-feature-row">
            <div className="admin-feature-row-head">
              <div>
                <strong id={"feature-"+item.id}>{en ? item.en : item.km}</strong>
                <p className="text-sm text-slate-400" id={"feature-note-"+item.id}>{en ? item.noteEn : item.noteKm}</p>
              </div>
              <button type="button" role="switch" aria-checked={value[item.id]} aria-labelledby={"feature-"+item.id} aria-describedby={"feature-note-"+item.id}
                data-feature-key={item.id} disabled={busy} className="admin-feature-switch" onClick={() => update({...value,[item.id]:!value[item.id]})}>
                <span className="admin-feature-track" aria-hidden="true"><span/></span>
                <span aria-hidden="true">{value[item.id] ? (en?"On":"បើក") : (en?"Off":"បិទ")}</span>
              </button>
            </div>
            {item.id === "newYearCountdown" && value.newYearCountdown && <NewYearGreetingEditor value={value} update={update} en={en} busy={busy}/>}
            {item.id === "dailyMemory" && value.dailyMemory && (
              <div className="admin-feature-select">
                {!pickerOpen ? <>
                  <p className="text-sm font-semibold text-[#f4d9aa]">{en ? "Automatic daily memory" : "អនុស្សាវរីយ៍ប្រចាំថ្ងៃដោយស្វ័យប្រវត្តិ"}</p>
                  <p className="text-xs text-slate-400">{en ? "A different visible album photo appears each day at Cambodian midnight." : "រូបថតអាល់ប៊ុមដែលអាចមើលឃើញនឹងផ្លាស់ប្តូររាល់ថ្ងៃនៅពាក់កណ្តាលអធ្រាត្រ។"}</p>
                  <button type="button" data-daily-memory-choose className="admin-feature-secondary" disabled={busy} onClick={() => setPickerOpen(true)}>{en ? "Choose a specific photo" : "ជ្រើសរើសរូបថតជាក់លាក់"}</button>
                </> : <>
                <label htmlFor="daily-memory-photo-choice">{en ? "Choose the photo" : "ជ្រើសរើសរូបថត"}</label>
                <select id="daily-memory-photo-choice" disabled={busy} value={value.dailyMemoryPhotoId} onChange={event => update({...value,dailyMemoryPhotoId:event.target.value})}>
                  <option value="">{en ? "Automatic — a different memory each day" : "ស្វ័យប្រវត្តិ — រូបថតផ្សេងគ្នារៀងរាល់ថ្ងៃ"}</option>
                  {missingPin && <option value={value.dailyMemoryPhotoId}>{en ? "Previously chosen photo" : "រូបថតដែលបានជ្រើសរើសពីមុន"}</option>}
                  {options.map(({photo,album})=><option key={photo.id} value={photo.id}>{album.name} — {photo.title}</option>)}
                </select>
                <p className="text-xs text-slate-400" data-daily-memory-load-state={state} role="status">
                  {state==="loading" ? (en ? "Loading published album photos…" : "កំពុងផ្ទុករូបថតសាធារណៈ…") :
                   state==="error" ? (en ? "Unable to load photos; your saved choice is unchanged." : "មិនអាចផ្ទុករូបថតបានទេ។ ជម្រើសដែលបានរក្សាទុកមិនផ្លាស់ប្តូរ។") :
                   missingPin ? (en ? "That photo is no longer in the visible album list. Visitors will see an automatic memory instead." : "រូបថតនេះលែងមានក្នុងអាល់ប៊ុមដែលបង្ហាញទៀតហើយ។ ប្រើការជ្រើសរើសស្វ័យប្រវត្តិវិញ។") :
                   en ? "Automatic rotates at Cambodian midnight. A selected public photo stays featured until you change it." : "ស្វ័យប្រវត្តិប្តូរនៅពាក់កណ្តាលអធ្រាត្រ។ រូបថតសាធារណៈដែលបានជ្រើសរើសនឹងបង្ហាញរហូតដល់អ្នកផ្លាស់ប្តូរ។"}
                </p>
                {state === "error" && <button type="button" className="admin-feature-secondary" data-daily-memory-retry onClick={() => setState("loading")} disabled={busy}>{en ? "Retry photos" : "សាកល្បងរូបថតម្តងទៀត"}</button>}
                </>}
              </div>
            )}
          </div>
        ))}
        <div className="admin-feature-row">
          <div className="admin-feature-select !mt-0 !border-t-0 !pt-0">
            <label htmlFor="gallery-layout-choice">{en ? "Gallery card layout" : "ប្លង់កាតសាលរូបថត"}</label>
            <select id="gallery-layout-choice" disabled={busy} value={value.galleryLayout} onChange={event=>update({...value,galleryLayout:event.target.value as GalleryLayout})}>
              <option value="choice">{en ? "Let visitors choose (large by default)" : "ឱ្យអ្នកទស្សនាជ្រើសរើស (ធំជាលំនាំដើម)"}</option>
              <option value="choiceCompact">{en ? "Let visitors choose (compact by default)" : "ឱ្យអ្នកទស្សនាជ្រើសរើស (តូចជាលំនាំដើម)"}</option>
              <option value="spacious">{en ? "Always spacious" : "ប្លង់ធំជានិច្ច"}</option>
              <option value="compact">{en ? "Always compact" : "ប្លង់តូចជានិច្ច"}</option>
            </select>
            <p className="text-xs text-slate-400">{en ? "Changes card size only. Photos, album order, filters and captions stay the same." : "ផ្លាស់ប្តូរតែទំហំកាតប៉ុណ្ណោះ។ រូបថត លំដាប់អាល់ប៊ុម តម្រង និងចំណងជើងនៅដដែល។"}</p>
          </div>
        </div>
      </div>
      {children}
    </section>
  );
}