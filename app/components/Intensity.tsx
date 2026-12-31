import { useSyncExternalStore } from "react";
import { createBrowserPreference } from "./browserPreference.mjs";
const key = "memories-motion";
const intensityPreference = createBrowserPreference("localStorage", key);
function subscribe(fn: () => void) {
  window.addEventListener(key, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(key, fn);
    window.removeEventListener("storage", fn);
  };
}
function current() {
  return intensityPreference.read() || "";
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
          intensityPreference.write(e.target.value);
          window.dispatchEvent(new Event(key));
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
