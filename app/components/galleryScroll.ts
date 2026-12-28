"use client";

import type { MouseEvent as ReactMouseEvent } from "react";

const HISTORY_KEY = "__ourMemoriesGalleryScroll";
type ReturnPosition = {
  href: string;
  offset: number;
  y: number;
  query: string;
};
let lastDeparture: ReturnPosition | null = null;
let explicitReturn: ReturnPosition | null = null;

function ordinaryClick(event: ReactMouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey &&
    !event.altKey && !event.shiftKey && !event.defaultPrevented;
}

function isAlbumHref(url: URL) {
  return url.origin === window.location.origin &&
    url.pathname === "/gallery/albums" && !!url.searchParams.get("slug");
}

// Associate the position with the gallery history entry, rather than restore it
// every time someone visits /gallery from the main navigation.
export function rememberGalleryDeparture(event: ReactMouseEvent, query: string) {
  if (!ordinaryClick(event) || !(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  if (!link || (link.target && link.target !== "_self")) return;
  const url = new URL(link.href);
  if (!isAlbumHref(url)) return;
  explicitReturn = null;
  lastDeparture = {
    href: url.pathname + url.search,
    offset: link.getBoundingClientRect().top,
    y: window.scrollY,
    query,
  };
  try {
    window.history.replaceState({
      ...window.history.state,
      [HISTORY_KEY]: lastDeparture,
    }, "");
  } catch { /* Normal navigation still works if history is unavailable. */ }
}

export function markGalleryReturn(event: ReactMouseEvent) {
  if (!ordinaryClick(event)) return;
  if (lastDeparture?.href === window.location.pathname + window.location.search)
    explicitReturn = lastDeparture;
}

function isPosition(value: unknown): value is ReturnPosition {
  if (!value || typeof value !== "object") return false;
  const p = value as ReturnPosition;
  return typeof p.href === "string" && p.href.startsWith("/gallery/albums?") &&
    Number.isFinite(p.offset) && Number.isFinite(p.y) && typeof p.query === "string";
}

// Explicit Back to gallery opens a new history entry; browser Back returns to
// the original entry. Both use the same recorded card and viewport position.
export function getGalleryReturn(): ReturnPosition | null {
  const value = explicitReturn ?? window.history.state?.[HISTORY_KEY];
  return isPosition(value) ? value : null;
}

export function finishGalleryReturn(position: ReturnPosition) {
  if (explicitReturn === position) explicitReturn = null;
}

export function findGalleryReturnY(main: HTMLElement, position: ReturnPosition) {
  const card = Array.from(main.querySelectorAll<HTMLAnchorElement>("a[href]"))
    .find(link => {
      const url = new URL(link.href);
      return url.origin === window.location.origin &&
        url.pathname + url.search === position.href;
    });
  return card ? Math.max(0, window.scrollY + card.getBoundingClientRect().top - position.offset) : null;
}
