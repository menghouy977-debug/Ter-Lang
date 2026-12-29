"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { original, parseContent } from "../../lib/site";
import { useLanguage } from "./LanguageContext";

export const StoryReady = createContext(false);
export const Story = createContext(original);
export function useStory() {
  const data = useContext(Story);
  const { language } = useLanguage();
  return {
    ...data[language],
    features: data.features,
    visitorCopy: data.visitorCopy[language],
    decor: data.decor,
    portrait: data.portrait,
    music: data.music,
    uploads: data.uploads,
    sections: data.sections,
    engagement: data.engagement,
    wedding: data.wedding,
    birthdays: data.birthdays,
  };
}
export default function StoryProvider({ children }: { children: ReactNode }) {
  const [ready, markReady] = useState(false);
  const [content, setContent] = useState(original);
  useEffect(() => {
    let active = true;
    let pending: AbortController | null = null;
    let updatedAt = 0;
    function refresh() {
      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      const timer = setTimeout(() => controller.abort(), 8000);
      fetch("/api/story", { signal: controller.signal, cache: "no-store" })
        .then(r => { if (!r.ok) throw Error("Story unavailable"); return r.json(); })
        .then(v => { if (active && pending === controller) { setContent(parseContent(v)); updatedAt = Date.now(); } })
        .catch(() => {})
        .finally(() => {
          clearTimeout(timer);
          if (active && pending === controller) { pending = null; markReady(true); }
        });
    }
    function resume() {
      if (document.visibilityState === "visible" && !pending && Date.now() - updatedAt > 30_000) refresh();
    }
    refresh();
    window.addEventListener("website-story-published", refresh);
    document.addEventListener("visibilitychange", resume);
    return () => {
      active = false; pending?.abort();
      window.removeEventListener("website-story-published", refresh);
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);
  return (
    <StoryReady.Provider value={ready}>
      <Story.Provider value={content}>{children}</Story.Provider>
    </StoryReady.Provider>
  );
}
