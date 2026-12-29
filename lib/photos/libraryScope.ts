export const libraryScopes = ["", "public", "private", "missing", "pending", "bin"] as const;
export type LibraryScope = typeof libraryScopes[number];
type LibraryRecord = { status:string; visibility:string; created_at:string; updated_at:string; memory_date:string | null };
export function isInPhotoBin(photo: LibraryRecord): boolean {
  return photo.status === "pending" && photo.updated_at !== photo.created_at;
}
export function matchesLibraryScope(photo: LibraryRecord, scope: LibraryScope): boolean {
  if (scope === "bin") return isInPhotoBin(photo);
  if (isInPhotoBin(photo)) return false;
  if (scope === "") return true;
  if (scope === "pending") return photo.status === "pending";
  if (scope === "missing") return photo.status === "ready" && !photo.memory_date;
  return photo.status === "ready" && photo.visibility === scope;
}
