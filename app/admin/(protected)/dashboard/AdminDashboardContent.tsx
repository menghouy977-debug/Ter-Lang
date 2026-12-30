"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { dashboardPanelFromHash, pushAdminHash, type DashboardPanel } from "../../navigationState";
import type { AdminAlbumPhoto, AdminAlbumView } from "../../../../lib/albums/admin";
import type { FestivalCalendarEvent } from "../../../../lib/supabase/database.types";
import Monitor from "./Monitor";
import JourneyEditor from "./JourneyEditor";
import LibraryTools from "./LibraryTools";
import History from "./History";
import AlbumManagement from "./AlbumManagement";
import FestivalCalendarManagement from "./FestivalCalendarManagement";
import { useLanguage } from "../../../components/LanguageContext";

type Panel = DashboardPanel;

export default function AdminDashboardContent({ counts, albums, photos, calendarYear, festivalSchedules, festivalCalendarError }: {
  counts: { total: number; public: number; private: number };
  albums: AdminAlbumView[];
  photos: AdminAlbumPhoto[];
  calendarYear: number;
  festivalSchedules: FestivalCalendarEvent[];
  festivalCalendarError: string | null;
}) {
  const { language } = useLanguage();
  const en = language === "en";
  const t = (english: string, khmer: string) => en ? english : khmer;
  const [panel, setPanel] = useState<Panel>("overview");
  const [visited, setVisited] = useState<Set<Panel>>(()=>new Set(["overview"]));
  useEffect(() => {
    let frame = 0;
    const sync = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => {
      const id = dashboardPanelFromHash(window.location.hash); setPanel(id); setVisited(previous => previous.has(id) ? previous : new Set([...previous, id]));
    }); };
    sync(); window.addEventListener("hashchange", sync); window.addEventListener("popstate", sync);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", sync); window.removeEventListener("popstate", sync); };
  }, []);
  function selectPanel(id:Panel) { setPanel(id);setVisited(previous=>previous.has(id)?previous:new Set([...previous,id])); pushAdminHash("#"+id); }
  const panels: { id: Panel; icon: string; en: string; km: string }[] = [
    { id:"overview", icon:"▦", en:"Overview", km:"ទិដ្ឋភាពទូទៅ" },
    { id:"albums", icon:"▧", en:"Albums", km:"អាល់ប៊ុម" },
    { id:"journey", icon:"♡", en:"Journey", km:"ដំណើរស្នេហា" },
    { id:"calendar", icon:"▤", en:"Calendar", km:"ប្រតិទិន" },
    { id:"library", icon:"⚙", en:"Library tools", km:"ឧបករណ៍បណ្ណាល័យ" },
    { id:"activity", icon:"◷", en:"Activity & health", km:"សកម្មភាព និងស្ថានភាព" },
  ];
  const missing = photos.filter(p=>p.status==="ready"&&!p.memory_date).length;
  const empty = albums.filter(a=>a.visibility==="public"&&!photos.some(p=>p.album_id===a.id&&p.status==="ready"&&p.visibility==="public"));
  const stats = [
    {label:t("Ready photos","រូបថតរួចរាល់"), value:counts.total, accent:"text-[#f4d9aa]"},
    {label:t("Public","សាធារណៈ"), value:counts.public, accent:"text-emerald-200"},
    {label:t("Private","ឯកជន"), value:counts.private, accent:"text-slate-200"},
    {label:t("Albums","អាល់ប៊ុម"), value:albums.length, accent:"text-rose-200"},
  ];
  function open(id:Panel) {
    selectPanel(id);
    requestAnimationFrame(()=>document.getElementById("dashboard-section-start")?.scrollIntoView({block:"start",behavior:"instant"}));
  }
  return <main data-admin-dashboard data-admin-panel={panel} className="px-4 py-7 pb-24 sm:px-8 sm:py-10">
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#d8b576]">{t("Management workspace","កន្លែងគ្រប់គ្រង")}</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">{t("Admin dashboard","ផ្ទាំងគ្រប់គ្រង")}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{t("Choose one task at a time. Your photos and website settings are managed from here.","ជ្រើសមុខងារមួយម្តងៗ ដើម្បីគ្រប់គ្រងរូបថត និងការកំណត់គេហទំព័រ។")}</p>
      </div>
      <div id="dashboard-section-start" aria-hidden="true" className="scroll-mt-4 sm:scroll-mt-40"/>
      <nav id="admin-dashboard-views" className="admin-dashboard-task-nav mb-6 flex gap-2 rounded-2xl border border-white/10 bg-[#171319] p-2 sm:grid sm:grid-cols-3 lg:grid-cols-6" aria-label={t("Dashboard sections","ផ្នែកគ្រប់គ្រង")}>
        <div className="flex w-full min-w-0 items-center gap-2 sm:hidden">
          <label className="min-w-0 flex-1">
            <span className="sr-only">{t("Dashboard section","ផ្នែកគ្រប់គ្រង")}</span>
            <select data-dashboard-section-select value={panel} onChange={event=>open(event.target.value as Panel)} className="min-h-11 w-full min-w-0 rounded-xl border border-[#d8b576]/40 bg-[#201a21] px-3 py-2 text-sm font-semibold text-[#f4d9aa]">
              {panels.map(p=><option key={p.id} value={p.id}>{p.icon} {t(p.en,p.km)}</option>)}
            </select>
          </label>
          {panel!=="overview"&&<button data-dashboard-mobile-back type="button" aria-label={t("Back to overview","ត្រឡប់ទៅទិដ្ឋភាពទូទៅ")} className="min-h-11 max-w-[42%] shrink-0 rounded-xl border border-[#d8b576]/30 px-3 py-2 text-xs font-semibold leading-snug text-[#f4d9aa]" onClick={()=>open("overview")}>{t("← Overview","← ទិដ្ឋភាពទូទៅ")}</button>}
        </div>
        <div className="hidden sm:contents">
        {panels.map(p=><button key={p.id} type="button" aria-pressed={panel===p.id} onClick={()=>selectPanel(p.id)} className={`min-h-12 rounded-xl px-3 py-2 text-left text-sm font-semibold transition ${panel===p.id?"bg-[#d8b576]/15 text-[#f4d9aa] ring-1 ring-[#d8b576]/30":"text-slate-300 hover:bg-white/5"}`}><span aria-hidden className="mr-2">{p.icon}</span>{t(p.en,p.km)}</button>)}
        </div>
      </nav>
      {panel!=="overview"&&<button type="button" className="admin-section-back !hidden sm:!inline-flex" onClick={()=>open("overview")}>{t("← Back to overview","← ត្រឡប់ទៅទិដ្ឋភាពទូទៅ")}</button>}
      <section hidden={panel!=="overview"} className="space-y-7" aria-label={t("Overview","ទិដ្ឋភាពទូទៅ")}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map(s=><article key={s.label} className="rounded-2xl border border-white/10 bg-[#171319] p-4 sm:p-5"><p className="text-xs font-medium text-slate-400">{s.label}</p><p className={`mt-2 text-3xl font-bold tabular-nums ${s.accent}`}>{s.value}</p></article>)}
        </div>
        <section>
          <h2 className="mb-3 text-lg font-semibold">{t("Quick actions","មុខងាររហ័ស")}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="/admin/editor#website-features" data-admin-feature-link className="group rounded-2xl border border-[#d8b576]/35 bg-[#d8b576]/10 p-5 transition hover:bg-[#d8b576]/15"><span aria-hidden className="text-xl text-[#d8b576]">✧</span><h3 className="mt-2 text-lg font-semibold text-[#f4d9aa]">{t("Website features","មុខងារគេហទំព័រ")}</h3><p className="mt-1 text-sm text-slate-300">{t("Control Memory of the Day, gallery shortcuts and photo viewer.","គ្រប់គ្រងអនុស្សាវរីយ៍ប្រចាំថ្ងៃ ផ្លូវកាត់ និងកម្មវិធីមើលរូបថត។")}</p><span className="mt-3 inline-block text-sm font-semibold text-[#f4d9aa]">{t("Manage features →","គ្រប់គ្រងមុខងារ →")}</span></Link>

            <Link href="/admin/editor#visitor-copy" data-admin-wording-link className="group rounded-2xl border border-[#d8b576]/35 bg-[#d8b576]/10 p-5 transition hover:bg-[#d8b576]/15"><span aria-hidden className="text-xl text-[#d8b576]">✎</span><h3 className="mt-2 text-lg font-semibold text-[#f4d9aa]">{t("Page wording & owner credit","អត្ថបទ និងសិទ្ធិម្ចាស់")}</h3><p className="mt-1 text-sm text-slate-300">{t("Edit introductions and the footer credit in English or Khmer.","កែអត្ថបទណែនាំ និងសិទ្ធិម្ចាស់ជាភាសាអង់គ្លេស ឬខ្មែរ។")}</p><span className="mt-3 inline-block text-sm font-semibold text-[#f4d9aa]">{t("Edit wording ↗","កែអត្ថបទ ↗")}</span></Link>
            <Link href="/admin/photos#upload-album" className="group rounded-2xl border border-[#d8b576]/35 bg-[#d8b576]/10 p-5 transition hover:bg-[#d8b576]/15"><span aria-hidden className="text-xl text-[#d8b576]">▧</span><h3 className="mt-2 text-lg font-semibold text-[#f4d9aa]">{t("Upload to Photo Album","បង្ហោះទៅអាល់ប៊ុមរូបថត")}</h3><p className="mt-1 text-sm text-slate-300">{t("Choose an album for your photos.","ជ្រើសអាល់ប៊ុមសម្រាប់រូបថត។")}</p><span className="mt-3 inline-block text-sm font-semibold text-[#f4d9aa]">{t("Upload photos →","បង្ហោះរូបថត →")}</span></Link>
            <Link href="/admin/photos#upload-more" className="group rounded-2xl border border-rose-200/30 bg-rose-200/[0.07] p-5 transition hover:bg-rose-200/10"><span aria-hidden className="text-xl text-rose-200">♡</span><h3 className="mt-2 text-lg font-semibold text-rose-100">{t("Upload to More memories","បង្ហោះទៅអនុស្សាវរីយ៍បន្ថែម")}</h3><p className="mt-1 text-sm text-slate-300">{t("Share standalone photos, separate from albums.","បង្ហោះរូបថតដោយឡែកពីអាល់ប៊ុម។")}</p><span className="mt-3 inline-block text-sm font-semibold text-rose-100">{t("Upload photos →","បង្ហោះរូបថត →")}</span></Link>
            <Link href="/admin/photos#manage" className="rounded-2xl border border-white/10 bg-[#171319] p-5 transition hover:border-white/25"><h3 className="text-base font-semibold">{t("Manage photos","គ្រប់គ្រងរូបថត")} →</h3><p className="mt-1 text-sm text-slate-400">{t("Search, edit, publish or restore photos.","ស្វែងរក កែសម្រួល បង្ហោះ ឬស្ដាររូបថត។")}</p></Link>
            <button type="button" onClick={()=>open("albums")} className="rounded-2xl border border-white/10 bg-[#171319] p-5 text-left transition hover:border-white/25"><h3 className="text-base font-semibold">{t("Manage albums","គ្រប់គ្រងអាល់ប៊ុម")} →</h3><p className="mt-1 text-sm text-slate-400">{t("Create albums, change covers and order.","បង្កើតអាល់ប៊ុម ប្ដូររូបគម្រប និងលំដាប់។")}</p></button>
            <Link href="/admin/events" className="rounded-2xl border border-white/10 bg-[#171319] p-5 transition hover:border-white/25"><h3 className="text-base font-semibold">{t("Organize gallery events","រៀបចំព្រឹត្តិការណ៍")} →</h3><p className="mt-1 text-sm text-slate-400">{t("Assign albums to events and reorder them.","កំណត់អាល់ប៊ុមតាមព្រឹត្តិការណ៍ និងរៀបលំដាប់។")}</p></Link>
            <Link href="/admin/editor" className="rounded-2xl border border-white/10 bg-[#171319] p-5 transition hover:border-white/25"><h3 className="text-base font-semibold">{t("Edit website","កែគេហទំព័រ")} →</h3><p className="mt-1 text-sm text-slate-400">{t("Update story, dates, appearance and music.","កែរឿងរ៉ាវ កាលបរិច្ឆេទ រូបរាង និងតន្ត្រី។")}</p></Link>
          </div>
        </section>
        <details className="rounded-2xl border border-white/10 bg-[#171319] p-4 sm:p-5">
          <summary className="cursor-pointer text-sm font-semibold text-[#f4d9aa]">{t("Collection checklist","បញ្ជីត្រួតពិនិត្យ")} · {missing+empty.length} {t("items","ចំណុច")}</summary>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <Link href="/admin/photos#dates" className="rounded-xl border border-white/10 p-3 text-slate-300">{t("Missing memory dates","រូបថតគ្មានកាលបរិច្ឆេទ")}: <strong>{missing}</strong> →</Link>
            <Link href="/admin/photos#upload" className="rounded-xl border border-white/10 p-3 text-slate-300">{t("Empty public albums","អាល់ប៊ុមទទេ")}: <strong>{empty.length}</strong> →<small className="mt-1 block text-slate-400">{empty.map(a=>a.name).join(" · ")}</small></Link>
            <button type="button" onClick={()=>open("calendar")} className="rounded-xl border border-white/10 p-3 text-left text-slate-300">{festivalCalendarError?t("Calendar unavailable","ប្រតិទិនមិនអាចប្រើបាន"):`${t("Enabled festival schedules","កាលវិភាគបុណ្យ")}: ${festivalSchedules.filter(f=>f.enabled).length}`} →</button>
          </div>
        </details>
      </section>
      <div hidden={panel!=="albums"} aria-label={t("Album management","គ្រប់គ្រងអាល់ប៊ុម")} className="[&>section]:mt-0">{visited.has("albums")&&<AlbumManagement albums={albums} photos={photos}/>}</div>
      <div hidden={panel!=="journey"} aria-label={t("Journey editor","កែដំណើរស្នេហា")} className="[&>section]:mt-0">{visited.has("journey")&&<JourneyEditor en={en} photos={photos.filter(p=>p.status==="ready"&&p.visibility==="public"&&albums.some(a=>a.id===p.album_id&&a.visibility==="public"))}/>}</div>
      <div hidden={panel!=="calendar"} aria-label={t("Festival calendar","ប្រតិទិនពិធីបុណ្យ")} className="[&>section]:mt-0">{visited.has("calendar")&&<FestivalCalendarManagement initialYear={calendarYear} initialSchedules={festivalSchedules} loadError={festivalCalendarError}/>}</div>
      <div hidden={panel!=="library"} aria-label={t("Library tools","ឧបករណ៍បណ្ណាល័យ")} className="[&>section]:mt-0">{visited.has("library")&&<LibraryTools albums={albums} en={en}/>}</div>
      <div hidden={panel!=="activity"} aria-label={t("Activity and health","សកម្មភាព និងស្ថានភាព")} className="space-y-5 [&>section]:mt-0">{visited.has("activity")&&<><Monitor en={en}/><History en={en}/></>}</div>
    </div>
  </main>;
}
