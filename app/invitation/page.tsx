"use client";
import { useState } from "react";
import { useLanguage } from "../components/LanguageContext";
import { unlock } from "../admin/invite-actions";
import dynamic from "next/dynamic";
const Viewer = dynamic(() => import("../components/PhotoLightbox"));
export default function Invitation() {
  const en = useLanguage().language === "en";
  const [data, set] = useState<Awaited<ReturnType<typeof unlock>>>(),
    [open, show] = useState(false),
    [busy, lock] = useState(false);
  return (
    <main className="mx-auto max-w-lg px-5 py-40 text-center">
      <h1 className="mb-6 font-serif text-4xl">
        {data?.name || (en ? "A private invitation" : "ការអញ្ជើញឯកជន")}
      </h1>
      {data ? (
        <button className="account-pill" onClick={() => show(true)}>
          {en ? "View photos" : "មើលរូបថត"} · {data.photos.length}
        </button>
      ) : (
        <form
          className="grid justify-items-center gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            lock(true);
            const f = e.currentTarget;
            try {
              const v = await unlock(
                location.hash.slice(1),
                String(new FormData(f).get("pin")),
              );
              set(v);
              show(!!v);
              f.reset();
            } catch {
              set(null);
            } finally {
              lock(false);
            }
          }}
        >
          <input
            name="pin"
            type="password"
            inputMode="numeric"
            className="rounded-xl border p-3"
            pattern="[0-9]{6,10}"
            placeholder="PIN"
            aria-label="PIN"
            required
          />
          <button className="account-pill" disabled={busy}>
            {en ? "Open album" : "បើកអាល់ប៊ុម"}
          </button>
          {data === null && (
            <p role="alert">
              {en
                ? "Check the link and PIN. After five attempts wait 15 minutes."
                : "សូមពិនិត្យតំណ និងលេខកូដ។ បន្ទាប់ពីសាកល្បងប្រាំដង រង់ចាំ ១៥ នាទី។"}
            </p>
          )}
        </form>
      )}
      {data && open && (
        <Viewer photos={data.photos} open onClose={() => show(false)} />
      )}
    </main>
  );
}
