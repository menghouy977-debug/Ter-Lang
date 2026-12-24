"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageContext";

const links = [
  { href: "/", km: "ទំព័រដើម", en: "Home" },
  { href: "/gallery", km: "វិចិត្រសាល", en: "Gallery" },
  { href: "/about", km: "អំពីពួកយើង", en: "Our Story" },
  { href: "/contact", km: "ទំនាក់ទំនង", en: "Contact" },
];

export default function SiteHeader() {
  const { language } = useLanguage();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0b0d12]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link href="/" className="group flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-amber-200/30 bg-amber-200/10 text-lg">
            TM
          </span>
          <span>
            <span className="block text-sm font-semibold tracking-[0.18em] text-white">
              {language === "km"
                ? "ទី រ៉ាត់ទ័រ & ជីម សុខឡាង"
                : "Ty Ratter & Chem Soklang"}
            </span>
            <span className="block text-[10px] uppercase tracking-[0.28em] text-slate-400">
              Personal Archive
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-slate-300 transition hover:text-amber-200"
            >
              {language === "km" ? link.km : link.en}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
