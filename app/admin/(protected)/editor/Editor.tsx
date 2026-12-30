"use client";
import { useEffect, useRef, useState } from "react";
import { editorSectionFromHash, pushAdminHash, type EditorSection } from "../../navigationState";
import DecorPreview from "./DecorPreview";
import Dates from "./Dates";
import Image from "next/image";
import { useLanguage } from "../../../components/LanguageContext";
import SiteControls from "./SiteControls";
import FeatureSettings from "./FeatureSettings";
import VisitorCopyEditor from "./VisitorCopyEditor";
import { original, parseContent, portraits, type WebsiteFeatures } from "../../../../lib/site";
import { changedStorySections, sameEditorValue } from "../../editorDraft";
import { loadEditor, publishStory, saveProfile } from "../../editor-actions";

function Picker({
  value,
  update,
}: {
  value: string;
  update: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
      {portraits.map((src, i) => (
        <button
          type="button"
          key={src}
          aria-pressed={value === src}
          onClick={() => update(src)}
          className="rounded-xl aria-pressed:ring-2 aria-pressed:ring-rose-300 aria-pressed:ring-offset-2 aria-pressed:ring-offset-black"
        >
          <Image
            src={src}
            width={112}
            height={112}
            alt={"Portrait " + (i + 1)}
            className="aspect-square w-full rounded-xl object-cover"
          />
        </button>
      ))}
    </div>
  );
}
export default function Editor({
  name,
  avatar,
}: {
  name: string;
  avatar: string;
}) {
  const { language } = useLanguage();
  const en = language === "en";
  const t = (a: string, b: string) => (en ? a : b);
  const [preview, setPreview] = useState(false);
  const [themesExpanded, setThemesExpanded] = useState(false);
  const [lang, setLang] = useState(language);
  const [profile, setProfile] = useState({ name, avatar });
  const [draft, setDraft] = useState(original);
  const [savedDraft, setSavedDraft] = useState(original);
  const [savedProfile, setSavedProfile] = useState({ name, avatar });
  const [featureDraft, setFeatureDraft] = useState<WebsiteFeatures | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!loaded) return;
    const bar = toolbarRef.current;
    const editor = bar?.closest<HTMLElement>(".editor");
    if (!bar || !editor) return;
    const update = () => editor.style.setProperty("--editor-toolbar-height", `${Math.ceil(bar.getBoundingClientRect().height)}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => { observer.disconnect(); editor.style.removeProperty("--editor-toolbar-height"); };
  }, [loaded]);
  const [loadAttempt, retryLoad] = useState(0);
  const [busy, setBusy] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState("");
  const [personal, setPersonal] = useState("");
  useEffect(() => {
    loadEditor()
      .then((data) => {
        setDraft(data);
        setSavedDraft(data);
        setFeatureDraft(data.features);
        setLoaded(true);
      })
      .catch(() => setMessage("Unable to load editor. Please retry. · សូមព្យាយាមម្ដងទៀត។"));
  }, [loadAttempt]);
  useEffect(() => {
    if (!loaded) return;
    let frame = 0;
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const id = editorSectionFromHash(window.location.hash);
        if (!id) return;
        const section = document.getElementById(id);
        if (section instanceof HTMLDetailsElement) section.open = true;
        section?.scrollIntoView({ block: "start", behavior: "instant" });
      });
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [loaded]);
  const shortcuts: { id: EditorSection; en: string; km: string }[] = [
    { id: "editor-themes", en: "Themes & animation", km: "រូបរាង និងចលនា" },
    { id: "website-features", en: "Website features", km: "មុខងារគេហទំព័រ" },
    { id: "visitor-copy", en: "Wording & owner credit", km: "អត្ថបទ និងសិទ្ធិម្ចាស់" },
    { id: "editor-story", en: "Story & names", km: "រឿងរ៉ាវ និងឈ្មោះ" },
    { id: "editor-portrait", en: "Homepage photo", km: "រូបថតទំព័រដើម" },
    { id: "editor-dates", en: "Special dates", km: "កាលបរិច្ឆេទពិសេស" },
    { id: "editor-layout", en: "Layout & music", km: "រូបរាង និងតន្ត្រី" },
    { id: "editor-profile", en: "My admin profile", km: "ប្រវត្តិរូបអ្នកគ្រប់គ្រង" },
  ];
  const storyChanges = loaded ? changedStorySections(savedDraft, draft) : [];
  const storyDirty = storyChanges.length > 0;
  const featureDirty = loaded && featureDraft !== null && !sameEditorValue(draft.features, featureDraft);
  const profileDirty = !sameEditorValue(savedProfile, profile);
  const unsavedSections = new Set<EditorSection>(storyChanges);
  if (featureDirty) unsavedSections.add("website-features");
  if (profileDirty) unsavedSections.add("editor-profile");
  const hasUnsaved = unsavedSections.size > 0;
  useEffect(() => {
    if (!hasUnsaved) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsaved]);
  const fields = {
    first: t("First name", "ឈ្មោះទីមួយ"),
    second: t("Second name", "ឈ្មោះទីពីរ"),
    description: t("Welcome message", "សារស្វាគមន៍"),
    story: t("Our story", "រឿងរ៉ាវរបស់យើង"),
    letter: t("Public love letter", "សំបុត្រស្នេហាសាធារណៈ"),
  };
  const failed = t(
    "Save failed. Check your entries and try again.",
    "មិនអាចរក្សាទុកបាន។ សូមពិនិត្យម្ដងទៀត។",
  );
  return (
    <main data-editor-unsaved={hasUnsaved} className="editor mx-auto max-w-5xl space-y-6 px-4 py-8 pb-24 sm:px-8">
      <header><h1 className="font-serif text-4xl font-semibold">{t("Website editor","កែគេហទំព័រ")}</h1><p className="mt-2 text-sm text-slate-400">{t("Open a section to edit it. Preview your changes, then publish once.","បើកផ្នែកដែលត្រូវកែ។ មើលការផ្លាស់ប្ដូរ រួចបង្ហោះ។")}</p></header>
      {loaded && <nav id="editor-sections" aria-label={t("Editor sections", "ផ្នែកកែសម្រួល")} className="scroll-mt-4 sm:scroll-mt-40 rounded-2xl border border-[#d8b576]/25 bg-[#171319] p-4">
        <h2 className="mb-3 text-sm font-semibold text-[#f4d9aa]">{t("Jump to a setting", "ចូលទៅកាន់ការកំណត់")}</h2>
        <p data-editor-summary role="status" className={"mb-3 text-xs " + (hasUnsaved ? "text-amber-200" : "text-emerald-200")}>
          {hasUnsaved ? t(`${unsavedSections.size} unsaved ${unsavedSections.size === 1 ? "section" : "sections"}. Features and profile save separately.`, `ផ្នែកចំនួន ${unsavedSections.size} មិនទាន់រក្សាទុក។ មុខងារ និងប្រវត្តិរូបរក្សាទុកដោយឡែក។`) : t("All sections are saved.", "ផ្នែកទាំងអស់បានរក្សាទុក។")}
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {shortcuts.map(item => <a key={item.id} href={"#"+item.id} data-editor-shortcut={item.id} data-editor-section-dirty={unsavedSections.has(item.id)} onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return; event.preventDefault(); pushAdminHash("#"+item.id); }} className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-[#d8b576]/40 hover:text-[#f4d9aa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d8b576]"><span className="min-w-0">{t(item.en,item.km)}{unsavedSections.has(item.id) && <span className="block text-[11px] font-semibold text-amber-200">{t("Unsaved", "មិនទាន់រក្សាទុក")}</span>}</span><span aria-hidden="true" className="shrink-0 text-[#d8b576]">↘</span></a>)}
        </div>
      </nav>}
      <details id="editor-profile" className="scroll-mt-4 sm:scroll-mt-40 rounded-2xl border border-white/10 bg-[#171319] p-3"><summary className="cursor-pointer px-3 py-2 font-semibold">{t("My Admin profile","ប្រវត្តិរូបអ្នកគ្រប់គ្រង")} · {profile.name}</summary>
      <form
        id="profile"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setPersonal("");
          try {
            if (await saveProfile(profile.name, profile.avatar)) {
              setSavedProfile(profile);
              setPersonal(t("Profile saved.", "បានរក្សាទុកប្រវត្តិរូប។"));
            } else setPersonal(failed);
          } catch {
            setPersonal(failed);
          } finally {
            setBusy(false);
          }
        }}
      >
        <h1>{t("My profile", "ប្រវត្តិរូប")}</h1>
        <label>
          {t("Admin display name", "ឈ្មោះអ្នកគ្រប់គ្រង")}
          <input
            required
            maxLength={40}
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          />
        </label>
        <Picker
          value={profile.avatar}
          update={(avatar) => setProfile({ ...profile, avatar })}
        />
        <button disabled={busy || !profileDirty} type="submit">
          {t("Save profile", "រក្សាទុកប្រវត្តិរូប")}
        </button>
        <p role="status">{personal}</p>
      </form>
      </details>
      {loaded && <FeatureSettings initial={draft.features} en={en} busy={busy} lock={setBusy} onDraftChange={setFeatureDraft} onSaved={features => { setDraft(previous => ({ ...previous, features })); setFeatureDraft(features); window.dispatchEvent(new Event("website-story-published")); }} />}
      <form
        onChangeCapture={() => { setMessage(""); setSaveFailed(false); }}
        onInvalidCapture={(event)=>{const group=(event.target as HTMLElement).closest("details");if(group)group.open=true}}
        onSubmit={async (e) => {
          e.preventDefault();
          if (!loaded || busy || !storyDirty) return;
          setBusy(true); setPublishing(true);
          setMessage(""); setSaveFailed(false);
          const submitted = draft;
          try {
            if (await publishStory(parseContent(submitted))) {
              setSavedDraft(submitted);
              setMessage(t("Saved and published. Your website is updated.", "បានរក្សាទុក និងផ្សព្វផ្សាយ។"));
              window.dispatchEvent(new Event("website-story-published"));
            } else { setMessage(failed); setSaveFailed(true); }
          } catch {
            setMessage(failed); setSaveFailed(true);
          } finally {
            setBusy(false); setPublishing(false);
          }
        }}
      >
        <h2>{t("Public website", "គេហទំព័រសាធារណៈ")}</h2>
        <p>
          {t(
            "Publishing updates both languages for all visitors. Separate story paragraphs with a blank line.",
            "ការផ្សាយនឹងបង្ហាញភាសាទាំងពីរដល់អ្នកទស្សនាទាំងអស់។",
          )}
        </p>
        {loaded && (
          <>
            <div ref={toolbarRef} data-editor-action-bar data-editor-story-dirty={storyDirty} className="editor-action-bar sticky top-0 sm:top-36 z-20 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#1b151c]/95 p-3 backdrop-blur-lg">
              <span role="status" className={"editor-action-status mr-auto text-xs " + (saveFailed ? "text-rose-200" : storyDirty ? "text-amber-200" : "text-emerald-200")}>{publishing ? t("Publishing changes…", "កំពុងផ្សព្វផ្សាយ…") : saveFailed ? message : storyDirty ? t(`${storyChanges.length} website ${storyChanges.length === 1 ? "section" : "sections"} unsaved.`, `ផ្នែកគេហទំព័រចំនួន ${storyChanges.length} មិនទាន់រក្សាទុក។`) : message || t("Website content is saved.", "មាតិកាគេហទំព័របានរក្សាទុក។")}</span>
              <a href="#editor-sections" onClick={event=>{if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0)return;event.preventDefault();pushAdminHash("#editor-sections");}} className="rounded-full border border-white/15 px-3 py-2 text-xs text-slate-200 hover:border-[#d8b576]/40">{t("↑ Sections","↑ ផ្នែកកែសម្រួល")}</a>
              <button disabled={busy || !storyDirty} type="submit">{publishing ? t("Saving…", "កំពុងរក្សាទុក…") : t("Publish to website","បង្ហោះទៅគេហទំព័រ")}</button>
              <button
                type="button"
                className="account-pill"
                onClick={() => setPreview(true)}
              >
                {t("Preview homepage", "មើលទំព័រដើម")}
              </button>
            </div>
            <details id="visitor-copy" className="editor-public-section scroll-mt-40 sm:scroll-mt-64 rounded-xl border border-[#d8b576]/30 p-4"><summary className="cursor-pointer font-semibold text-[#f4d9aa]">{t("Visitor page wording", "អត្ថបទសម្រាប់ទំព័រអ្នកទស្សនា")}</summary>
              <VisitorCopyEditor value={draft.visitorCopy} update={visitorCopy=>setDraft(previous=>({...previous,visitorCopy}))} en={en} busy={busy}/>
            </details>
            <details id="editor-story" open className="editor-public-section scroll-mt-40 sm:scroll-mt-64 rounded-xl border border-white/10 p-4"><summary className="cursor-pointer font-semibold text-[#f4d9aa]">{t("1. Story and names","១. រឿងរ៉ាវ និងឈ្មោះ")}</summary>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {(["km", "en"] as const).map((l) => (
                <button
                  type="button"
                  key={l}
                  aria-pressed={l === lang}
                  className="rounded-full px-5 py-2 aria-pressed:bg-rose-200 aria-pressed:text-black"
                  onClick={() => setLang(l)}
                >
                  {l === "km" ? "ខ្មែរ" : "English"}
                </button>
              ))}
            </div>
            {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
              <label key={k}>
                {fields[k]}
                <textarea
                  lang={lang}
                  rows={
                    k === "first" || k === "second"
                      ? 1
                      : k === "description"
                        ? 3
                        : 6
                  }
                  required
                  maxLength={
                    k === "first" || k === "second"
                      ? 60
                      : k === "description"
                        ? 500
                        : 8000
                  }
                  value={draft[lang][k]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      [lang]: { ...draft[lang], [k]: e.target.value },
                    })
                  }
                />
              </label>
            ))}
            </details>
            <details id="editor-portrait" className="editor-public-section scroll-mt-40 sm:scroll-mt-64 rounded-xl border border-white/10 p-4"><summary className="cursor-pointer font-semibold text-[#f4d9aa]">{t("2. Homepage photo","២. រូបថតទំព័រដើម")}</summary>
            <h3>{t("Homepage portrait", "រូបថតទំព័រដើម")}</h3>
            <Picker
              value={draft.portrait}
              update={(portrait) => setDraft({ ...draft, portrait })}
            />
            </details>
            <details id="editor-dates" className="editor-public-section scroll-mt-40 sm:scroll-mt-64 rounded-xl border border-white/10 p-4"><summary className="cursor-pointer font-semibold text-[#f4d9aa]">{t("3. Special dates","៣. កាលបរិច្ឆេទពិសេស")}</summary>
            <fieldset className="mt-3 grid gap-3">
              <legend>
                {t(
                  "Public celebrations · repeat every year",
                  "ពិធីសាធារណៈប្រចាំឆ្នាំ",
                )}
              </legend>
              {(["engagement", "wedding"] as const).map((key) => (
                <label
                  key={key}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  {key === "engagement"
                    ? t("💍 Engagement", "💍 ពិធីភ្ជាប់ពាក្យ")
                    : t("💒 Wedding", "💒 អាពាហ៍ពិពាហ៍")}
                  <input
                    type="date"
                    className="rounded-lg border p-2"
                    value={draft[key]}
                    onChange={(e) =>
                      setDraft({ ...draft, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
            </fieldset>
            <Dates
              names={[draft[lang].first, draft[lang].second]}
              birthdays={draft.birthdays}
              update={(birthdays) => setDraft({ ...draft, birthdays })}
            />
            </details>
            <details id="editor-layout" className="editor-public-section scroll-mt-40 sm:scroll-mt-64 rounded-xl border border-white/10 p-4"><summary className="cursor-pointer font-semibold text-[#f4d9aa]">{t("4. Homepage layout and music","៤. ទំព័រដើម និងតន្ត្រី")}</summary>
            <div className="mt-4"><SiteControls
              draft={draft}
              update={setDraft}
              en={en}
              busy={busy}
              lock={setBusy}
            />
            </div></details>
            <details id="editor-themes" className="editor-public-section scroll-mt-40 sm:scroll-mt-64 rounded-xl border border-[#d8b576]/30 p-4" onToggle={event=>setThemesExpanded(event.currentTarget.open)}><summary className="cursor-pointer font-semibold text-[#f4d9aa]">{t("5. Themes & animation","៥. រូបរាង និងចលនា")}</summary>
            <DecorPreview
              expanded={themesExpanded}
              show={()=>setPreview(true)}
              open={preview}
              close={() => setPreview(false)}
              lang={lang}
              draft={draft}
              update={(decor) => setDraft(previous => ({ ...previous, decor }))}
            />
            </details>
          </>
        )}
        {!loaded && message && <button type="button" className="admin-feature-secondary" onClick={() => { setMessage(""); retryLoad(n => n + 1); }}>{t("Retry loading editor", "សាកល្បងម្តងទៀត")}</button>}
        <p role="status">
          {message || (!loaded ? t("Loading…", "កំពុងផ្ទុក…") : "")}
        </p>
      </form>
    </main>
  );
}
