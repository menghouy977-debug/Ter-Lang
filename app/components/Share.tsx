import { QRCodeSVG } from "qrcode.react";
import { useId, useRef, useState } from "react";

type CopyState = "idle" | "copying" | "copied" | "manual";

export default function Share({ url, en }: { url: string; en: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const feedbackId = useId();
  const [state, setState] = useState<CopyState>("idle");

  async function copyLink() {
    setState("copying");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch {
      // Permission may be denied, particularly in embedded browsers. Keep
      // the exact original URL selected, rather than silently failing.
      setState("manual");
      input.current?.focus({ preventScroll: true });
      input.current?.select();
    }
  }

  const feedback = state === "copied"
    ? (en ? "Link copied. Ready to share." : "បានចម្លងតំណ។ អាចចែករំលែកបាន។")
    : state === "manual"
      ? (en ? "Automatic copy is unavailable. Copy the selected link manually." : "មិនអាចចម្លងដោយស្វ័យប្រវត្តិបានទេ។ សូមចម្លងតំណដែលបានជ្រើសដោយដៃ។")
      : state === "copying"
        ? (en ? "Copying…" : "កំពុងចម្លង…")
        : "";

  return (
    <div data-share-link className="my-4 grid min-w-0 justify-items-center gap-3">
      <QRCodeSVG value={url} size={176} marginSize={4} title={en ? "QR code for this link" : "កូដ QR សម្រាប់តំណនេះ"} />
      <input
        ref={input}
        aria-label={en ? "Link" : "តំណ"}
        aria-describedby={feedbackId}
        readOnly
        dir="ltr"
        spellCheck={false}
        className="w-full min-w-0 max-w-md rounded-lg border border-white/15 bg-black/20 px-3 py-2 text-sm"
        value={url}
        onFocus={(e) => e.target.select()}
      />
      <button
        type="button"
        data-share-copy
        className="account-pill min-h-11"
        disabled={state === "copying"}
        onClick={copyLink}
      >
        {state === "copied" ? "✓ " : ""}
        {en ? "Copy link" : "ចម្លងតំណ"}
      </button>
      <p id={feedbackId} role="status" data-share-status={state} className="min-h-5 max-w-full text-center text-xs leading-relaxed text-slate-300">
        {feedback}
      </p>
    </div>
  );
}
