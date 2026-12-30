"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { classifyDevice, isPublicPath, isRobot, newVisit } from "../../lib/analytics/metrics";

const STORAGE_KEY = "our-memories-analytics-last";
let memoryLast = 0;
export default function VisitorAnalytics() {
  const path = usePathname();
  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    // Do not count admin, preview, bots, background preloads or private-browsing opt-outs.
    if (!isPublicPath(path)) { lastPath.current = null; return; }
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.doNotTrack === "1" || nav.globalPrivacyControl || isRobot(nav.userAgent)) return;
    const record = () => {
      if (document.visibilityState !== "visible" || lastPath.current === path) return;
      lastPath.current = path;
      const now = Date.now();
      let last = memoryLast;
      try { last = Math.max(last, Number(sessionStorage.getItem(STORAGE_KEY)) || 0); } catch {}
      memoryLast = now;
      try { sessionStorage.setItem(STORAGE_KEY, String(now)); } catch {}
      void fetch("/api/analytics/visit", {
        method: "POST", headers: {"Content-Type":"application/json"}, keepalive: true,
        body: JSON.stringify({path, device: classifyDevice(nav.userAgent,nav.maxTouchPoints), visit: newVisit(last,now)}),
      }).catch(() => {});
    };
    record();
    document.addEventListener("visibilitychange", record);
    return () => document.removeEventListener("visibilitychange", record);
  }, [path]);
  return null;
}
