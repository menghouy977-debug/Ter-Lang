"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { original } from "../../lib/site";
const Preview = dynamic(
  () => import("../admin/(protected)/editor/HomePreview"),
  { ssr: false },
);
export default function DraftDemo() {
  const [open, show] = useState(false);
  return (
    <>
      <button onClick={() => show(true)}>Preview homepage</button>
      {open && (
        <Preview
          draft={{
            ...original,
            en: { ...original.en, first: "Draft example" },
            sections: ["letter", "dates"],
          }}
          initialLanguage="en"
          day="2027-04-14"
          theme="khmer-new-year"
          close={() => show(false)}
        />
      )}
    </>
  );
}
