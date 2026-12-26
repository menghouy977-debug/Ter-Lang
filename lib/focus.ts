import "server-only";
import { readFileData } from "./privateData";
export async function focusPoints() {
  return readFileData<Record<string, [number, number]>>("focus.json", {}).catch(
    () => ({}) as Record<string, [number, number]>,
  );
}
