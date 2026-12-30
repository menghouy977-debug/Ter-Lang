import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require=createRequire(import.meta.url);
const {chromium}=require("playwright-core");
const base=process.env.BASE_URL||"http://127.0.0.1:3003", live=base.startsWith("https:");
const picture='<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><rect width="480" height="320" fill="#b4929f"/></svg>';
const browser=await chromium.launch({channel:"chrome",headless:true,args:["--mute-audio"]});
try {
  for(const [width,height,language,failType] of [[390,844,"km","image"],[1240,844,"en","image"],[320,568,"en","ledger"],[568,320,"km","ledger"]]){
    const c=await browser.newContext({baseURL:base,viewport:{width,height},extraHTTPHeaders:{DNT:"1"},reducedMotion:"reduce",serviceWorkers:"block"});
    await c.addInitScript(lang=>{Object.defineProperty(navigator,"doNotTrack",{value:"1"});if(window.top!==window)return;localStorage.setItem("language",lang);sessionStorage.setItem("our-memories-welcome-seen","true")},language);
    let recover=false,failures=0,fresh=0,failedPath=null;
    await c.route("**/*",r=>{
      const q=r.request(),u=q.url();
      if(u.includes("/api/analytics/visit")||q.resourceType()==="media"||/\/api\/music\/|\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u))return r.abort();
      if(u===base+"/api/gallery/photos?offset=0"||u===base+"/api/gallery/albums"){
        if(recover)fresh++;
        if(!recover&&failType==="ledger"){failures++;return r.fulfill({status:503,body:"temporary fixture failure"});}
      }
      if(q.resourceType()==="image"){
        if(u.startsWith(base+"/api/gallery/photos/")&&u.includes("thumb=1")&&!recover&&failType==="image"){
          failures++;failedPath=new URL(u).pathname;return r.fulfill({status:503,body:"temporary fixture failure"});
        }
        return r.fulfill({status:200,contentType:"image/svg+xml",body:picture});
      }
      return (u.startsWith(base+"/")||(!live&&u.startsWith("http://127.0.0.1:45891/")))?r.continue():r.abort();
    });
    const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
    await p.goto("/");
    const sec=p.locator("#daily-memory");await sec.waitFor();await sec.scrollIntoViewIfNeeded();
    await p.locator("#daily-memory[data-state=error]").waitFor({timeout:30000});
    const today=await sec.getAttribute("data-memory-day"),mode=await sec.getAttribute("data-memory-mode");
    assert(failures>0);assert.equal(await sec.locator("h3").count(),0);
    const retry=sec.locator("[data-gallery-retry=daily-memory]");await retry.waitFor();
    recover=true;await retry.click();
    await p.locator("#daily-memory[data-state=ready]").waitFor({timeout:30000});
    await p.waitForFunction(()=>{const img=document.querySelector("#daily-memory img");return img?.complete&&img.naturalWidth>0});
    assert(fresh>=2,"Retry must re-check both public gallery lists");
    assert.equal(await sec.getAttribute("data-memory-day"),today);
    if(failType==="image"){
      assert.equal(await sec.getAttribute("data-memory-mode"),mode);
      assert.equal(await sec.locator("img").evaluate(e=>new URL(e.src).pathname),failedPath);
      assert.equal(await sec.locator("img").evaluate(e=>new URL(e.src).searchParams.get("retry")),"1");
    }
    assert.equal(await retry.count(),0);
    const button=sec.locator("button.daily-memory-primary");
    await button.click();const box=p.locator("[role=dialog]");await box.waitFor();
    await p.keyboard.press("Escape");await box.waitFor({state:"hidden"});
    assert(await button.evaluate(e=>document.activeElement===e));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.deepEqual(errors,[]);
    console.log("PASS daily memory "+failType+" retry, eligibility refresh, viewer and focus",width,height,language);
    await c.close();
  }
} finally {await browser.close();}
