import { cambodiaMemoryDay, millisecondsUntilCambodiaMidnight } from "../../lib/dailyMemory";

// Date-only content needs one update at Cambodian midnight, not one per second.
// A minute-level check also handles unexpected changes to the visitor's clock.
export function watchCambodiaDay(onDay: (day: string) => void) {
  let lastDay = "";
  let timer: number | undefined;
  function refresh() {
    window.clearTimeout(timer);
    timer = undefined;
    const now = new Date();
    const day = cambodiaMemoryDay(now);
    if (day !== lastDay) {
      lastDay = day;
      onDay(day);
    }
    if (!document.hidden) {
      timer = window.setTimeout(refresh, Math.min(60_000, millisecondsUntilCambodiaMidnight(now)));
    }
  }
  function visibility() {
    if (document.hidden) {
      window.clearTimeout(timer);
      timer = undefined;
    } else {
      refresh();
    }
  }
  refresh();
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("focus", visibility);
  window.addEventListener("pageshow", visibility);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("focus", visibility);
    window.removeEventListener("pageshow", visibility);
  };
}
