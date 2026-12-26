"use client";
import { useState, useEffect } from "react";
import { useStory } from "../../../components/StoryProvider";
import { useFestivalTheme } from "../../../components/FestivalThemeContext";
import { resolveHomeEvent } from "../../../../config/festivalThemes";
import { RELATIONSHIP_START_DATE } from "../../../data/story";
import { nextDate } from "../../../../lib/celebrationDates";
import { auditLibrary } from "../../library-actions";
type Row = {
  at: string;
  path: string;
  ttfb: number;
  load: number;
  assets: number;
  errors: number;
};
export default function Monitor({ en }: { en: boolean }) {
  const t = (a: string, b: string) => (en ? a : b);
  const { first, second, birthdays, engagement, wedding } = useStory();
  const { currentCambodiaDate: today } = useFestivalTheme();
  const [upcoming, set] = useState<{ day: string; name: string }[]>([]),
    [problem, warn] = useState(false);
  const [health, report] = useState<Awaited<
      ReturnType<typeof auditLibrary>
    > | null>(),
    [budget, limit] = useState(""),
    [rows, show] = useState<Row[]>([]);
  useEffect(() => {
    if (location.pathname === "/preview-admin") return;
    let active = true;
    auditLibrary()
      .then((h) => {
        if (active) report(h);
      })
      .catch(() => {
        if (active) report(null);
      });
    const frame = requestAnimationFrame(() => {
      try {
        limit(localStorage.getItem("photo-budget") || "");
        const log = JSON.parse(
          localStorage.getItem("memory-health-v1") || "[]",
        );
        if (Array.isArray(log))
          show(
            log
              .filter(
                (r) =>
                  r &&
                  typeof r.path === "string" &&
                  typeof r.at === "string" &&
                  [r.ttfb, r.load, r.assets, r.errors].every(Number.isFinite),
              )
              .slice(0, 20),
          );
      } catch {}
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    if (!today) return;
    let live = true;
    async function load(day: string) {
      const from = Date.parse(day),
        dates = Array.from(
          { length: 91 },
          (_, i) => new Date(from + i * 86400000),
        );
      let unavailable = false;
      const calendar = (
        await Promise.all(
          [...new Set(dates.map((d) => d.getUTCFullYear()))].map(async (y) => {
            try {
              const r = await fetch("/api/festival-calendar?year=" + y);
              if (!r.ok) throw Error();
              return (await r.json()).events;
            } catch {
              unavailable = true;
              return [];
            }
          }),
        )
      ).flat();
      if (!live) return;
      const events = new Map<string, { day: string; name: string }>();
      for (const date of dates) {
        const v = resolveHomeEvent(date, calendar, { engagement, wedding });
        if (v && !events.has(v.id))
          events.set(v.id, {
            day: v.startDate,
            name: en ? v.nameEn : v.nameKm,
          });
      }
      [RELATIONSHIP_START_DATE.slice(5), ...birthdays].forEach((md, i) => {
        if (!md) return;
        const next = nextDate(day, md);
        if (next && Date.parse(next) <= from + 90 * 86400000)
          events.set(String(i), {
            day: next,
            name:
              i === 0
                ? en
                  ? "Anniversary"
                  : "ខួបស្នេហា"
                : (en ? "Birthday · " : "ថ្ងៃកំណើត · ") +
                  (i === 1 ? first : second),
          });
      });
      warn(unavailable);
      set([...events.values()].sort((a, b) => a.day.localeCompare(b.day)));
    }
    void load(today);
    return () => {
      live = false;
    };
  }, [today, en, engagement, wedding, birthdays, first, second]);
  return (
    <section className="my-6 grid gap-4 text-sm sm:grid-cols-2">
      <div className="rounded-2xl border border-amber-100/20 bg-amber-200/5 p-5">
        <h2 className="mb-3 font-serif text-xl">
          ✦ {t("Next 90 days", "៩០ ថ្ងៃខាងមុខ")}
        </h2>
        {upcoming.map((e) => (
          <p
            className="my-2 flex flex-wrap justify-between gap-2"
            key={e.day + e.name}
          >
            <span>{e.name}</span>
            <time>{e.day}</time>
          </p>
        ))}
        {problem && (
          <p>
            {t("Some festival dates unavailable", "មិនអាចផ្ទុកថ្ងៃបុណ្យខ្លះ")}
          </p>
        )}
      </div>
      <div className="rounded-2xl border border-current/15 p-5">
        <h2 className="mb-3 font-serif text-xl">
          {t("Photo library", "បណ្ណាល័យរូបថត")}
        </h2>
        {health ? (
          <>
            <p>
              {health.mb} MiB · {health.count} {t("ready photos", "រូបថត")}
            </p>
            <p className="my-2">
              {t("Missing or size mismatch", "បាត់ ឬទំហំខុស")} ·{" "}
              {health.issues.length}
            </p>
            {health.issues.length > 0 && (
              <p role="alert">{health.issues.join(", ")}</p>
            )}
            <label>
              {t(
                "Photo budget on this device (MiB)",
                "កម្រិតទំហំរូបនៅឧបករណ៍នេះ (MiB)",
              )}{" "}
              <input
                className="w-24 rounded border border-current/30 p-2"
                type="number"
                min="1"
                value={budget}
                onChange={(e) => {
                  limit(e.target.value);
                  try {
                    localStorage.setItem("photo-budget", e.target.value);
                  } catch {}
                }}
              />
            </label>
            {+budget > 0 && (
              <>
                <progress
                  aria-label="MiB"
                  className="mt-3 w-full accent-rose-400"
                  max={+budget}
                  value={+health.mb}
                />
                <p>
                  {(+budget - Number(health.mb)).toFixed(1)} MiB{" "}
                  {t("remaining", "នៅសល់")}
                </p>
              </>
            )}
          </>
        ) : health === null ? (
          t("Storage check unavailable", "មិនអាចពិនិត្យទំហំ")
        ) : (
          t("Checking storage…", "កំពុងពិនិត្យ…")
        )}
      </div>
      <details className="overflow-auto rounded-2xl border border-current/15 p-5 sm:col-span-2">
        <summary className="cursor-pointer font-serif text-xl">
          {t("Performance on this browser", "ប្រសិទ្ធភាពនៅកម្មវិធីរុករកនេះ")} ·{" "}
          {rows.length}
        </summary>
        <p className="my-3">
          {t(
            "The last 20 visits on this browser. Timings refer to the document load. Requests and image errors are sampled while browsing.",
            "ការចូលមើល ២០ ដងចុងក្រោយនៅទីនេះ។ ពេលវេលាផ្ទុកឯកសារ និងបញ្ហារូបភាព។",
          )}
        </p>
        <table className="w-full text-left text-xs">
          <thead>
            <tr>
              {(en
                ? [
                    "Page",
                    "Time",
                    "TTFB ms",
                    "Load ms",
                    "Resources",
                    "Image errors",
                  ]
                : ["ទំព័រ", "ម៉ោង", "TTFB ms", "ផ្ទុក ms", "ធនធាន", "រូបខូច"]
              ).map((k) => (
                <th className="p-2" key={k}>
                  {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {[
                  r.path,
                  new Date(r.at).toLocaleString(),
                  r.ttfb,
                  r.load,
                  r.assets,
                  r.errors,
                ].map((x, j) => (
                  <td className="p-2" key={j}>
                    {x}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
