import { publishFile } from "../activity";
import { readFileData } from "../privateData";
import { starterEvents, validateEvents, type GalleryEvent } from "./events";
const file = "gallery-events.json";
export async function readEvents() {
  return validateEvents(await readFileData(file, starterEvents()));
}
export async function writeEvents(events: GalleryEvent[]) {
  await publishFile(file, events, starterEvents(), "Gallery events");
}
