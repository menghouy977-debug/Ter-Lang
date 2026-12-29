"use client";
import { useSyncExternalStore } from "react";
import type { GalleryLayout } from "../../lib/site";
export type GalleryDensity = "spacious" | "compact";
const KEY = "our-memories-gallery-density";
const CHANGE = "our-memories-gallery-density-change";
let fallback: GalleryDensity | null = null;
export function canChooseGalleryDensity(layout: GalleryLayout) { return layout === "choice" || layout === "choiceCompact"; }
export function resolveGalleryDensity(layout: GalleryLayout, preference: unknown): GalleryDensity {
  return layout === "compact" || layout === "spacious" ? layout : preference === "compact" || preference === "spacious" ? preference : layout === "choiceCompact" ? "compact" : "spacious";
}
function read(): GalleryDensity | null {
  try { const value=sessionStorage.getItem(KEY); return value === "compact" || value === "spacious" ? value : fallback; } catch { return fallback; }
}
function subscribe(callback: () => void) {
  window.addEventListener(CHANGE, callback);
  return () => window.removeEventListener(CHANGE, callback);
}
export function useGalleryDensity(layout: GalleryLayout) {
  const preference = useSyncExternalStore(subscribe, read, () => null);
  const density = resolveGalleryDensity(layout, preference);
  function choose(next: GalleryDensity) {
    if(!canChooseGalleryDensity(layout)) return;
    fallback = next;
    try { sessionStorage.setItem(KEY, next); } catch {}
    window.dispatchEvent(new Event(CHANGE));
  }
  return { density, choose };
}
