"use client";
import { useState } from "react";
import { defaultVisitorCopy, type VisitorCopy } from "../../../../lib/site";
const labels: Record<keyof VisitorCopy["en"], [string, string]> = {
  ownerCredit: ["Website ownership credit (footer)", "សិទ្ធិម្ចាស់គេហទំព័រ (ផ្នែកខាងក្រោម)"],
  welcome: ["Welcome screen", "អេក្រង់ស្វាគមន៍"],
  homeClosing: ["Homepage closing line", "ពាក្យបញ្ចប់ទំព័រដើម"],
  gallery: ["Gallery introduction", "ការណែនាំសាលរូបថត"],
  timeline: ["Timeline introduction", "ការណែនាំដំណើរតាមពេលវេលា"],
  journey: ["Love Journey introduction", "ការណែនាំដំណើរស្នេហា"],
  story: ["Our Story introduction", "ការណែនាំរឿងរ៉ាវរបស់យើង"],
  aboutUs: ["About Us introduction", "ការណែនាំអំពីយើង"],
  photobook: ["Photobook opening page", "ទំព័រដំបូងសៀវភៅរូបថត"],
  dailyEmpty: ["Daily memory unavailable message", "សារពេលគ្មានរូបថតប្រចាំថ្ងៃ"],
};
export default function VisitorCopyEditor({value,update,en,busy}: {value:VisitorCopy;update:(next:VisitorCopy)=>void;en:boolean;busy:boolean}) {
  const [language,setLanguage]=useState<"en"|"km">(en?"en":"km");
  const t=(a:string,b:string)=>en?a:b;
  return <div className="mt-4 space-y-4" data-visitor-copy-editor>
    <p className="text-sm text-slate-300">{t("Give each page a different purpose. Keep introductions short; your personal story, photos and captions are edited elsewhere.","ផ្តល់គោលបំណងខុសគ្នាដល់ទំព័រនីមួយៗ។ សរសេរការណែនាំឱ្យខ្លី។ រឿងរ៉ាវ រូបថត និងចំណងជើងអាចកែសម្រួលនៅផ្នែកផ្សេង។")}</p>
    <div className="flex flex-wrap gap-2" role="group" aria-label={t("Wording language","ភាសាសម្រាប់អត្ថបទ")}>
      {(["km","en"] as const).map(lang=><button key={lang} type="button" aria-pressed={language===lang} className="rounded-full border border-white/15 px-4 py-2 aria-pressed:bg-rose-200 aria-pressed:text-black" onClick={()=>setLanguage(lang)}>{lang==="en"?"English":"ខ្មែរ"}</button>)}
      <button type="button" className="admin-feature-secondary ml-auto" disabled={busy} onClick={()=>update({...value,[language]:{...defaultVisitorCopy[language]}})}>{t("Restore default wording for this language","ស្ដារអត្ថបទដើមសម្រាប់ភាសានេះ")}</button>
    </div>
    {(Object.keys(labels) as (keyof VisitorCopy["en"])[]).map(key=><label key={key} className="block text-sm">{labels[key][en?0:1]}
      <textarea data-visitor-copy-key={key} lang={language} rows={2} required maxLength={240} disabled={busy} value={value[language][key]} onChange={e=>update({...value,[language]:{...value[language],[key]:e.target.value}})}/>
      <small className="text-slate-400">{value[language][key].length}/240</small>
    </label>)}
    <p className="text-xs text-slate-400">{t("Publish to website above when ready. Both languages are saved together.","ចុចផ្សព្វផ្សាយទៅគេហទំព័រនៅខាងលើពេលរួចរាល់។ ភាសាទាំងពីរនឹងត្រូវបានរក្សាទុកជាមួយគ្នា។")}</p>
  </div>;
}
