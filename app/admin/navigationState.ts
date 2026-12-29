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
