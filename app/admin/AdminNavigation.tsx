"use client";

import Link from "next/link";
import { useLanguage } from "../components/LanguageContext";
import { signOutAdmin } from "./actions";

export default function AdminNavigation({ email }: { email: string }) {
  const { language } = useLanguage();
  const isEnglish = language === "en";

  return (
    <header className="border-b border-white/10 bg-[#120f15]/90 px-5 py-4 backdrop-blur-xl sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/dashboard" className="font-serif text-xl text-[#f8f5f0]">
            Our Memories <span className="text-[#d8b576]">· Admin</span>
          </Link>
          <p className="mt-1 text-xs text-slate-400">{email}</p>
        </div>
        <nav className="flex flex-wrap items-center gap-2 text-sm">
          <Link
            href="/admin/dashboard"
            className="rounded-full px-4 py-2 text-slate-300 transition hover:bg-white/[0.07] hover:text-white"
          >
            {isEnglish ? "Dashboard" : "ផ្ទាំងគ្រប់គ្រង"}
          </Link>
          <Link
            href="/admin/photos"
            className="rounded-full px-4 py-2 text-slate-300 transition hover:bg-white/[0.07] hover:text-white"
          >
            {isEnglish ? "Manage photos" : "គ្រប់គ្រងរូបថត"}
          </Link>
          <Link className="rounded-full px-4 py-2" href="/admin/editor">{isEnglish ? "Website editor" : "កែសម្រួលគេហទំព័រ"}</Link>
          <form action={signOutAdmin}>
            <button
              type="submit"
              className="rounded-full border border-[#d8a7b1]/30 px-4 py-2 text-[#edc5cb] transition hover:bg-rose-200/10"
            >
              {isEnglish ? "Sign out" : "ចាកចេញ"}
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
