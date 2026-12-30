"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import { useLanguage } from "./LanguageContext";
import AdminMenu from "./AdminMenu";
import ThemeToggle from "./ThemeToggle";
import FestivalThemeSettings from "./FestivalThemeSettings";

const links = [
  { href: "/", km: "ទំព័រដើម", en: "Home" },
  { href: "/gallery", km: "អនុស្សាវរីយ៍", en: "Memories" },
  { href: "/events", km: "ពេលវេលាស្នេហា", en: "Love Timeline" },
  { href: "/journey", km: "ដំណើរស្នេហា", en: "Love Journey" },
  { href: "/about", km: "រឿងរ៉ាវរបស់យើង", en: "Our Story" },
  { href: "/about-us", km: "អំពីពួកយើង", en: "About Us" },
];

export default function SiteHeader({preview=false}:{preview?:boolean}) {
  const { language } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const path = usePathname();
  const pathname=preview?'/':path;
  if (!preview && (pathname.startsWith("/admin") && pathname !== "/admin/login" || pathname === "/preview-admin")) return null;

  return (
    <header
      onKeyDown={(event) => {
        if (menuOpen && event.key === "Escape") {
          setMenuOpen(false);
          document.getElementById("menu-trigger")?.focus();
        }
      }}
      className="site-header fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0b0d12]/85 md:backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link href="/" onClick={() => setMenuOpen(false)} className="story-brand group flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-[#d8a7b1]/35 bg-gradient-to-br from-rose-200/15 to-amber-100/10 font-serif text-xl text-[#f3cbd1]">
            ♡
          </span>
          <span>
            <span className="block font-serif text-sm font-semibold tracking-[0.08em] text-[#fff7f4] sm:text-base">
              Our Memories
            </span>
            <span             className="block text-[9px] tracking-[0.08em] text-[#d8a7b1] max-[380px]:hidden sm:text-[10px] sm:tracking-[0.16em]">
              {language === "km"
                ? "រាល់ពេលវេលា គឺជារឿងរ៉ាវរបស់យើង"
                : "Every Moment, Our Story"}
            </span>
          </span>
        </Link>

        <nav className="story-nav hidden items-center gap-4 xl:flex xl:gap-5" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={
                link.href === "/"
                  ? pathname === "/" ? "page" : undefined
                  : pathname === link.href || pathname.startsWith(`${link.href}/`)
                    ? "page"
                    : undefined
              }
              className={`text-sm transition-colors duration-300 hover:text-[#e8b3bd] ${
                pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`))
                  ? "text-[#e7b5bd]"
                  : "text-slate-300"
              }`}
            >
              {language === "km" ? link.km : link.en}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <FestivalThemeSettings />
          <button
            type="button"
            id="menu-trigger"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-white/10 xl:hidden"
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
          {preview?<span className="account-pill">Admin</span>:<AdminMenu closeNav={() => setMenuOpen(false)} />}
        </div>
      </div>

      <ScrollProgress />

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            id="mobile-navigation"
            className="overflow-hidden border-t border-white/10 bg-[#0b0d12] xl:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col px-5 py-5">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={
                    link.href === "/"
                      ? pathname === "/" ? "page" : undefined
                      : pathname === link.href || pathname.startsWith(`${link.href}/`)
                        ? "page"
                        : undefined
                  }
                  className={`border-b border-white/8 py-4 text-base ${
                    pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`))
                      ? "text-[#e7b5bd]"
                      : "text-slate-200"
                  }`}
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

const progressClass="site-header-progress pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left bg-gradient-to-r from-[#d8b576] via-[#edc5cb] to-[#d8b576]";
function LegacyScrollProgress(){
  const {scrollYProgress}=useScroll();
  return <motion.div aria-hidden="true" className={progressClass} style={{scaleX:scrollYProgress}}/>;
}
const subscribeNativeProgress=()=>()=>{};
const supportsNativeProgress=()=>typeof CSS!=="undefined"&&CSS.supports("animation-timeline: scroll(root block)");
function ScrollProgress(){
  const native=useSyncExternalStore(subscribeNativeProgress, supportsNativeProgress, ()=>true);
  return native===false?<LegacyScrollProgress/>:<div aria-hidden="true" className={progressClass+" site-header-progress-native"}/>;
}
