"use client";
import { useRef, useState } from "react";
import type { WebsiteFeatures } from "../../../../lib/site";
import { publishWebsiteFeatures } from "../../editor-actions";
import FeatureControls from "./FeatureControls";

export default function FeatureSettings({ initial, en, busy = false, lock, onSaved, onDraftChange, save = publishWebsiteFeatures }: {
  initial: WebsiteFeatures; en: boolean; busy?: boolean; lock?: (busy: boolean) => void;
  onSaved?: (value: WebsiteFeatures) => void; onDraftChange?: (value: WebsiteFeatures) => void;
  save?: (value: WebsiteFeatures) => Promise<boolean>;
}) {
  const [saved, setSaved] = useState(initial);
  const [value, setValue] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saving = useRef(false);
  const changeCount = (Object.keys(saved) as (keyof WebsiteFeatures)[]).filter(key => value[key] !== saved[key]).length;
  const dirty = changeCount > 0;
  const disabled = busy || status === "saving";
  const t = (a: string, b: string) => en ? a : b;
  function update(next: WebsiteFeatures) {
    setValue(next); setStatus("idle"); onDraftChange?.(next);
  }
  async function doSave() {
    if (!dirty || disabled || saving.current) return;
    saving.current = true; lock?.(true); setStatus("saving");
    try {
      if (!await save(value)) throw Error("Save unsuccessful");
      setSaved(value); setStatus("saved"); onSaved?.(value);
    } catch { setStatus("error"); }
    finally { saving.current = false; lock?.(false); }
  }
  return <FeatureControls value={value} update={update} en={en} busy={disabled}>
    <div className="admin-feature-savebar" data-feature-save-status={status} data-feature-dirty={dirty} data-feature-change-count={changeCount}>
      <p role="status" aria-live="polite" className={status === "error" ? "text-rose-200" : status === "saved" ? "text-emerald-200" : "text-slate-300"}>
        {status === "saving" ? t("Saving feature settings…", "កំពុងរក្សាទុក…") : status === "saved" ? t("Saved and published. Your website is updated.", "បានរក្សាទុក និងផ្សព្វផ្សាយ។") : status === "error" ? t("Could not save. Your changes are still here; try again.", "មិនអាចរក្សាទុកបាន។ សូមសាកល្បងម្តងទៀត។") : dirty ? t(`${changeCount} unsaved feature ${changeCount===1 ? "change" : "changes"}`, `ការកែប្រែ ${changeCount} មិនទាន់រក្សាទុក`) : t("All feature settings are saved", "ការកំណត់ទាំងអស់បានរក្សាទុក") }
      </p>
      <div className="admin-feature-save-actions">
        <button type="button" className="admin-feature-secondary" disabled={disabled || !dirty} onClick={() => update(saved)}>{t("Discard changes", "បោះបង់ការកែប្រែ")}</button>
        <button type="button" className="admin-feature-primary" disabled={disabled || !dirty} onClick={doSave}>{status === "saving" ? t("Saving…", "កំពុងរក្សាទុក…") : t("Save feature settings", "រក្សាទុកការកំណត់")}</button>
      </div>
    </div>
  </FeatureControls>;
}
