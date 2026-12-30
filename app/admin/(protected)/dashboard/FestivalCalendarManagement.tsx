"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FESTIVAL_THEMES,
  getFixedFestivalSchedule,
  type FestivalThemeId,
} from "../../../../config/festivalThemes";
import type { FestivalCalendarEvent } from "../../../../lib/supabase/database.types";
import { calendarMatchesYear, calendarDraftKey, hasCustomFestivalSchedule } from "../../../../lib/festivals/adminDraft";
import {
  clearFestivalSchedule,
  getFestivalSchedules,
  importFestivalSchedules,
  saveFestivalSchedule,
  validateFestivalImport,
  type FestivalScheduleInput,
} from "../../festival-actions";
import FestivalArtwork from "../../../components/FestivalArtwork";
import { useLanguage } from "../../../components/LanguageContext";

type ScheduleDraft = {
  nameEn: string;
  nameKm: string;
  startDate: string;
  endDate: string;
  sourceUrl: string;
  priority: number;
};

export default function FestivalCalendarManagement({
  initialYear,
  initialSchedules,
  loadError,
}: {
  initialYear: number;
  initialSchedules: FestivalCalendarEvent[];
  loadError: string | null;
}) {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const router = useRouter();
  const [year, setYear] = useState(initialYear);
  const [yearInput, setYearInput] = useState(initialYear);
  const [schedules, setSchedules] = useState(initialSchedules);
  const [calendarLoadError, setCalendarLoadError] = useState(loadError);
  const [loadingYear, setLoadingYear] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [importText, setImportText] = useState("");
  const [importRows, setImportRows] = useState<FestivalScheduleInput[]>([]);

  const fixedEvents = useMemo(
    () => getFixedFestivalSchedule(year),
    [year],
  );

  function getDraft(
    festivalId: FestivalThemeId,
    fallbackName: { en: string; km: string },
    fallbackPriority: number,
  ): ScheduleDraft {
    const saved = schedules.find(
      (schedule) => schedule.applicable_year === year && schedule.festival_id === festivalId,
    );
    const fixed = fixedEvents.find((event) => event.id === festivalId);
    return {
      nameEn: saved?.name_en ?? fallbackName.en,
      nameKm: saved?.name_km ?? fallbackName.km,
      startDate: saved?.start_date ?? fixed?.startDate ?? "",
      endDate: saved?.end_date ?? fixed?.endDate ?? "",
      sourceUrl: saved?.source_url ?? "",
      priority: saved?.priority ?? fallbackPriority,
    };
  }

  async function changeYear(nextYear: number) {
    if (busy) return;
    if (!Number.isInteger(nextYear) || nextYear < 2000 || nextYear > 2200) {
      setError(isEnglish ? "Choose a year from 2000 to 2200." : "ជ្រើសរើសឆ្នាំពី 2000 ដល់ 2200។");
      return;
    }
    setYearInput(nextYear);
    setError("");
    setNotice("");
    setBusy(true);
    setLoadingYear(nextYear);
    try {
      const result = await getFestivalSchedules(nextYear);
      if (!result.ok || !result.data || !calendarMatchesYear(result.data.events, nextYear)) {
        setError(result.ok
          ? isEnglish ? "The selected year could not be loaded. Your current calendar is unchanged. Try again." : "មិនអាចផ្ទុកឆ្នាំដែលបានជ្រើសរើស។ ប្រតិទិនបច្ចុប្បន្នមិនបានផ្លាស់ប្តូរ។ សូមសាកល្បងម្តងទៀត។"
          : result.error);
        return;
      }
      // Change the active year and all its data together. Never mount a new
      // editor with the previous year's dates while the request is pending.
      setSchedules(result.data.events);
      setYear(nextYear);
      setCalendarLoadError(null);
    } catch {
      setError(isEnglish ? "Unable to load that year. Your current calendar is unchanged. Try again." : "មិនអាចផ្ទុកឆ្នាំនេះបានទេ។ ប្រតិទិនបច្ចុប្បន្នមិនបានផ្លាស់ប្តូរ។ សូមសាកល្បងម្តងទៀត។");
    } finally {
      setLoadingYear(null);
      setBusy(false);
    }
  }

  async function refreshCurrentYear() {
    try {
      const result = await getFestivalSchedules(year);
      if (result.ok && result.data && calendarMatchesYear(result.data.events, year)) {
        setSchedules(result.data.events);
        setCalendarLoadError(null);
        return;
      }
    } catch {}
    const message = isEnglish ? "The change was saved, but the calendar could not refresh. Reload this year before editing again." : "បានរក្សាទុកការផ្លាស់ប្តូរ ប៉ុន្តែមិនអាចផ្ទុកប្រតិទិនឡើងវិញ។ សូមផ្ទុកឆ្នាំនេះម្តងទៀតមុនបន្តកែប្រែ។";
    setCalendarLoadError(message);
    setError(message);
  }

  async function save(
    festivalId: FestivalThemeId,
    draft: ScheduleDraft,
    verificationStatus: "verified" | "awaiting_confirmation",
    enabled: boolean,
  ) {
    if (busy || calendarLoadError) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await saveFestivalSchedule({
        festivalId,
        year,
        nameEn: draft.nameEn,
        nameKm: draft.nameKm,
        startDate: draft.startDate || null,
        endDate: draft.endDate || null,
        sourceUrl: draft.sourceUrl || null,
        verificationStatus,
        enabled,
        priority: draft.priority,
        confirmPublish: verificationStatus === "verified" && enabled,
      });
      if (!result.ok) {
        setError(isEnglish ? result.error : "មិនអាចរក្សាទុកប្រតិទិនបានទេ។ សូមពិនិត្យកាលបរិច្ឆេទ និងប្រភព។");
        return;
      }
      setNotice(isEnglish ? "Festival schedule saved." : "បានរក្សាទុកប្រតិទិនពិធីបុណ្យ។");
      await refreshCurrentYear();
      router.refresh();
    } catch {
      setError(isEnglish ? "Unable to save the schedule. Please try again." : "មិនអាចរក្សាទុកកាលវិភាគបានទេ។ សូមសាកល្បងម្តងទៀត។");
    } finally { setBusy(false); }
  }

  async function publish(
    festivalId: FestivalThemeId,
    draft: ScheduleDraft,
  ) {
    const prompt = isEnglish
      ? `Confirm that ${draft.nameEn} dates for ${year} were checked against this source and publish them to visitors?`
      : `តើអ្នកបានផ្ទៀងផ្ទាត់កាលបរិច្ឆេទ ${draft.nameKm} ឆ្នាំ ${year} ពីប្រភពនេះ ហើយចង់បង្ហោះជាសាធារណៈឬ?`;
    if (!window.confirm(prompt)) return;
    await save(festivalId, draft, "verified", true);
  }

  async function disable(
    festivalId: FestivalThemeId,
    draft: ScheduleDraft,
  ) {
    const prompt = isEnglish
      ? `Disable ${draft.nameEn} for ${year}?`
      : `បិទ ${draft.nameKm} សម្រាប់ឆ្នាំ ${year} ឬ?`;
    if (!window.confirm(prompt)) return;
    await save(festivalId, draft, "verified", false);
  }

  async function clear(festivalId: FestivalThemeId, name: string) {
    if (busy || calendarLoadError) return;
    const prompt = isEnglish
      ? `Remove the custom ${name} schedule for ${year}? The built-in date will be restored if available; otherwise the date will await confirmation.`
      : `លុបកាលវិភាគផ្ទាល់ខ្លួន ${name} សម្រាប់ឆ្នាំ ${year} ឬ? កាលបរិច្ឆេទដើមនឹងត្រូវស្ដារវិញប្រសិនបើមាន បើមិនដូច្នេះទេនឹងរង់ចាំការបញ្ជាក់។`;
    if (!window.confirm(prompt)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await clearFestivalSchedule(festivalId, year);
      if (!result.ok) {
        setError(isEnglish ? result.error : "មិនអាចលុបកាលវិភាគបានទេ។");
        return;
      }
      setNotice(isEnglish ? "Custom schedule cleared." : "បានលុបកាលវិភាគផ្ទាល់ខ្លួន។");
      // The authoritative read includes built-in dates that clearing restores.
      await refreshCurrentYear();
      router.refresh();
    } catch {
      setError(isEnglish ? "Unable to clear the schedule. Please try again." : "មិនអាចលុបកាលវិភាគបានទេ។ សូមសាកល្បងម្តងទៀត។");
    } finally { setBusy(false); }
  }

  async function validateImport() {
    let rows: unknown;
    try {
      rows = JSON.parse(importText);
    } catch {
      setError(isEnglish ? "Import data must be valid JSON." : "ទិន្នន័យនាំចូលត្រូវតែជា JSON ត្រឹមត្រូវ។");
      setImportRows([]);
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    setImportRows([]);
    const result = await validateFestivalImport(rows);
    setBusy(false);
    if (!result.ok || !result.data) {
      setError(
        result.ok
          ? isEnglish ? "No valid schedules were returned." : "មិនមានកាលវិភាគត្រឹមត្រូវទេ។"
          : isEnglish ? result.error : "សូមពិនិត្យទិន្នន័យនាំចូល និងប្រភព HTTPS។",
      );
      return;
    }
    setImportRows(result.data.schedules);
    setNotice(
      isEnglish
        ? `${result.data.schedules.length} schedule(s) validated. Review the rows before publishing.`
        : `បានផ្ទៀងផ្ទាត់កាលវិភាគ ${result.data.schedules.length}។ សូមពិនិត្យមុនបង្ហោះ។`,
    );
  }

  async function publishImport() {
    if (busy || calendarLoadError || importRows.length === 0) return;
    const prompt = isEnglish
      ? `Publish ${importRows.length} verified festival schedule(s)? Confirm that every date and source was reviewed.`
      : `បង្ហោះកាលវិភាគពិធីបុណ្យ ${importRows.length} ដែលបានផ្ទៀងផ្ទាត់ឬ? សូមបញ្ជាក់ថាបានពិនិត្យកាលបរិច្ឆេទ និងប្រភពទាំងអស់។`;
    if (!window.confirm(prompt)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await importFestivalSchedules(importRows, true);
      if (!result.ok) {
        setError(isEnglish ? result.error : "មិនអាចនាំចូលកាលវិភាគបានទេ។");
        return;
      }
      setImportRows([]);
      setImportText("");
      setNotice(isEnglish ? "Verified schedules imported." : "បាននាំចូលកាលវិភាគដែលបានផ្ទៀងផ្ទាត់។");
      await refreshCurrentYear();
      router.refresh();
    } catch {
      setError(isEnglish ? "Unable to import schedules. Please try again." : "មិនអាចនាំចូលកាលវិភាគបានទេ។ សូមសាកល្បងម្តងទៀត។");
    } finally { setBusy(false); }
  }

  return (
    <section
      aria-labelledby="admin-festival-calendar-heading"
      data-festival-viewing-year={year}
      className="mt-10 rounded-[1.75rem] border border-[#d8b576]/20 bg-[#171319]/90 p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#d8b576]">
            {isEnglish ? "Cambodia · Asia/Phnom_Penh" : "កម្ពុជា · Asia/Phnom_Penh"}
          </p>
          <h2
            id="admin-festival-calendar-heading"
            className="mt-2 font-serif text-3xl"
          >
            {isEnglish ? "Festival calendar" : "ប្រតិទិនពិធីបុណ្យ"}
          </h2>
        </div>
        <label className="space-y-1.5 text-xs text-slate-400">
          <span>{isEnglish ? "Calendar year" : "ឆ្នាំប្រតិទិន"}</span>
          <input
            type="number"
            min={2000}
            max={2200}
            value={yearInput}
            disabled={busy}
            onChange={(event) => setYearInput(Number(event.target.value))}
            className="block w-28 rounded-lg border border-white/10 bg-[#171319] px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <button
          type="button"
          data-festival-load-year
          disabled={busy || (yearInput === year && !calendarLoadError)}
          onClick={() => void changeYear(yearInput)}
          className="rounded-full border border-white/15 px-4 py-2.5 text-xs text-slate-200 disabled:opacity-50"
        >
          {loadingYear !== null ? (isEnglish ? "Loading…" : "កំពុងផ្ទុក…") : (isEnglish ? "Load year" : "ផ្ទុកឆ្នាំ")}
        </button>
      </div>

      <p role="status" className="mt-3 text-xs font-medium text-[#f4d9aa]">{isEnglish ? `Viewing ${year}${loadingYear !== null ? ` · Loading ${loadingYear}…` : ""}` : `កំពុងមើលឆ្នាំ ${year}${loadingYear !== null ? ` · កំពុងផ្ទុក ${loadingYear}…` : ""}`}</p>
      <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-400">
        {isEnglish
          ? "Fixed Gregorian holidays repeat automatically. Cambodian dates stay inactive until you verify an authoritative dated calendar, record its HTTPS source, and explicitly publish them."
          : "ពិធីបុណ្យតាមកាលបរិច្ឆេទគ្រីហ្គោរៀនកើតឡើងវិញដោយស្វ័យប្រវត្តិ។ កាលបរិច្ឆេទពិធីបុណ្យកម្ពុជាមិនដំណើរការទេ រហូតដល់អ្នកផ្ទៀងផ្ទាត់ប្រតិទិនផ្លូវការ កត់តំណ HTTPS និងបញ្ជាក់ការបង្ហោះ។"}
      </p>

      {calendarLoadError && (
        <p role="alert" className="mt-5 rounded-xl border border-rose-200/20 bg-rose-200/[0.05] p-3 text-sm text-rose-100">
          {isEnglish
            ? "Calendar unavailable. Load this year again before editing schedules."
            : "មិនអាចផ្ទុកប្រតិទិនបានទេ។ សូមផ្ទុកឆ្នាំនេះម្តងទៀតមុនកែប្រែកាលវិភាគ។"}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-rose-200/20 bg-rose-200/[0.05] p-3 text-sm text-rose-100">
          {error}
        </p>
      )}
      {notice && <p role="status" className="mt-4 text-sm text-emerald-200">{notice}</p>}

      <div className="mt-6 rounded-2xl border border-white/10 bg-black/15 p-4 sm:p-5">
        <h3 className="font-serif text-xl text-[#f4f1ea]">
          {isEnglish ? "Import verified schedules" : "នាំចូលកាលវិភាគដែលបានផ្ទៀងផ្ទាត់"}
        </h3>
        <p className="mt-2 text-xs leading-5 text-slate-400">
          {isEnglish
            ? "Paste a JSON array from a calendar you personally verified. Import validates dates, source URLs, years, and duplicate entries; nothing is published until you confirm the preview."
            : "បិទភ្ជាប់ JSON ពីប្រតិទិនដែលអ្នកបានផ្ទៀងផ្ទាត់។ ប្រព័ន្ធនឹងពិនិត្យកាលបរិច្ឆេទ តំណប្រភព ឆ្នាំ និងធាតុស្ទួន ហើយមិនបង្ហោះរហូតដល់អ្នកបញ្ជាក់។"}
        </p>
        <label className="mt-3 block space-y-1.5 text-xs text-slate-400">
          <span>
            {isEnglish
              ? 'JSON fields: festivalId, year, nameEn, nameKm, startDate, endDate, sourceUrl, priority'
              : "វាល JSON៖ festivalId, year, nameEn, nameKm, startDate, endDate, sourceUrl, priority"}
          </span>
          <textarea
            rows={4}
            value={importText}
            disabled={busy || Boolean(calendarLoadError)}
            onChange={(event) => {
              setImportText(event.target.value);
              setImportRows([]);
            }}
            placeholder={'[{"festivalId":"water-festival","year":2030,"nameEn":"Water Festival","nameKm":"បុណ្យអុំទូក","startDate":"YYYY-MM-DD","endDate":"YYYY-MM-DD","sourceUrl":"https://...","priority":80}]'}
            className="w-full resize-y rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 font-mono text-xs text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy || Boolean(calendarLoadError) || !importText.trim()}
            onClick={() => void validateImport()}
            className="rounded-full border border-white/15 px-4 py-2 text-xs text-slate-200 disabled:opacity-50"
          >
            {isEnglish ? "Validate import" : "ពិនិត្យទិន្នន័យនាំចូល"}
          </button>
          {importRows.length > 0 && (
            <button
              type="button"
              disabled={busy || Boolean(calendarLoadError)}
              onClick={() => void publishImport()}
              className="rounded-full bg-gradient-to-r from-[#c98092] to-[#d8b576] px-4 py-2 text-xs font-medium text-[#1b1317] disabled:opacity-50"
            >
              {isEnglish
                ? `Confirm & publish ${importRows.length} schedules`
                : `បញ្ជាក់ និងបង្ហោះ ${importRows.length} កាលវិភាគ`}
            </button>
          )}
        </div>
        {importRows.length > 0 && (
          <ul className="mt-3 space-y-1 text-xs text-emerald-100">
            {importRows.map((row) => (
              <li key={`${row.festivalId}-${row.year}`}>
                {row.year} · {row.nameEn} / {row.nameKm} · {row.startDate} – {row.endDate}
                <span className="block break-all text-slate-400">{row.sourceUrl}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {FESTIVAL_THEMES.map((festival) => {
          const draft = getDraft(
            festival.id,
            { en: festival.en, km: festival.km },
            festival.priority,
          );
          const saved = schedules.find(
            (schedule) => schedule.applicable_year === year && schedule.festival_id === festival.id,
          );
          const isFixed = Boolean(festival.annual);
          const isEnabled = saved
            ? saved.verification_status === "verified" && saved.enabled
            : isFixed;
          const status = saved
            ? saved.verification_status === "awaiting_confirmation"
              ? isEnglish ? "Awaiting confirmation" : "កំពុងរង់ចាំការផ្ទៀងផ្ទាត់"
              : saved.enabled
                ? isEnglish ? "Verified · enabled" : "បានផ្ទៀងផ្ទាត់ · បើក"
                : isEnglish ? "Verified · disabled" : "បានផ្ទៀងផ្ទាត់ · បិទ"
            : isFixed
              ? isEnglish ? "Recurring fixed date" : "កាលបរិច្ឆេទថេរប្រចាំឆ្នាំ"
              : isEnglish ? "Date awaiting confirmation" : "កំពុងរង់ចាំការបញ្ជាក់កាលបរិច្ឆេទ";

          return (
            <FestivalScheduleEditor
              key={calendarDraftKey(year, festival.id, draft, saved)}
              festival={festival}
              draft={draft}
              year={year}
              isEnglish={isEnglish}
              isFixed={isFixed}
              isEnabled={isEnabled}
              status={status}
              busy={busy || Boolean(calendarLoadError)}
              hasSavedSchedule={hasCustomFestivalSchedule(saved, festival.id, year)}
              lastVerifiedAt={saved?.last_verified_at ?? null}
              onPublish={publish}
              onSavePending={(id, value) =>
                save(id, value, "awaiting_confirmation", false)
              }
              onDisable={disable}
              onClear={clear}
            />
          );
        })}
      </div>
    </section>
  );
}

function FestivalScheduleEditor({
  festival,
  draft,
  year,
  isEnglish,
  isFixed,
  isEnabled,
  status,
  busy,
  hasSavedSchedule,
  lastVerifiedAt,
  onPublish,
  onSavePending,
  onDisable,
  onClear,
}: {
  festival: (typeof FESTIVAL_THEMES)[number];
  draft: ScheduleDraft;
  year: number;
  isEnglish: boolean;
  isFixed: boolean;
  isEnabled: boolean;
  status: string;
  busy: boolean;
  hasSavedSchedule: boolean;
  lastVerifiedAt: string | null;
  onPublish: (id: FestivalThemeId, value: ScheduleDraft) => void;
  onSavePending: (id: FestivalThemeId, value: ScheduleDraft) => void;
  onDisable: (id: FestivalThemeId, value: ScheduleDraft) => void;
  onClear: (id: FestivalThemeId, name: string) => void;
}) {
  const [value, setValue] = useState(draft);
  const update = (key: keyof ScheduleDraft, next: string | number) =>
    setValue((current) => ({ ...current, [key]: next }));
  const label = (en: string, km: string) => isEnglish ? en : km;

  return (
    <article data-festival-card={festival.id} className="rounded-2xl border border-white/10 bg-black/15 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl text-[#f4f1ea]">
            <span className="mr-2" aria-hidden="true">{festival.icon}</span>
            {value.nameEn}
          </h3>
          <p lang="km" className="mt-1 text-sm text-slate-400">{value.nameKm}</p>
        </div>
        <span className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-[#edc5cb]">
          {status}
        </span>
      </div>
      {hasSavedSchedule && (
        <p className="mt-2 text-[11px] text-slate-500">
          {isEnglish ? "Last verified:" : "បានផ្ទៀងផ្ទាត់ចុងក្រោយ៖"}{" "}
          {lastVerifiedAt
            ? new Intl.DateTimeFormat(isEnglish ? "en" : "km-KH", {
                timeZone: "Asia/Phnom_Penh",
                dateStyle: "medium",
              }).format(new Date(lastVerifiedAt))
            : "—"}
        </p>
      )}

      <details className="mt-3">
        <summary className="cursor-pointer text-xs text-[#edc5cb]">
          {label("Preview theme artwork", "មើលរូបរាងពិធីបុណ្យជាមុន")}
        </summary>
        <div className="relative mt-2 h-12 overflow-hidden rounded-lg border border-white/10 bg-black/20">
          <FestivalArtwork theme={festival.id} />
        </div>
      </details>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs text-slate-400">
          <span>{label("English name", "ឈ្មោះជាភាសាអង់គ្លេស")}</span>
          <input
            maxLength={120}
            value={value.nameEn}
            disabled={busy}
            onChange={(event) => update("nameEn", event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <label className="space-y-1 text-xs text-slate-400">
          <span>{label("Khmer name", "ឈ្មោះជាភាសាខ្មែរ")}</span>
          <input
            lang="km"
            maxLength={120}
            value={value.nameKm}
            disabled={busy}
            onChange={(event) => update("nameKm", event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 font-[var(--font-khmer)] text-sm text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <label className="space-y-1 text-xs text-slate-400">
          <span>{label("Start date", "កាលបរិច្ឆេទចាប់ផ្ដើម")}</span>
          <input
            type="date"
            value={value.startDate}
            disabled={busy}
            onChange={(event) => update("startDate", event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#171319] px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <label className="space-y-1 text-xs text-slate-400">
          <span>{label("End date", "កាលបរិច្ឆេទបញ្ចប់")}</span>
          <input
            type="date"
            value={value.endDate}
            disabled={busy}
            onChange={(event) => update("endDate", event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-[#171319] px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <label className="space-y-1 text-xs text-slate-400 sm:col-span-2">
          <span>{label("Verified source (HTTPS URL)", "ប្រភពដែលបានផ្ទៀងផ្ទាត់ (តំណ HTTPS)")}</span>
          <input
            type="url"
            value={value.sourceUrl}
            disabled={busy}
            placeholder="https://..."
            onChange={(event) => update("sourceUrl", event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <label className="space-y-1 text-xs text-slate-400">
          <span>{label("Overlap priority", "អាទិភាពពេលថ្ងៃត្រួតគ្នា")}</span>
          <input
            type="number"
            min={0}
            max={1000}
            step={1}
            value={value.priority}
            disabled={busy}
            onChange={(event) => update("priority", Number(event.target.value))}
            className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none focus:border-[#d8b576]/60"
          />
        </label>
        <p className="self-end text-xs leading-5 text-slate-500">
          {isEnglish
            ? `Theme: ${festival.id} · ${year}${isFixed ? " · recurring default" : " · yearly confirmation required"}`
            : `រូបរាង៖ ${festival.id} · ${year}${isFixed ? " · កាលបរិច្ឆេទកើតឡើងវិញ" : " · ត្រូវបញ្ជាក់រៀងរាល់ឆ្នាំ"}`}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => onPublish(festival.id, value)}
          className="rounded-full bg-gradient-to-r from-[#c98092] to-[#d8b576] px-4 py-2 text-xs font-medium text-[#1b1317] disabled:opacity-50"
        >
          {label("Verify & publish", "ផ្ទៀងផ្ទាត់ និងបង្ហោះ")}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onSavePending(festival.id, value)}
          className="rounded-full border border-white/15 px-4 py-2 text-xs text-slate-200 disabled:opacity-50"
        >
          {label("Save awaiting confirmation", "រក្សាទុករង់ចាំការផ្ទៀងផ្ទាត់")}
        </button>
        {isEnabled && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onDisable(festival.id, value)}
            className="rounded-full border border-amber-200/25 px-4 py-2 text-xs text-amber-100 disabled:opacity-50"
          >
            {label("Disable for this year", "បិទសម្រាប់ឆ្នាំនេះ")}
          </button>
        )}
        {hasSavedSchedule && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onClear(festival.id, value.nameEn)}
            className="rounded-full border border-rose-200/20 px-4 py-2 text-xs text-rose-100 disabled:opacity-50"
          >
            {label(isFixed ? "Restore recurring default" : "Clear schedule", isFixed ? "ស្ដារកាលបរិច្ឆេទដើម" : "លុបកាលវិភាគ")}
          </button>
        )}
      </div>
    </article>
  );
}
