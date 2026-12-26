import "server-only";
import { createHash } from "node:crypto";
import { readFileData, writeFileData } from "./privateData";
export type Entry = {
  id: string;
  at: string;
  action: string;
  albumOrder?: string[];
  file?: string;
  before?: unknown;
  version?: string;
  dates?: { ids: string[]; date: string };
};
export const version = (value: unknown) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
export const history = () => readFileData<Entry[]>("activity.json", []);
export async function logChange(
  action: string,
  change: Partial<
    Pick<Entry, "albumOrder" | "file" | "before" | "version" | "dates">
  > = {},
  remove?: string,
) {
  try {
    const list = (await history()).filter((e) => e.id !== remove);
    list.unshift({
      id: crypto.randomUUID(),
      at: new Date().toISOString(),
      action,
      ...change,
    });
    list.splice(40);
    while (list.length > 1 && Buffer.byteLength(JSON.stringify(list)) > 250000)
      list.pop();
    await writeFileData("activity.json", list);
  } catch {
    console.error("Could not record admin activity");
  }
}
export async function publishFile(
  file: string,
  value: unknown,
  initial: unknown,
  action: string,
) {
  const before = await readFileData(file, initial);
  if (version(before) === version(value)) return;
  await writeFileData(file, value);
  await logChange(action, { file, before, version: version(value) });
}
