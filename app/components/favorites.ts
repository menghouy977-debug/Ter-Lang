import { useSyncExternalStore } from "react";
const FAVORITES_KEY = "our-memories-favorites";
const FAVORITES_CHANGE_EVENT = "our-memories-favorites-change";

function getFavoritesSnapshot() {
  try {
    return window.localStorage.getItem(FAVORITES_KEY) ?? "";
  } catch {
    return "";
  }
}

function getServerFavoritesSnapshot() {
  return "";
}

function subscribeToFavorites(callback: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === FAVORITES_KEY || event.key === null) callback();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(FAVORITES_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(FAVORITES_CHANGE_EVENT, callback);
  };
}

export function useFavorites() {
  const snapshot = useSyncExternalStore(
    subscribeToFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const saved = new Set(snapshot.split("\n").filter(Boolean));
  function toggle(src: string) {
    if (saved.has(src)) saved.delete(src);
    else saved.add(src);
    try {
      localStorage.setItem(FAVORITES_KEY, [...saved].join("\n"));
      window.dispatchEvent(new Event(FAVORITES_CHANGE_EVENT));
    } catch {}
  }
  return { saved, toggle };
}
