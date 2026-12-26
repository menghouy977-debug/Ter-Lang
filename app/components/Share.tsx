import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
export default function Share({ url, en }: { url: string; en: boolean }) {
  const [copied, set] = useState(false);
  return (
    <div className="my-4 grid justify-items-center gap-3">
      <QRCodeSVG value={url} size={176} marginSize={4} />
      <input
        aria-label={en ? "Link" : "តំណ"}
        readOnly
        className="max-w-full rounded-lg bg-black/20 px-2 py-1"
        value={url}
        onFocus={(e) => e.target.select()}
      />
      <button
        type="button"
        className="account-pill"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            set(true);
          } catch {
            set(false);
          }
        }}
      >
        {copied ? "✓ " : ""}
        {en ? "Copy link" : "ចម្លងតំណ"}
      </button>
    </div>
  );
}
