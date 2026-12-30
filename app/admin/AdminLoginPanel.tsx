"use client";

import Link from "next/link";
import { useLanguage } from "../components/LanguageContext";
import AdminLoginForm from "./AdminLoginForm";
import AdminMusicDock from "../components/AdminMusicDock";

export default function AdminLoginPanel() {
  const { language } = useLanguage();
  const isEnglish = language === "en";

  return (
    <main className="grid min-h-screen place-items-center bg-[#100d12] px-5 py-16 text-[#f8f5f0]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-rose-400/[0.09] blur-[110px]" />
        <div className="absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-[#d8b576]/[0.07] blur-[130px]" />
      </div>
      <section className="relative w-full max-w-md rounded-[1.75rem] border border-white/10 bg-[#171319]/90 p-7 shadow-2xl shadow-black/30 sm:p-9">
        <Link href="/" className="text-sm text-slate-400 transition hover:text-[#edc5cb]">
          ← Our Memories
        </Link>
        <p className="mt-8 text-[10px] uppercase tracking-[0.32em] text-[#d8b576]">
          {isEnglish ? "Private photo collection" : "បណ្ដុំរូបថតឯកជន"}
        </p>
        <h1 className="mt-3 font-serif text-4xl">
          {isEnglish ? "Admin sign in" : "ចូលគណនីអ្នកគ្រប់គ្រង"}
        </h1>
        <p className="mb-7 mt-3 text-sm leading-6 text-slate-400">
          {isEnglish
            ? "Sign in with the authorized account to manage memory photos."
            : "ចូលដោយប្រើគណនីដែលបានអនុញ្ញាត ដើម្បីគ្រប់គ្រងរូបថតអនុស្សាវរីយ៍។"}
        </p>
        <AdminLoginForm />
        <AdminMusicDock className="mt-5 w-full" />
      </section>
    </main>
  );
}
