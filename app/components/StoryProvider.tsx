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

export const Story = createContext(original);
export function useStory() {
  const data = useContext(Story);
  const { language } = useLanguage();
  return {
    ...data[language],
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
  const [content, setContent] = useState(original);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/story", { signal: controller.signal })
      .then((r) => r.json())
      .then((v) => setContent(parseContent(v)))
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return <Story.Provider value={content}>{children}</Story.Provider>;
}
