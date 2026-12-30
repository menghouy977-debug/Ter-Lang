import test from "node:test";
import assert from "node:assert/strict";
import { prefetchPhotoDetail } from "../app/components/galleryPrefetch.ts";

test("stalled speculative loads release all three slots and ignore late callbacks", t => {
  t.mock.timers.enable({apis:["setTimeout","Date"]});
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis,"window");
  const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis,"document");
  const navigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis,"navigator");
  const images = [];
  class MockImage {
    constructor(){images.push(this)} removeAttribute(name){assert.equal(name,"src");this.src=undefined}
  }
  const src = n => "/api/gallery/photos/00000000-0000-4000-8000-"+String(n).padStart(12,"0")+"/image";
  try {
    Object.defineProperty(globalThis,"window",{configurable:true,value:{Image:MockImage}});
    Object.defineProperty(globalThis,"document",{configurable:true,value:{visibilityState:"visible"}});
    Object.defineProperty(globalThis,"navigator",{configurable:true,value:{connection:{effectiveType:"4g"}}});
    for(let i=1;i<=4;i++) prefetchPhotoDetail(src(i));
    assert.equal(images.length,3);
    const oldLoad=images[0].onload;
    t.mock.timers.tick(8100);
    prefetchPhotoDetail(src(4));
    prefetchPhotoDetail(src(5));
    prefetchPhotoDetail(src(6));
    oldLoad();
    prefetchPhotoDetail(src(7));
    assert.equal(images.length,6);
    images[3].onerror();
    prefetchPhotoDetail(src(7));
    assert.equal(images.length,7);
    for(const item of images.slice(4)) item.onload?.();
    navigator.connection.saveData=true;
    prefetchPhotoDetail(src(8));assert.equal(images.length,7);
    navigator.connection.saveData=false;navigator.connection.effectiveType="2g";
    prefetchPhotoDetail(src(8));assert.equal(images.length,7);
    navigator.connection.effectiveType="4g";document.visibilityState="hidden";
    prefetchPhotoDetail(src(8));assert.equal(images.length,7);
  } finally {
    for(const [key,descriptor] of [["window",windowDescriptor],["document",documentDescriptor],["navigator",navigatorDescriptor]]) {
      if(descriptor) Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
    }
    t.mock.timers.reset();
  }
});
