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
    const controller = new AbortController();
    let active = true;
    const timer = setTimeout(() => controller.abort(), 8000);
    fetch("/api/story", { signal: controller.signal })
      .then((r) => r.json())
      .then((v) => setContent(parseContent(v)))
      .catch(() => {})
      .finally(() => {
        clearTimeout(timer);
        if (active) markReady(true);
      });
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);
  return (
    <StoryReady.Provider value={ready}>
      <Story.Provider value={content}>{children}</Story.Provider>
    </StoryReady.Provider>
  );
}
