"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

let currentDock: HTMLDivElement | null = null;
const listeners = new Set<() => void>();

function notify() { for (const listener of listeners) listener(); }

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function getDock() { return currentDock; }
function getServerDock() { return null; }

// The player stays in the root layout, so only its controls are portaled
// into the active admin page. The audio element never moves or remounts.
export function useAdminMusicDock() {
  return useSyncExternalStore(subscribe, getDock, getServerDock);
}

export default function AdminMusicDock({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    currentDock = node;
    notify();
    return () => {
      if (currentDock === node) {
        currentDock = null;
        notify();
      }
    };
  }, []);
  return <div ref={ref} data-admin-music-dock className={"min-w-0 max-w-full empty:hidden " + className} />;
}
