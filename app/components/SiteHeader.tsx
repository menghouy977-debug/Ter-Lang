"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "./LanguageContext";

const links = [
  { href: "/", km: "ទំព័រដើម", en: "Home" },
  { href: "/gallery", km: "វិចិត្រសាល", en: "Gallery" },
  { href: "/events", km: "ព្រឹត្តិការណ៍", en: "Events" },
  { href: "/about", km: "អំពីពួកយើង", en: "Our Story" },
  { href: "/contact", km: "ទំនាក់ទំនង", en: "Contact" },
];

export default function SiteHeader() {
  const { language } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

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

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-white/10 md:hidden"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? "mobile-navigation" : undefined}
        >
          <motion.span
            animate={menuOpen ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
            className="h-px w-5 bg-white"
          />
          <motion.span
            animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
            className="h-px w-5 bg-white"
          />
          <motion.span
            animate={menuOpen ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }}
            className="h-px w-5 bg-white"
          />
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            id="mobile-navigation"
            className="overflow-hidden border-t border-white/10 bg-[#0b0d12] md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col px-5 py-5">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-white/8 py-4 text-base text-slate-200"
                >
                  {language === "km" ? link.km : link.en}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
