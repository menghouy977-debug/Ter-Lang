"use client";
import { useRef, useState } from "react";
import { defaultWebsiteFeatures } from "../../lib/site";
import { useLanguage } from "../components/LanguageContext";
import FeatureSettings from "../admin/(protected)/editor/FeatureSettings";
export default function FeatureDemo() {
  const [features, setFeatures] = useState({...defaultWebsiteFeatures});
  const [published, setPublished] = useState({...defaultWebsiteFeatures});
  const failNext = useRef(false);
  const { language } = useLanguage();
  return <main className="mx-auto max-w-3xl space-y-4 px-4 py-8">
    <p className="text-sm text-slate-400">{language==="en"?"Local test only. No publishing or live data changes.":"សាកល្បងប៉ុណ្ណោះ។ មិនផ្លាស់ប្តូរទិន្នន័យពិតទេ។"}</p>
    <FeatureSettings initial={defaultWebsiteFeatures} en={language==="en"} onDraftChange={setFeatures} save={async value => { await new Promise(resolve => setTimeout(resolve, 650)); if (failNext.current) { failNext.current = false; return false; } setPublished(value); return true; }} />
    <button type="button" onClick={() => { failNext.current = true; }}>Simulate one failed save</button>
    <output data-feature-demo-published className="sr-only">{JSON.stringify(published)}</output>
    <output data-feature-demo-state className="sr-only">{JSON.stringify(features)}</output>
  </main>;
}