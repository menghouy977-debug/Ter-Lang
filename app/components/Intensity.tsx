import { useSyncExternalStore } from "react";
const key = "memories-motion";
function subscribe(fn: () => void) {
  window.addEventListener(key, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(key, fn);
    window.removeEventListener("storage", fn);
  };
}
function current() {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}
export function useIntensity() {
  return useSyncExternalStore(subscribe, current, () => "");
}
export default function Intensity({ en }: { en: boolean }) {
  const value = useIntensity();
  return (
    <label className="flex justify-between items-center gap-2 py-4 text-sm">
      {en ? "Animation intensity" : "កម្រិតចលនា"}
      <select
        className="bg-[#24202a] p-2 rounded-xl"
        value={value}
        onChange={(e) => {
          try {
            localStorage.setItem(key, e.target.value);
            window.dispatchEvent(new Event(key));
          } catch {}
        }}
      >
        {["", "light", "normal", "full"].map((v, i) => (
          <option key={v} value={v}>
            {
              (en
                ? ["Site default", "Light", "Normal", "Full"]
                : ["លំនាំដើម", "តិច", "ធម្មតា", "ពេញ"])[i]
            }
          </option>
        ))}
      </select>
    </label>
  );
}
