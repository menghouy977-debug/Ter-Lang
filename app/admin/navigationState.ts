export const dashboardPanels = ["overview", "albums", "journey", "calendar", "library", "activity"] as const;
export type DashboardPanel = typeof dashboardPanels[number];
export function dashboardPanelFromHash(hash: string): DashboardPanel {
  const value = hash.replace(/^#/, "");
  return dashboardPanels.includes(value as DashboardPanel) ? value as DashboardPanel : "overview";
}
export function photoViewFromHash(hash: string): "upload" | "manage" {
  return hash === "#manage" || hash === "#dates" ? "manage" : "upload";
}
// Native history changes are supported by Next and do not need a server reload.
export function pushAdminHash(hash: string) {
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export const editorSections = ["editor-sections", "editor-profile", "website-features", "visitor-copy", "editor-story", "editor-portrait", "editor-dates", "editor-layout", "editor-themes"] as const;
export type EditorSection = typeof editorSections[number];
export function editorSectionFromHash(hash: string): EditorSection | null {
  const section = hash.replace(/^#/, "");
  return editorSections.includes(section as EditorSection) ? section as EditorSection : null;
}

export type PhotoUploadExitReason = "uploading" | "unfinished" | null;
export function photoUploadExitReason(uploading: boolean, statuses: readonly string[]): PhotoUploadExitReason {
  if (uploading || statuses.includes("uploading")) return "uploading";
  return statuses.some(status => status !== "complete") ? "unfinished" : null;
}

// Never silently pick an unrelated album when multiple destinations are available.
export function resolveUploadBatchAlbum(selectedId: string, albumIds: readonly string[]): string {
  if (albumIds.includes(selectedId)) return selectedId;
  return albumIds.length === 1 ? albumIds[0] : "";
}
