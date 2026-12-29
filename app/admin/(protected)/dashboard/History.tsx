"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { recentChanges, undoChange } from "../../history-actions";
export default function History({ en }: { en: boolean }) {
  const router = useRouter();
  const [items, set] = useState<Awaited<ReturnType<typeof recentChanges>>>([]);
  const [busy, lock] = useState(false),
    [message, status] = useState("");
  async function load(id?: string) {
    if (busy) return;
    if (
      id &&
      !confirm(
        en
          ? "Restore the earlier values on the live site? Only matching dates will be cleared."
          : "ស្ដារតម្លៃចាស់លើគេហទំព័រ?",
      )
    )
      return;
    lock(true);
    status("");
    try {
      if (id) {
        if (await undoChange(id)) {
          status(en ? "Restored successfully." : "បានស្តារឡើងវិញដោយជោគជ័យ។");
          router.refresh();
          window.dispatchEvent(new Event("website-story-published"));
          set(await recentChanges());
          return;
        }
        status(
          en
            ? "The data has changed. Undo newer edits first."
            : "ទិន្នន័យបានផ្លាស់ប្តូរ។ សូមត្រឡប់ការកែថ្មីមុន។",
        );
      }
      set(await recentChanges());
    } catch {
      status(en ? "History unavailable" : "ប្រវត្តិមិនដំណើរការ");
    } finally {
      lock(false);
    }
  }
  return (
    <details
      className="my-7 rounded-2xl border border-white/15 p-5"
      onToggle={(e) => {
        if (e.currentTarget.open) void load();
      }}
    >
      <summary className="cursor-pointer font-serif text-2xl">
        {en ? "Recent changes & undo" : "ប្រវត្តិ និងត្រឡប់ការកែ"}
      </summary>
      <p className="my-3 text-sm">
        {en
          ? "Up to 40 recent changes. Deleted files cannot be restored."
          : "ការផ្លាស់ប្ដូរថ្មីៗរហូតដល់ ៤០។ ឯកសារលុបមិនអាចស្តារបានទេ។"}
      </p>
      <p role="status">
        {busy
          ? "…"
          : message ||
            (!items.length
              ? en
                ? "No activity yet"
                : "មិនទាន់មានប្រវត្តិ"
              : "")}
      </p>
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-3 border-t border-white/10 py-3 text-sm"
        >
          <span className="flex-1">
            {item.action}
            <br />
            <small>
              {new Date(item.at).toLocaleString(en ? "en" : "km", {
                timeZone: "Asia/Phnom_Penh",
              })}
            </small>
          </span>
          {item.undo && (
            <button
              className="account-pill"
              disabled={busy}
              onClick={() => load(item.id)}
            >
              {en ? "Undo" : "ត្រឡប់"}
            </button>
          )}
        </div>
      ))}
    </details>
  );
}
