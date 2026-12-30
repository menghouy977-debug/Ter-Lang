"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "../../../components/LanguageContext";
import { analyticsCsv, type AnalyticsSummary, type DeviceFamily } from "../../../../lib/analytics/metrics";

const names: Record<DeviceFamily,[string,string,string]> = {
 iphone:["iPhone","iPhone","📱"],"android-phone":["Android phone","ទូរស័ព្ទ Android","📱"],ipad:["iPad","iPad","▣"],"android-tablet":["Android tablet","ថេប្លេត Android","▣"],windows:["Windows PC","កុំព្យូទ័រ Windows","▰"],mac:["Mac","Mac","▰"],linux:["Linux / Chromebook","Linux / Chromebook","▰"],other:["Other devices","ឧបករណ៍ផ្សេងៗ","◇"],
};
const card="rounded-2xl border border-[#d8b576]/15 bg-[#19141d] p-4 sm:p-6";
export default function AnalyticsPanel() {
 const {language}=useLanguage(), en=language==="en";
 const [period,setPeriod]=useState<"7"|"30"|"0">("7");
 const [snapshot,setSnapshot]=useState<{period:"7"|"30"|"0";data:AnalyticsSummary}|null>(null);
 const data=snapshot?.period===period?snapshot.data:null;
 const latestData=snapshot?.data??null;
 const [loading,setLoading]=useState(true), [saving,setSaving]=useState(false), [error,setError]=useState(false), [saveError,setSaveError]=useState(false);
 const [exportError,setExportError]=useState(false);
 const token=useRef(0);
 const refresh=useCallback(async()=>{
   const id=++token.current;setLoading(true);setError(false);setExportError(false);
   try {
     const r=await fetch("/api/admin/analytics?days="+period,{cache:"no-store",signal:AbortSignal.timeout(8000)});
     if(!r.ok)throw Error("analytics");
     const result=await r.json() as AnalyticsSummary;
     if(id===token.current)setSnapshot({period,data:result});
   }catch{if(id===token.current)setError(true);}
   finally{if(id===token.current)setLoading(false);}
 },[period]);
 const invalidate=useCallback(()=>{token.current++;},[]);
 useEffect(()=>{const timer=setTimeout(()=>void refresh(),0);return()=>{clearTimeout(timer);invalidate();};},[refresh,invalidate]);
 const toggle=async()=>{
   if(!data||saving||loading)return;
   setSaving(true);setSaveError(false);
   try{
     const r=await fetch("/api/admin/analytics",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled:!data.enabled}),signal:AbortSignal.timeout(8000)});
     if(!r.ok)throw Error("save");
     const v=await r.json();setSnapshot(s=>s?{...s,data:{...s.data,enabled:v.enabled}}:s);await refresh();
   }catch{setSaveError(true);}
   finally{setSaving(false);}
 };
 const exportReport=()=>{
   if(!data||loading||saving||error)return;
   setExportError(false);
   try {
     const {filename,csv}=analyticsCsv(data,period);
     const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
     const anchor=document.createElement("a");anchor.href=url;anchor.download=filename;
     document.body.appendChild(anchor);
     try {anchor.click();} finally {anchor.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);}
   } catch {setExportError(true);}
 };
 const fmt=(n:number)=>new Intl.NumberFormat(en?"en":"km").format(n);
 const maximum=Math.max(1,...(data?.daily.map(d=>d.pageViews)??[]));
 return <section data-analytics-panel className="space-y-5">
  <header className="flex flex-wrap items-end justify-between gap-3">
   <div><p className="text-xs font-semibold uppercase tracking-[.22em] text-[#d8b576]">{en?"Website insights":"ស្ថិតិគេហទំព័រ"}</p><h1 className="mt-2 font-serif text-4xl text-[#f4d9aa]">{en?"Visitor analytics":"ស្ថិតិអ្នកចូលទស្សនា"}</h1><p className="mt-1 text-sm text-slate-300">{en?"See how often your memories are visited, and from what devices.":"មើលចំនួនអ្នកចូលទស្សនា និងប្រភេទឧបករណ៍ដែលបានប្រើ។"}</p></div>
   <button type="button" onClick={()=>void refresh()} disabled={loading||saving} className="min-h-11 rounded-lg border border-[#d8b576]/30 px-4 text-sm text-[#f4d9aa] disabled:opacity-50" data-analytics-refresh>{loading?(en?"Loading…":"កំពុងផ្ទុក…"):(en?"Refresh":"ផ្ទុកឡើងវិញ")}</button>
  </header>
  <div className={card+" flex flex-wrap items-center justify-between gap-4"}>
   <div><p className="text-lg font-semibold">{en?"Count anonymous visits":"រាប់ការចូលទស្សនាដោយអនាមិក"}</p><p className="mt-1 text-sm text-slate-300">{en?"Only totals and device categories are saved. No IP addresses or unique device IDs.":"រក្សាទុកតែចំនួនសរុប និងប្រភេទឧបករណ៍។ មិនរក្សាទុកអាសយដ្ឋាន IP ឬលេខសម្គាល់ឧបករណ៍។"}</p></div>
   <button role="switch" aria-checked={latestData?.enabled??false} aria-label={en?"Count anonymous visits":"រាប់ការចូលទស្សនាដោយអនាមិក"} type="button" disabled={!data||loading||saving||error} onClick={()=>void toggle()} className={`min-h-11 min-w-28 rounded-full border px-4 font-semibold disabled:opacity-50 ${latestData?.enabled?"border-emerald-300/40 bg-emerald-300/15 text-emerald-200":"border-white/20 bg-white/5 text-slate-300"}`} data-analytics-toggle>{saving?(en?"Saving…":"កំពុងរក្សាទុក…"):!latestData?(loading?(en?"Checking…":"កំពុងពិនិត្យ…"):(en?"Unavailable":"មិនអាចប្រើបាន")):latestData.enabled?(en?"On":"បើក"):(en?"Off":"បិទ")}</button>
  </div>
  {saveError&&<p role="alert" className="text-sm text-rose-200">{en?"Setting could not be saved. Try again.":"មិនអាចរក្សាទុកការកំណត់បានទេ។ សូមសាកល្បងម្តងទៀត។"}</p>}
   <div className="flex flex-wrap items-center justify-between gap-3">
   <div className="flex flex-wrap gap-2" role="group" aria-label={en?"Date range":"រយៈពេល"}>
    {([["7","7 days","៧ ថ្ងៃ"],["30","30 days","៣០ ថ្ងៃ"],["0","All time","គ្រប់ពេល"]] as const).map(([value,enName,kmName])=><button type="button" key={value} aria-pressed={period===value} onClick={()=>{if(value!==period){invalidate();setLoading(true);setError(false);setPeriod(value);}}} disabled={saving} className={`min-h-11 rounded-full border px-4 text-sm ${period===value?"border-[#d8b576]/40 bg-[#d8b576]/15 text-[#f4d9aa]":"border-white/10 text-slate-300"}`} data-analytics-period={value}>{en?enName:kmName}</button>)}
   </div>
   <button type="button" onClick={exportReport} disabled={!data||loading||saving||error} data-analytics-export className="min-h-11 inline-flex items-center justify-center gap-2 rounded-lg border border-[#d8b576]/35 bg-[#d8b576]/10 px-4 text-sm font-semibold text-[#f4d9aa] disabled:opacity-50">
     <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" strokeLinecap="round" strokeLinejoin="round"/></svg>
     {en?"Download CSV":"ទាញយក CSV"}
   </button>
   </div>
   <p className="text-xs text-slate-400">{en?"Download the selected totals, device groups and daily activity in Excel-compatible CSV. All time includes the last 30 daily rows.":"ទាញយកចំនួនសរុប ប្រភេទឧបករណ៍ និងសកម្មភាពប្រចាំថ្ងៃតាមរយៈពេលដែលបានជ្រើស ជាឯកសារ CSV សម្រាប់ Excel។ គ្រប់ពេលមានទិន្នន័យប្រចាំថ្ងៃ ៣០ ថ្ងៃចុងក្រោយ។"}</p>
   {exportError&&<p role="alert" className="text-sm text-rose-200">{en?"Could not create the report. Refresh and try again.":"មិនអាចបង្កើតរបាយការណ៍បានទេ។ សូមផ្ទុកឡើងវិញ រួចសាកល្បងម្តងទៀត។"}</p>}
  {error&&<div role="alert" className={card+" text-amber-100"}>{data?(en?"Refresh failed. Showing the last loaded statistics for this date range. Try Refresh again.":"មិនអាចធ្វើបច្ចុប្បន្នភាពបានទេ។ កំពុងបង្ហាញស្ថិតិចុងក្រោយសម្រាប់ចន្លោះកាលបរិច្ឆេទនេះ។ សូមចុចធ្វើបច្ចុប្បន្នភាពម្តងទៀត។"):(en?"Could not load this date range. Try Refresh again.":"មិនអាចផ្ទុកស្ថិតិសម្រាប់ចន្លោះកាលបរិច្ឆេទនេះបានទេ។ សូមចុចធ្វើបច្ចុប្បន្នភាពម្តងទៀត។")}</div>}
  {!data&&!error&&<div className={card} role="status">{en?"Loading statistics…":"កំពុងផ្ទុកស្ថិតិ…"}</div>}
  {data&&<>
   <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-busy={loading}>
    {([["visits",en?"Visits":"ការចូលទស្សនា",data.visits],["views",en?"Page views":"ការមើលទំព័រ",data.pageViews],["today-visits",en?"Today's visits":"ការចូលទស្សនាថ្ងៃនេះ",data.todayVisits],["today-views",en?"Today's page views":"ការមើលទំព័រថ្ងៃនេះ",data.todayViews]] as const).map(([key,label,value])=><div className={card} key={key}><p className="text-xs text-slate-300 sm:text-sm">{label}</p><p className="mt-2 text-2xl font-bold tabular-nums text-[#f4d9aa] sm:text-4xl" data-analytics-count={key}>{fmt(value)}</p></div>)}
   </div>
   <div className="grid gap-4 lg:grid-cols-[1fr_1.15fr]">
    <div className={card}><h2 className="font-serif text-2xl">{en?"Devices":"ឧបករណ៍"}</h2><p className="mt-1 text-xs text-slate-400">{en?"By page views":"តាមការមើលទំព័រ"}</p>
     <div className="mt-5 space-y-4">{data.devices.length?data.devices.map(d=>{const [english,khmer,icon]=names[d.device]??names.other;return <div key={d.device} data-analytics-device={d.device}><div className="flex justify-between gap-2 text-sm"><span><span aria-hidden="true">{icon} </span>{en?english:khmer}</span><span className="tabular-nums text-[#f4d9aa]">{Math.round(d.pageViews/Math.max(data.pageViews,1)*100)}%</span></div><p className="mt-1 text-xs tabular-nums text-slate-400">{en?"Visits":"ការចូលទស្សនា"}: {fmt(d.visits)} · {en?"Views":"ការមើលទំព័រ"}: {fmt(d.pageViews)}</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div style={{width:`${d.pageViews/Math.max(data.pageViews,1)*100}%`}} className="h-full rounded-full bg-gradient-to-r from-[#d8b576] to-[#edb6c3]"/></div></div>}):<p className="py-6 text-sm text-slate-400">{en?"No visits recorded yet.":"មិនទាន់មានការចូលទស្សនាដែលបានកត់ត្រាទេ។"}</p>}</div>
    </div>
    <div className={card}><h2 className="font-serif text-2xl">{en?"Daily activity":"សកម្មភាពប្រចាំថ្ងៃ"}</h2><p className="mt-1 text-xs text-slate-400">{en?(period==="7"?"Last 7 days · Cambodia time":"Last 30 days · Cambodia time"):(period==="7"?"៧ ថ្ងៃចុងក្រោយ · ម៉ោងកម្ពុជា":"៣០ ថ្ងៃចុងក្រោយ · ម៉ោងកម្ពុជា")}</p>
    <div className="mt-5 flex h-36 items-end gap-1" aria-label={en?"Daily page-view chart":"ក្រាហ្វការមើលទំព័រប្រចាំថ្ងៃ"}>{data.daily.map(d=><div key={d.day} title={d.day+": "+fmt(d.pageViews)} className="flex h-full min-w-0 flex-1 flex-col justify-end" aria-label={d.day+": "+fmt(d.pageViews)}><div className="min-h-[2px] rounded-t bg-gradient-to-t from-[#a98454] to-[#f4d9aa]" style={{height:`${d.pageViews/maximum*100}%`}}/></div>)}</div>
    <div className="mt-2 flex justify-between text-xs text-slate-400"><span>{data.daily[0]?.day}</span><span>{data.daily.at(-1)?.day}</span></div>
    <details className="mt-4 text-sm text-slate-300"><summary className="cursor-pointer">{en?"Daily numbers":"ចំនួនប្រចាំថ្ងៃ"}</summary><div className="mt-3 max-h-52 overflow-y-auto">{[...data.daily].reverse().map(d=><div key={d.day} className="flex justify-between border-b border-white/5 py-2"><span>{d.day}</span><span>{fmt(d.visits)} / {fmt(d.pageViews)}</span></div>)}</div></details></div>
   </div>
   <p className="text-xs leading-relaxed text-slate-400">{en?"Visits are approximate browser-tab sessions (30 minutes of inactivity starts a new one); they are not unique people or identified physical devices. Admin sessions, common bots and privacy opt-outs are excluded. Counts begin once enabled; they cannot recover earlier visits.":"ការចូលទស្សនាគឺជាការប៉ាន់ប្រមាណតាមផ្ទាំងកម្មវិធីរុករក (អសកម្ម ៣០ នាទី នឹងរាប់ជាថ្មី)។ មិនមែនជាចំនួនមនុស្ស ឬឧបករណ៍ជាក់លាក់ទេ។ មិនរាប់អ្នកគ្រប់គ្រង រ៉ូបូត និងអ្នកដែលជ្រើសរើសមិនឲ្យតាមដាន។ ចាប់ផ្តើមរាប់ពេលបើកមុខងារ។"}</p>
  </>}
 </section>;
}
