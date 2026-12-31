"use client";

import Link, { useLinkStatus } from "next/link";
import { useEffect, useRef } from "react";
import { pushAdminHash } from "./navigationState";
import { usePathname } from "next/navigation";
import { useLanguage } from "../components/LanguageContext";
import { signOutAdmin } from "./actions";
import AdminMusicDock from "../components/AdminMusicDock";

function LinkPending({en}: {en:boolean}) {
  const {pending}=useLinkStatus();
  return pending ? <span className="admin-nav-pending" role="status">{en ? "Opening…" : "កំពុងបើក…"}</span> : null;
}

export default function AdminNavigation({ email, preview = false }: { email: string; preview?: boolean }) {
  const { language, setLanguage } = useLanguage();
  const pathname = usePathname();
  const en = language === "en";
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    const update = () => root.style.setProperty("--admin-header-height", `${Math.ceil(header.getBoundingClientRect().height)}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => {
      observer.disconnect();
      const activeHeader = document.querySelector("[data-admin-navigation]");
      if (!activeHeader || activeHeader === header) root.style.removeProperty("--admin-header-height");
    };
  }, []);
  // Keep section jumps and clean navigation instant; warn only before leaving an edited form.
  const canLeaveEditor = () => pathname !== "/admin/editor" ||
    !document.querySelector('[data-editor-unsaved="true"]') ||
    window.confirm(en ? "You have unsaved editor changes. Leave without saving?" : "អ្នកមានការកែប្រែមិនទាន់រក្សាទុក។ ចាកចេញដោយមិនរក្សាទុកឬ?");
  const guardEditorLink = (event: { preventDefault: () => void }, href: string) => {
    if (href.split("#")[0] !== pathname && !canLeaveAdminPage()) event.preventDefault();
  };
  function canLeaveAdminPage() {
    if (pathname === "/admin/photos") {
      const reason = document.querySelector("[data-photo-upload-exit]")?.getAttribute("data-photo-upload-exit");
      if (reason === "uploading") return window.confirm(en ? "A photo upload is in progress. Leaving now may interrupt it. Leave anyway?" : "ការបង្ហោះរូបថតកំពុងដំណើរការ។ ចាកចេញឥឡូវនេះ អាចបញ្ឈប់ការបង្ហោះ។");
      if (reason === "unfinished") return window.confirm(en ? "You have photos that haven't been uploaded. Leave anyway?" : "មានរូបថតដែលមិនទាន់បង្ហោះរួច។ ចាកចេញឥឡូវនេះ?");
    }
    return canLeaveEditor();
  }
  const links = [
    { href: "/admin/dashboard#overview", en: "Overview", km: "ផ្ទាំងគ្រប់គ្រង", icon: "▦" },
    { href: "/admin/photos#upload", en: "Photos & uploads", km: "រូបថត និងការបង្ហោះ", icon: "▧" },
    { href: "/admin/events", en: "Gallery events", km: "ព្រឹត្តិការណ៍", icon: "▤" },
    { href: "/admin/editor", en: "Website editor", km: "កែគេហទំព័រ", icon: "✎" },
  ];
  links.push({ href: "/admin/analytics", en: "Analytics", km: "ស្ថិតិអ្នកចូលទស្សនា", icon: "▥" });
  const entries = preview ? [
    { ...links[0], href: "/preview-admin" },
    { ...links[1], href: "/preview-admin?photos=1" }
  ] : links;
  return (
    <header ref={headerRef} data-admin-navigation className="sm:sticky sm:top-0 z-40 border-b border-[#d8b576]/15 bg-[#120f15]/95 px-4 py-3 shadow-lg shadow-black/15 backdrop-blur-xl sm:px-8">
      <div className="mx-auto max-w-6xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href={preview ? "/preview-admin" : "/admin/dashboard#overview"} onNavigate={event => guardEditorLink(event, preview ? "/preview-admin" : "/admin/dashboard#overview")} className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#d8b576]/30 bg-[#d8b576]/10 text-xl text-[#d8b576]">♡</span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#f8f5f0]">Our Memories <span className="text-[#d8b576]">· Admin</span></p>
              <p className="truncate text-xs text-slate-400">{preview ? (en ? "Read-only preview" : "សាកល្បង") : email}</p>
            </div>
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex rounded-lg border border-white/10 bg-white/5 p-0.5" role="group" aria-label={en ? "Language" : "ភាសា"}>
              {(["km","en"] as const).map(lang=><button key={lang} type="button" onClick={()=>setLanguage(lang)} aria-pressed={language===lang} className={`rounded-md px-2.5 py-1.5 font-semibold ${language===lang?"bg-[#d8b576] text-[#20171a]":"text-slate-300 hover:text-white"}`}>{lang.toUpperCase()}</button>)}
            </div>
            <Link href="/" onNavigate={event => guardEditorLink(event, "/")} className="rounded-lg border border-white/15 px-3 py-2 text-slate-200 hover:bg-white/10">{en ? "View website ↗" : "មើលគេហទំព័រ ↗"}</Link>
            {!preview && <form action={signOutAdmin} onSubmit={event => { if (!canLeaveAdminPage()) event.preventDefault(); }}><button type="submit" className="rounded-lg border border-rose-300/25 px-3 py-2 text-rose-200 hover:bg-rose-200/10">{en ? "Sign out" : "ចាកចេញ"}</button></form>}
            <AdminMusicDock className="w-full sm:w-60" />
          </div>
        </div>
        <nav className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap" aria-label={en ? "Admin navigation" : "មុខងារអ្នកគ្រប់គ្រង"}>
          {entries.map(link=>{
            const active = !preview && pathname === link.href.split("#")[0];
            return <Link key={link.href} href={link.href} onNavigate={event => guardEditorLink(event, link.href)} onClick={event => { const [path,hash]=link.href.split("#"); if(hash && path===pathname && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button===0){event.preventDefault();pushAdminHash("#"+hash); requestAnimationFrame(()=>document.getElementById(hash==="overview"?"dashboard-section-start":hash)?.scrollIntoView({block:"start",behavior:"instant"}));} }} aria-current={active?"page":undefined} className={`relative flex min-h-12 flex-wrap items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${active?"bg-[#d8b576]/15 text-[#f4d9aa] ring-1 ring-[#d8b576]/25":"text-slate-300 hover:bg-white/5 hover:text-white"}`}><span aria-hidden="true" className="text-base">{link.icon}</span>{en?link.en:link.km}<LinkPending en={en}/></Link>;
          })}
        </nav>
      </div>
    </header>
  );
}
