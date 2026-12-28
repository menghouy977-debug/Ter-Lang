import test from "node:test";
import assert from "node:assert/strict";
import {
  rememberGalleryDeparture,
  markGalleryReturn,
  getGalleryReturn,
  finishGalleryReturn,
  findGalleryReturnY,
} from "../app/components/galleryScroll.ts";

test("gallery return restores the clicked card's viewport offset and search query", () => {
  class LinkElement {
    constructor(href, top) { this.href = href; this.top = top; }
    closest() { return this; }
    getBoundingClientRect() { return { top: this.top }; }
  }
  const origin = "https://example.test";
  const link = new LinkElement(origin + "/gallery/albums?slug=trips", 180);
  const state = { __NA: true, custom: "keep" };
  const location = { origin, pathname: "/gallery", search: "" };
  const history = {
    state,
    replaceState(next) { this.state = next; },
  };
  globalThis.Element = LinkElement;
  globalThis.window = { location, history, scrollY: 2710 };
  const event = { target: link, button: 0, defaultPrevented: false };

  rememberGalleryDeparture({ ...event, ctrlKey: true }, "no");
  assert.deepEqual(history.state, state);
  rememberGalleryDeparture(event, "trip");
  assert.equal(history.state.custom, "keep");
  const backEntryState = history.state;
  const entryPosition = getGalleryReturn();
  assert.equal(entryPosition.query, "trip");
  assert.equal(entryPosition.y, 2710);
  assert.equal(entryPosition.offset, 180);

  // The gallery layout has changed since leaving. Keep the same album card at
  // 180px from the viewport top rather than blindly restoring old pixels.
  window.scrollY = 100;
  link.top = 3100;
  const main = { querySelectorAll: () => [link] };
  assert.equal(findGalleryReturnY(main, entryPosition), 3020);

  // Explicit Back to gallery has its own new history entry, but uses the same
  // saved card and search query. Unrelated navigation won't inherit the marker.
  location.pathname = "/gallery/albums";
  location.search = "?slug=trips";
  history.state = { __NA: true };
  markGalleryReturn(event);
  assert.equal(getGalleryReturn(), entryPosition);
  finishGalleryReturn(entryPosition);
  assert.equal(getGalleryReturn(), null);

  // Browser Back restores the original history entry instead.
  location.pathname = "/gallery";
  location.search = "";
  history.state = backEntryState;
  assert.equal(getGalleryReturn(), entryPosition);
  delete globalThis.Element;
  delete globalThis.window;
});
