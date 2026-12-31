// Real browser regression: blocked storage and read-only storage must not blank the page.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const base = process.env.BASE_URL || "http://127.0.0.1:3003";
const fixture = "http://127.0.0.1:45891";
const browser = await chromium.launch({channel:"chrome",headless:true,args:["--mute-audio"]});
try {
  for (const [width,height,mode] of [[390,800,"blocked"],[1240,800,"blocked"],[390,800,"readonly"],[1240,800,"normal"]]) {
    const c = await browser.newContext({baseURL:base,viewport:{width,height},extraHTTPHeaders:{DNT:"1"},reducedMotion:"reduce",serviceWorkers:"block"});
    await c.addInitScript(mode=>{
      Object.defineProperty(navigator,"doNotTrack",{value:"1"});
      if(window.top!==window)return;
      if(mode==="blocked")for(const k of ["localStorage","sessionStorage"])Object.defineProperty(window,k,{get(){throw new DOMException("Storage denied","SecurityError")}});
      if(mode==="readonly")Storage.prototype.setItem=function(){throw new DOMException("Storage denied","QuotaExceededError")};
    },mode);
    await c.route("**/*",r=>{
      const q=r.request(),u=q.url();
      if(u.includes("/api/analytics/visit")||q.resourceType()==="media"||/\/api\/music\/|\/music\/|\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u))return r.abort();
      if(q.resourceType()==="image")return r.fulfill({status:200,contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><rect width="480" height="320" fill="#b4929f"/></svg>'});
      return u.startsWith(base+"/")||(!base.startsWith("https:")&&u.startsWith(fixture+"/"))?r.continue():r.abort();
    });
    const p=await c.newPage(),errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    await p.goto("/");
    const welcome=p.locator('[aria-labelledby="welcome-title"]');
    await welcome.waitFor();
    await welcome.locator("button").click();
    await welcome.waitFor({state:"hidden"});
    await p.getByRole("button",{name:"EN",exact:true}).click();
    await p.locator('html[lang="en"]').waitFor();
    await p.locator(".theme-toggle").click();
    await p.locator('html[data-theme="light"]').waitFor();
    await p.locator(".festival-theme-trigger").click();
    const panel=p.locator("#festival-theme-settings");
    await panel.locator("[data-weekday-choice=weekday-friday]").click();
    await p.locator("html[data-weekday-theme=weekday-friday][data-festival-mode=manual]").waitFor();
    await panel.locator("select").selectOption("light");
    await p.locator("html[data-weekday-motion=light]").waitFor();
    await panel.locator("button").first().click();
    await panel.waitFor({state:"detached"});
    if(width<1200)await p.locator("#menu-trigger").click();
    await p.locator('a[href="/gallery"]:visible').first().click();
    await p.waitForURL("**/gallery");
    await p.locator('html[lang="en"][data-theme="light"][data-weekday-motion="light"]').waitFor();
    const compact=p.locator("[data-gallery-density-choice=compact]");
    if(await compact.count()) {
      await compact.click();
      await p.locator('[data-gallery-density-choice=compact][aria-pressed=true]').waitFor();
    } else if(!base.startsWith("https:")) throw new Error("Fixture is missing density choice");
    if(!base.startsWith("https:")){
      // Open synthetic fixture album through in-app navigation. A favorite should
      // stay selected even when reading stored data works but writing does not.
      const album=p.locator('a[href*="slug=trips"]').first();
      await album.click();
      await p.waitForURL("**/gallery/albums?slug=trips");
      const favorite=p.locator("[data-album-favorite-toggle]").first();
      await favorite.waitFor();
      await favorite.click();
      assert.equal(await favorite.getAttribute("aria-pressed"),"true");
      await favorite.click();
      assert.equal(await favorite.getAttribute("aria-pressed"),"false");
    }
    await p.locator(".story-brand").click();
    await p.waitForURL(base+"/");
    await p.locator('html[lang="en"][data-theme="light"][data-weekday-motion="light"]').waitFor();
    assert.equal(await welcome.count(),0);
    if(mode==="normal"){
      await p.reload();
      await p.locator('html[lang="en"][data-theme="light"][data-weekday-motion="light"]').waitFor();
      assert.equal(await welcome.count(),0);
    }
    assert.deepEqual(errors,[]);
    console.log("PASS",mode,width,height,"welcome, language, theme, animation, navigation and preferences");
    await c.close();
  }
} finally {await browser.close();}
