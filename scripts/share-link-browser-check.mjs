import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require=createRequire(import.meta.url);
const { chromium }=require("playwright-core");
const base=process.env.BASE_URL||"http://127.0.0.1:3003";
const live=base.startsWith("https:");
const browser=await chromium.launch({channel:"chrome",headless:true,args:["--mute-audio"]});
try {
  for(const [width,height,language] of [[320,568,"km"],[390,844,"en"],[568,320,"km"],[1240,844,"en"]]){
    const c=await browser.newContext({baseURL:base,viewport:{width,height},reducedMotion:"reduce",extraHTTPHeaders:{DNT:"1"},serviceWorkers:"block"});
    await c.addInitScript(language=>{
      Object.defineProperty(navigator,"doNotTrack",{value:"1"});
      if(window.top!==window)return;
      localStorage.setItem("language",language);sessionStorage.setItem("our-memories-welcome-seen","true");
      // Do not touch the device's actual clipboard.
      window.__copyMode="reject";
      Object.defineProperty(navigator,"clipboard",{value:{writeText:async value=>{
        if(window.__copyMode==="reject")throw new DOMException("Blocked","NotAllowedError");
        window.__copied=value;
      }},configurable:true});
    },language);
    await c.route("**/*",r=>{const q=r.request(),u=q.url();return (u.startsWith(base+"/")||(!live&&u.startsWith("http://127.0.0.1:45891/")))&&!u.includes("/api/analytics/visit")&&q.resourceType()!=="image"&&q.resourceType()!=="media"&&!/\/api\/music\/|\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u)?r.continue():r.abort()});
    const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
    await p.goto("/gallery");const album=p.locator('a[href^="/gallery/albums?slug="]').first();await album.waitFor({timeout:30000});
    const href=await album.getAttribute("href");
    await p.goto(href);
    await p.locator("[data-album-share]").click();
    const panel=p.locator("#album-share-panel"),input=panel.locator("input[readonly]"),button=panel.locator("[data-share-copy]");
    await input.waitFor();const exact=await input.inputValue();
    assert.equal(exact,new URL(href,base).href);
    assert(await panel.locator("svg title").textContent());
    await button.click(); await panel.locator("[data-share-status=manual]").waitFor();
    assert(await input.evaluate(e=>e===document.activeElement&&e.selectionStart===0&&e.selectionEnd===e.value.length));
    assert((await panel.locator("[data-share-status=manual]").textContent()).trim());
    await p.evaluate(()=>window.__copyMode="accept");
    await button.click();await panel.locator("[data-share-status=copied]").waitFor();
    assert.equal(await p.evaluate(()=>window.__copied),exact);
    await p.evaluate(()=>Object.defineProperty(navigator,"clipboard",{value:undefined,configurable:true}));
    await button.click();await panel.locator("[data-share-status=manual]").waitFor();
    assert(await input.evaluate(e=>e===document.activeElement&&e.selectionEnd===e.value.length));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.locator("[data-album-share]").click();
    assert.equal(await panel.isVisible(),false);
    await p.locator("[data-album-share]").click();
    await panel.locator("[data-share-status=idle]").waitFor({state:"attached"});
    assert.deepEqual(errors,[]);
    console.log("PASS QR, exact link, denied/missing clipboard fallback, retry success, reopen",width,height,language);
    await c.close();
  }
} finally {await browser.close();}
