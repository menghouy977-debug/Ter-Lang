"use client";

export default function GalleryRetryButton({ kind, onRetry, en }: {
  kind: string; onRetry: () => void; en: boolean;
}) {
  return <button type="button" data-gallery-retry={kind} onClick={onRetry}
    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d8b576]/40 bg-[#d8b576]/10 px-4 py-2 text-sm font-semibold text-[#f4d9aa] hover:bg-[#d8b576]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d8b576]">
    <span aria-hidden="true">↻</span>{en ? "Try again" : "សាកល្បងម្តងទៀត"}
  </button>;
}
