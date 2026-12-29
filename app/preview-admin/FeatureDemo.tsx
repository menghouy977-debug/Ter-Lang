"use client";
import { useState } from "react";
import { defaultWebsiteFeatures } from "../../lib/site";
import { useLanguage } from "../components/LanguageContext";
import FeatureControls from "../admin/(protected)/editor/FeatureControls";
export default function FeatureDemo() {
  const [features, setFeatures] = useState({...defaultWebsiteFeatures});
  const { language } = useLanguage();
  return <main className="mx-auto max-w-3xl space-y-4 px-4 py-8">
    <p className="text-sm text-slate-400">{language==="en"?"Local test only. No publishing or live data changes.":"សាកល្បងប៉ុណ្ណោះ។ មិនផ្លាស់ប្តូរទិន្នន័យពិតទេ។"}</p>
    <FeatureControls value={features} update={setFeatures} en={language==="en"}/>
    <output data-feature-demo-state className="sr-only">{JSON.stringify(features)}</output>
  </main>;
}