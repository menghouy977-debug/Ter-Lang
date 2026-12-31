// Honor blocked or full browser storage. Preferences remain usable in memory
// for the current document, without attempting any alternative persistence.
/** @param {"localStorage" | "sessionStorage"} storage @param {string} key */
export function createBrowserPreference(storage, key) {
  /** @type {string | null} */
  let value = null;
  let memoryOnly = false;
  return {
    read() {
      if (typeof window === "undefined") return null;
      if (memoryOnly) return value;
      try {
        value = window[storage].getItem(key);
      } catch {
        // Retain the last readable value if storage becomes unavailable.
      }
      return value;
    },
    /** @param {string} next */
    write(next) {
      if (typeof window === "undefined") return;
      value = next;
      try {
        window[storage].setItem(key, next);
        memoryOnly = false;
      } catch {
        // Reads may still work even when writes fail, so use the new value.
        memoryOnly = true;
      }
    },
  };
}
