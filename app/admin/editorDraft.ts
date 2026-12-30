import type { Content } from "../../lib/site";
import type { EditorSection } from "./navigationState";

export function sameEditorValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

// Feature controls and the admin profile have separate save actions.
export function changedStorySections(saved: Content, draft: Content): EditorSection[] {
  const groups: [EditorSection, (keyof Content)[]][] = [
    ["visitor-copy", ["visitorCopy"]],
    ["editor-story", ["en", "km"]],
    ["editor-portrait", ["portrait"]],
    ["editor-dates", ["engagement", "wedding", "birthdays"]],
    ["editor-layout", ["sections", "music", "uploads"]],
    ["editor-themes", ["decor"]],
  ];
  return groups.filter(([, keys]) => keys.some(key => !sameEditorValue(saved[key], draft[key]))).map(([section]) => section);
}
