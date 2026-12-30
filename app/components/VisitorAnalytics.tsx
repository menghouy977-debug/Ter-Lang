"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { classifyDevice, createVisitRecorder, isPublicPath, isRobot } from "../../lib/analytics/metrics";

const STORAGE_KEY = "our-memories-analytics-last";
let memoryLast = 0;
const recordView = createVisitRecorder(
  () => {
    let last = memoryLast;
    try { last = Math.max(last, Number(sessionStorage.getItem(STORAGE_KEY)) || 0); } catch {}
    return last;
  },
  (now) => {
    memoryLast = now;
    try { sessionStorage.setItem(STORAGE_KEY, String(now)); } catch {}
  },
  async (path, device, visit) => {
    const result = await fetch("/api/analytics/visit", {
      method: "POST", headers: {"Content-Type":"application/json"}, keepalive: true,
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({path, device, visit}),
    });
    // The server returns 202 only when the aggregate was actually recorded.
    return result.status === 202;
  },
);
export default function VisitorAnalytics() {
  const path = usePathname();
  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    // Do not count admin, preview, bots, background preloads or privacy opt-outs.
    if (!isPublicPath(path)) { lastPath.current = null; return; }
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.doNotTrack === "1" || nav.globalPrivacyControl || isRobot(nav.userAgent)) return;
    const record = () => {
      if (document.visibilityState !== "visible" || lastPath.current === path) return;
      lastPath.current = path;
      void recordView(path, classifyDevice(nav.userAgent,nav.maxTouchPoints), Date.now());
    };
    record();
    document.addEventListener("visibilitychange", record);
    return () => document.removeEventListener("visibilitychange", record);
  }, [path]);
  return null;
}
