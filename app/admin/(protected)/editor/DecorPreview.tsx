"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { Content } from "../../../../lib/site";
import {
  DISPLAY_THEMES,
  getCambodiaDate,
  scheduledTheme,
  type FestivalScheduleRow,
} from "../../../../config/festivalThemes";
import { useLanguage } from "../../../components/LanguageContext";
const HomePreview = dynamic(() => import("./HomePreview"), { ssr: false });
const Stage = dynamic(() => import("../../../components/FestivalStage"));
export default function DecorPreview({
  open,
  close,
  lang,
  draft,
  update,
}: {
  open: boolean;
  close: () => void;
  lang: "en" | "km";
  draft: Content;
  update: (v: Content["decor"]) => void;
}) {
  const { language } = useLanguage(),
    en = language === "en";
  const t = (a: string, b: string) => (en ? a : b);
  const [day, setDay] = useState("");
  const [theme, setTheme] = useState("");
  const [calendar, setCalendar] = useState<{
    year: string;
    source: string;
    events: FestivalScheduleRow[];
  }>();
  useEffect(() => {
    const id = requestAnimationFrame(() => setDay(getCambodiaDate(new Date())));
    return () => cancelAnimationFrame(id);
  }, []);
  const year = day.slice(0, 4);
  useEffect(() => {
    if (!year) return;
    const abort = new AbortController();
    fetch("/api/festival-calendar?year=" + year, { signal: abort.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => setCalendar({ ...data, year }))
      .catch(() => {
        if (!abort.signal.aborted)
          setCalendar({ year, source: "offline", events: [] });
      });
    return () => abort.abort();
  }, [year]);
  const ok = calendar?.year === year;
  const active =
    day && ok
      ? scheduledTheme(new Date(day + "T05:00Z"), calendar.events, draft)
      : null;
  const selected = DISPLAY_THEMES.find(
    (f) => f.id === (theme || active?.themeId),
  );
  const d = draft.decor;
  return (
    <fieldset className="space-y-4 rounded-2xl border border-amber-200/25 p-4">
      {open && (
        <HomePreview
          draft={draft}
          initialLanguage={lang}
          close={close}
          theme={selected?.id}
          day={day || getCambodiaDate(new Date())}
        />
      )}
      <legend>
        {t("Calendar & decoration preview", "ប្រតិទិន និងការមើលជាមុន")}
      </legend>
      <p role="status">
        {!ok
          ? "…"
          : calendar.source === "offline"
            ? t("Calendar unavailable", "ប្រតិទិនមិនដំណើរការ")
            : t("Connected", "បានភ្ជាប់") +
              " · " +
              calendar.source +
              " · " +
              calendar.events.filter((e) => e.enabled).length +
              " " +
              t("enabled schedules", "កាលវិភាគបានបើក")}
      </p>
      {(!draft.engagement ||
        !draft.wedding ||
        draft.birthdays.includes("")) && (
        <p className="text-amber-300">
          {t(
            "Some personal dates are blank. Those celebrations will stay off.",
            "ថ្ងៃពិសេសដែលមិនទាន់កំណត់នឹងមិនដំណើរការទេ។",
          )}
        </p>
      )}
      <div className="flex flex-wrap gap-4">
        <label>
          {t("Preview date", "កាលបរិច្ឆេទ")}{" "}
          <input
            type="date"
            value={day}
            onChange={(e) => {
              setDay(e.target.value);
              setTheme("");
            }}
          />
        </label>
        <select
          aria-label={t("Preview only", "មើលជាមុន")}
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
        >
          <option value="">Auto</option>
          {DISPLAY_THEMES.map((f) => (
            <option key={f.id} value={f.id}>
              {f[language]}
            </option>
          ))}
        </select>
      </div>
      <div className="relative grid min-h-56 place-items-center overflow-hidden rounded-xl bg-[#16121c] text-white">
        {selected ? (
          <>
            <Stage key={selected.id} theme={selected.id} preview={d} />
            <strong>{selected[language]}</strong>
          </>
        ) : (
          t("Original", "ដើម")
        )}
      </div>
      <p>
        {t(
          "The preview date and theme are private. Publishing applies the settings below to all festivals.",
          "កាលបរិច្ឆេទនិងរូបរាងសម្រាប់មើលតែប៉ុណ្ណោះ។ ការកំណត់ខាងក្រោមសម្រាប់គ្រប់ពិធី។",
        )}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        {(["before", "after"] as const).map((k, i) => (
          <label key={k}>
            {i ? t("Days after", "ថ្ងៃក្រោយ") : t("Days before", "ថ្ងៃមុន")}{" "}
            <select
              value={d[k]}
              onChange={(e) => update({ ...d, [k]: +e.target.value })}
            >
              {Array.from({ length: 8 }, (_, n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        ))}
        <label>
          {t("Accent", "ពណ៌")}{" "}
          <input
            type="color"
            value={d.color || "#ffcd87"}
            onChange={(e) => update({ ...d, color: e.target.value })}
          />
        </label>
        <button type="button" onClick={() => update({ ...d, color: "" })}>
          {t("Theme colors", "ពណ៌ដើម")}
        </button>
        <select
          aria-label={t("Effects","បែបផែន")} value={d.effect} onChange={e=>update({...d,effect:e.target.value})}>{["theme","sparkle","hearts","petals","still"].map((k,i)=><option key={k} value={k}>{en?["Theme effects","Starlight","Hearts","Blossoms","No particles"][i]:["តាមប្រធានបទ","ផ្កាយ","បេះដូង","ផ្កា","គ្មានភាគល្អិត"][i]}</option>)}</select>
        <select
          aria-label={t("Intensity", "កម្រិតចលនា")}
          value={d.level}
          onChange={(e) => update({ ...d, level: e.target.value })}
        >
          {["light", "normal", "full"].map((v, i) => (
            <option key={v} value={v}>
              {en ? v : ["តិច", "ធម្មតា", "ពេញ"][i]}
            </option>
          ))}
        </select>
      </div>
    </fieldset>
  );
}
