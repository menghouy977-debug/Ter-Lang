import { nextDate, celebrationDate } from "../../../../lib/celebrationDates";
import { getCambodiaDate } from "../../../../config/festivalThemes";
import { useEffect, useState } from "react";
import Celebration from "../../../components/Celebration";
import { useLanguage } from "../../../components/LanguageContext";
import { RELATIONSHIP_START_DATE } from "../../../data/story";

const pad = (n: number) => String(n).padStart(2, "0");
const maxDay = (month: string) => new Date(Date.UTC(2000, Number(month), 0)).getUTCDate();

export default function Dates({ names, birthdays, update }: {
  names: string[];
  birthdays: string[];
  update: (dates: string[]) => void;
}) {
  const { language } = useLanguage();
  const en = language === "en";
  const [preview, setPreview] = useState<{index: number; key: number} | null>(null);
  const months = Array.from({length:12}, (_, i) =>
    new Date(2000, i, 1).toLocaleString(language, {month:"long"}));
  const [today, setToday] = useState("");
  useEffect(() => {
    const refresh = () => setToday(getCambodiaDate(new Date()));
    refresh();
    const timer = setInterval(refresh, 60000);
    return () => clearInterval(timer);
  }, []);
  const anniversary = today ? nextDate(today, RELATIONSHIP_START_DATE.slice(5)) : "";
  const birthday = preview ? birthdays[preview.index] : "";
  const previewDate = preview?.index === -1 ? anniversary
    : today && birthday?.length === 5 ? nextDate(today, birthday) : "";
  const previewButton = (index: number) => (
    <button type="button" className="rounded-full border border-rose-200/40 px-3 py-2 text-sm text-rose-100"
      onClick={() => setPreview(prev => ({index, key: (prev?.key ?? 0) + 1}))}>
      {en ? "Preview animation" : "មើលចលនាជាមុន"}
    </button>
  );
  return (
    <section id="birthdays" className="grid gap-4">
      <h3>{en ? "Anniversary & birthdays" : "ខួបស្នេហា និងថ្ងៃកំណើត"}</h3>
      <p className="text-sm text-rose-100/80">
        {en ? "Published birthdays are visible to everyone. Leave blank to hide."
          : "ថ្ងៃកំណើតដែលបានផ្សាយនឹងបង្ហាញជាសាធារណៈ។ ទុកទទេដើម្បីលាក់។"}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span>{en ? "Our anniversary" : "ខួបស្នេហារបស់យើង"} · {celebrationDate(anniversary)}</span>
        {previewButton(-1)}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {birthdays.map((value, i) => {
          const [month, day = ""] = value.split("-");
          const change = (date: string) => update(birthdays.map((v,j) => j === i ? date : v));
          return (
            <fieldset key={i} className="min-w-0 rounded-2xl border border-white/20 p-4">
              <legend className="px-2">{names[i]}</legend>
              <div className="grid grid-cols-[3fr_2fr] gap-2">
                <label>{en ? "Month" : "ខែ"}
                  <select value={month} onChange={e => {
                    const m = e.target.value;
                    change(m ? m + "-" + (Number(day) <= maxDay(m) ? day : "") : "");
                  }}>
                    <option value="">—</option>
                    {months.map((m,j) => <option key={j} value={pad(j+1)}>{m}</option>)}
                  </select>
                </label>
                <label>{en ? "Day" : "ថ្ងៃ"}
                  <select required={!!month} disabled={!month} value={day} onChange={e => change(month + "-" + e.target.value)}>
                    <option value="">—</option>
                    {Array.from({length:maxDay(month)}, (_,j) => <option key={j} value={pad(j+1)}>{(j+1).toLocaleString(en?"en":"km-KH-u-nu-khmr")}</option>)}
                  </select>
                </label>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                {previewButton(i)}
                <button type="button" disabled={!value} onClick={() => change("")}>{en ? "Clear" : "សម្អាត"}</button>
              </div>
            </fieldset>
          );
        })}
      </div>
      {preview && <div>
        <Celebration date={previewDate} key={preview.key} anniversary={preview.index === -1}
          name={preview.index === -1 ? names.join(" & ") : names[preview.index]} />
        <button type="button" className="mt-2 text-sm" onClick={() => setPreview(null)}>{en ? "Close preview" : "បិទការមើលជាមុន"}</button>
      </div>}
    </section>
  );
}
