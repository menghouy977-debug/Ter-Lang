"use client";
import { useEffect, useState } from "react";
import { place } from "../../library-actions";
import { issue } from "../../invite-actions";
import dynamic from "next/dynamic";
const Share = dynamic(() => import("../../../components/Share"));
export default function Access({
  en,
  id,
  privateAlbum,
}: {
  en: boolean;
  id: string;
  privateAlbum: boolean;
}) {
  const [point, set] = useState<[number, number] | null>(),
    [url, share] = useState(""),
    [msg, say] = useState(""),
    [busy, lock] = useState(false);
  const t = (a: string, b: string) => (en ? a : b);
  useEffect(() => {
    let live = true;
    if (!privateAlbum)
      place(id)
        .then((v) => {
          if (live) set(v);
        })
        .catch(() => {
          if (live) say("⚠");
        });
    return () => {
      live = false;
    };
  }, [id, privateAlbum]);
  async function submit(data: FormData | null) {
    if (
      !confirm(
        privateAlbum
          ? data
            ? t(
                "Replace the invitation and share eligible photos for seven days?",
                "ជំនួសតំណ និងចែករំលែករូបរយៈពេល ៧ ថ្ងៃ?",
              )
            : t("Revoke access?", "បិទតំណ?")
          : t("Update public map?", "កែផែនទីសាធារណៈ?"),
      )
    )
      return;
    lock(true);
    say("");
    try {
      if (privateAlbum) {
        const code = await issue(id, data ? String(data.get("pin")) : null);
        share(code ? location.origin + "/invitation#" + code : "");
      } else
        set(
          await place(
            id,
            data ? [Number(data.get("lat")), Number(data.get("lon"))] : null,
          ),
        );
      say(t("Saved", "បានរក្សាទុក"));
    } catch {
      say(
        t(
          "Unable to save. Check album and photo settings.",
          "មិនអាចរក្សាទុកបាន។ សូមពិនិត្យអាល់ប៊ុម។",
        ),
      );
    } finally {
      lock(false);
    }
  }
  return (
    <details className="basis-full rounded-xl border border-current/15 px-4 pb-2">
      <summary>
        {privateAlbum
          ? t("Private invitation", "ការអញ្ជើញឯកជន")
          : t("Travel map", "ផែនទីដំណើរ")}
      </summary>
      <fieldset disabled={busy}>
        {privateAlbum ? (
          <p>
            {t(
              "Share only photos currently marked public within this private album (1–200). Send the PIN separately. Link expires in 7 days. Open image links can remain valid for 10 minutes after revocation.",
              "ចែករំលែកតែរូបសម្គាល់សាធារណៈក្នុងអាល់ប៊ុមឯកជននេះ (១–២០០)។ ផ្ញើ PIN ដាច់ដោយឡែក។ តំណមានសុពលភាព ៧ ថ្ងៃ។ តំណរូបអាចនៅដំណើរការ ១០ នាទីក្រោយបិទ។",
            )}
          </p>
        ) : (
          <p>
            {t(
              "Public location · Use approximate coordinates, not a home address.",
              "ទីតាំងសាធារណៈ · ប្រើទីតាំងប្រហាក់ប្រហែល",
            )}
          </p>
        )}
        <form
          key={String(point)}
          className="my-3 flex flex-wrap gap-3 [&_input]:border [&_input]:p-2"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            void submit(new FormData(f));
            if (privateAlbum) f.reset();
          }}
        >
          {privateAlbum ? (
            <input
              aria-label="PIN"
              type="password"
              name="pin"
              autoComplete="new-password"
              inputMode="numeric"
              required
              pattern="[0-9]{6,10}"
              placeholder="PIN · 6–10"
            />
          ) : (
            point !== undefined && (
              <>
                <label>
                  {t("Latitude", "រយៈទទឹង")}{" "}
                  <input
                    name="lat"
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    required
                    defaultValue={point?.[0]}
                  />
                </label>
                <label>
                  {t("Longitude", "រយៈបណ្ដោយ")}{" "}
                  <input
                    name="lon"
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    required
                    defaultValue={point?.[1]}
                  />
                </label>
              </>
            )
          )}
          <button
            className="account-pill"
            disabled={!privateAlbum && point === undefined}
          >
            {privateAlbum
              ? t("Create invitation", "បង្កើតតំណ")
              : t("Publish pin", "បង្ហាញទីតាំង")}
          </button>
          <button
            type="button"
            className="account-pill"
            onClick={() => submit(null)}
          >
            {privateAlbum
              ? t("Revoke link", "បិទតំណ")
              : t("Remove pin", "លុបទីតាំង")}
          </button>
        </form>
        {url && <Share key={url} en={en} url={url} />}
        <p role="status">{msg}</p>
      </fieldset>
    </details>
  );
}
