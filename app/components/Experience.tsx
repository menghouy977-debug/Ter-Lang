"use client";
import { createContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { defaults } from "../../lib/journey";
import { useLanguage } from "./LanguageContext";
import Link from "next/link";
import ThemePageMotion from "./ThemePageMotion";
import { useFestivalTheme } from "./FestivalThemeContext";
export const ExperienceContext = createContext(defaults);
export default function Experience({ children }: { children: ReactNode }) {
  const path = usePathname(),
    admin = path.startsWith("/admin") || path === "/preview-admin";
  const en = useLanguage().language === "en";
  const {activeWeekday,activeTheme}=useFestivalTheme();
  const [settings, set] = useState(defaults),
    [closed, dismiss] = useState(false);
  // Never run decorative loops over a finger scroll. A passive listener marks only
  // the beginning/end of a scroll gesture; the animation state does not rerender React.
  useEffect(() => {
    if (admin) return;
    const root = document.documentElement;
    let idle = 0;
    const resume = () => { root.removeAttribute("data-scroll-active"); idle = 0; };
    const scrolling = () => {
      if (!root.hasAttribute("data-scroll-active")) root.setAttribute("data-scroll-active", "");
      window.clearTimeout(idle);
      idle = window.setTimeout(resume, 160);
    };
    window.addEventListener("scroll", scrolling, { passive: true });
    window.addEventListener("wheel", scrolling, { passive: true });
    window.addEventListener("touchmove", scrolling, { passive: true });
    return () => {
      window.removeEventListener("scroll", scrolling);
      window.removeEventListener("wheel", scrolling);
      window.removeEventListener("touchmove", scrolling);
      window.clearTimeout(idle);
      resume();
    };
  }, [admin]);
  useEffect(() => {
    if (admin) return;
    const controller = new AbortController();
    function refresh() {
      if (!document.hidden)
        fetch("/api/journey", { signal: controller.signal, cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data) set(data);
          })
          .catch(() => {});
    }
    refresh();
    const interval = setInterval(refresh, 120000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [admin]);
  useEffect(() => {
    if (admin) return;
    const failures = new Set<string>();
    const record = (e: Event) => {
      if (e.target instanceof HTMLImageElement)
        failures.add(e.target.alt.slice(0, 40));
    };
    document.addEventListener("error", record, true);
    const started = performance.now();
    const id = String(performance.timeOrigin + started);
    function save() {
      const nav = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      const resources = performance.getEntriesByType(
        "resource",
      ) as PerformanceResourceTiming[];
      try {
        const rows = JSON.parse(
          localStorage.getItem("memory-health-v1") || "[]",
        );
        localStorage.setItem(
          "memory-health-v1",
          JSON.stringify(
            [
              {
                id,
                at: new Date().toISOString(),
                path,
                ttfb: Math.round(nav?.responseStart || 0),
                load: Math.round(nav?.loadEventEnd || 0),
                assets: resources.filter(
                  (r) => r.startTime >= started || started < 3000,
                ).length,
                errors: failures.size,
              },
              ...rows.filter((item: { id: string }) => item.id !== id),
            ].slice(0, 20),
          ),
        );
      } catch {}
    }
    const timer = setTimeout(save, 6000);
    return () => {
      document.removeEventListener("error", record, true);
      clearTimeout(timer);
      save();
    };
  }, [path, admin]);
  // Keep the provider and child slots mounted across admin navigation.
  // Switching to bare children here used to restart the persistent music player.
  if (!admin && settings.maintenance)
    return (
      <main className="grid min-h-dvh place-content-center bg-[radial-gradient(ellipse_at_top,#67394b,#15101a)] px-6 text-center text-rose-50">
        <p className="text-5xl text-amber-200">♡</p>
        <h1 className="my-6 font-serif text-5xl">
          {en ? "Back soon" : "ជួបគ្នាឆាប់ៗ"}
        </h1>
        <p className="mx-auto max-w-lg whitespace-pre-line">
          {(en ? settings.noticeEn : settings.noticeKm) ||
            settings.noticeEn ||
            settings.noticeKm ||
            (en
              ? "We’re arranging our memories."
              : "យើងកំពុងរៀបចំអនុស្សាវរីយ៍។")}
        </p>
        <Link className="mt-10 underline" href="/admin/login">
          Admin
        </Link>
      </main>
    );
  return (
    <ExperienceContext.Provider value={settings}>
      {!admin && activeWeekday && <ThemePageMotion weekday={activeWeekday}/> }
      {!admin && settings.background && !activeTheme && (
        <div className="story-dust" aria-hidden>
          {Array.from({ length: 15 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 100) + "%",
                animationDelay: -i * 3.3 + "s",
                animationDuration: 14 + (i % 7) + "s",
              }}
            >
              {i % 3 === 0 ? "❀" : "✧"}
            </i>
          ))}
        </div>
      )}
      {!admin && settings.surprise && !closed && path === "/" && (
        <aside className="fixed inset-x-4 bottom-24 z-[90] mx-auto max-h-[55dvh] max-w-md overflow-auto rounded-3xl border border-amber-100/40 bg-[#341d2ef5] p-6 text-center text-rose-50 shadow-xl">
          <button
            className="float-right px-2"
            aria-label={en ? "Close" : "បិទ"}
            onClick={() => dismiss(true)}
          >
            ×
          </button>
          <p className="text-4xl">💌</p>
          <p className="my-4 whitespace-pre-line break-words font-serif text-2xl">
            {(en ? settings.messageEn : settings.messageKm) ||
              settings.messageKm ||
              settings.messageEn}
          </p>
          <Link
            className="account-pill"
            href="/surprise"
            onClick={() => dismiss(true)}
          >
            {en ? "Open surprise" : "បើកកាដូ"}
          </Link>
        </aside>
      )}
      {children}
    </ExperienceContext.Provider>
  );
}
