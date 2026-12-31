import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium }=createRequire(import.meta.url)("playwright-core");
const base=process.env.BASE_URL||"http://127.0.0.1:3003", live=base.startsWith("https:");
const b=await chromium.launch({channel:"chrome",headless:true,args:["--mute-audio"]});
try {
 for(const [width,height,language,theme] of [[320,640,"km","light"],[390,844,"en","dark"],[1240,800,"en","dark"]]){
  const c=await b.newContext({baseURL:base,viewport:{width,height},timezoneId:"Asia/Phnom_Penh",hasTouch:width<500,extraHTTPHeaders:{DNT:"1"},serviceWorkers:"block"});
  await c.addInitScript(({language,theme})=>{Object.defineProperty(navigator,"doNotTrack",{value:"1"});if(window.top!==window)return;localStorage.setItem("language",language);localStorage.setItem("our-memories-theme",theme);localStorage.setItem("memories-motion","full");sessionStorage.setItem("our-memories-welcome-seen","true")},{language,theme});
  await c.route("**/*",r=>{const q=r.request(),u=q.url();if(u.includes("/api/analytics/visit")||q.resourceType()==="media"||/\/api\/music\/|\/music\/|\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u))return r.abort();if(q.resourceType()==="image")return r.fulfill({status:200,contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#d6b8a4"/><stop offset="1" stop-color="#6a7b68"/></linearGradient></defs><rect width="600" height="800" fill="url(#g)"/><path d="M0 600L200 400 380 550 600 250V800H0Z" fill="#33493f" opacity=".55"/></svg>'});return u.startsWith(base+"/")||(!live&&u.startsWith("http://127.0.0.1:45891/"))?r.continue():r.abort()});
  const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
  await p.goto("/");
  const panel=p.locator("#festival-theme-settings"),trigger=p.locator(".festival-theme-trigger");
  async function choose(day){await trigger.click();await panel.locator("[data-weekday-choice=weekday-"+day+"]").click();await panel.locator("button").first().click();await p.locator("html[data-weekday-theme=weekday-"+day+"]").waitFor();}
  await choose("thursday");await p.locator('[data-cinematic-art="conservatory"]').waitFor();
  const root=p.locator("html"),scene=p.locator('[data-weekday-scene="conservatory"]');
  await p.waitForFunction(()=>document.querySelector('[data-weekday-scene="conservatory"]')?.getAnimations({subtree:true}).filter(a=>a.playState==="running").length>=4);
  assert.equal(await root.evaluate(e=>getComputedStyle(e).getPropertyValue("--weekday-paper").trim()),"#142b24");
  assert.equal(await scene.locator('[data-mobile-anchor="conservatory"]').count(),1);
  assert.equal(await p.locator('[data-motion-layer="lantern"]').count(),0);
  await trigger.click();
  const thursday=panel.locator('[data-weekday-choice="weekday-thursday"]');
  assert((await thursday.textContent()).includes(language==="en"?"Emerald Conservatory":"សួនមរកត"));
  await panel.locator("button").first().click();
  if(process.env.PREVIEW_DIR&&!live)await p.screenshot({path:process.env.PREVIEW_DIR+"/thursday-"+width+".png"});
  const cdp=await c.newCDPSession(p);await cdp.send("Emulation.setCPUThrottlingRate",{rate:width<500?4:2});
  const scroll=await p.evaluate(async()=>{const frames=[];let last=performance.now(),n=0;return new Promise(resolve=>{function tick(t){frames.push(t-last);last=t;scrollBy({top:21,behavior:"instant"});if(++n<75)requestAnimationFrame(tick);else resolve({avg:frames.slice(4).reduce((a,b)=>a+b,0)/(frames.length-4),y:scrollY,remaining:document.documentElement.scrollWidth-innerWidth})}requestAnimationFrame(tick)})});
  console.log("SCROLL",width,JSON.stringify(scroll));assert(scroll.y>200&&scroll.remaining<=1&&scroll.avg<45);
  await p.locator("[data-owner-credit]").scrollIntoViewIfNeeded();assert(await p.locator("[data-weekday-atmosphere] i").first().evaluate(e=>getComputedStyle(e).backgroundImage.includes("data:image/svg+xml")));
  await p.goto("/gallery");await p.locator('main[data-weekday-page]').waitFor();assert.equal(await root.getAttribute("data-weekday-theme"),"weekday-thursday");assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await cdp.send("Emulation.setCPUThrottlingRate",{rate:1});await p.goto("/");
  await choose("thursday");await trigger.click();await panel.locator("select").selectOption("light");await panel.locator("button").first().click();await root.locator("xpath=.").waitFor();
  await p.locator('html[data-weekday-motion="light"]').waitFor();
  await p.emulateMedia({reducedMotion:"reduce"});assert.equal(await scene.evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==="running").length),0);
  for(const [day,kind] of [["monday","sunrise"],["tuesday","petals"],["wednesday","aurora"],["friday","cosmos"],["saturday","sunset"],["sunday","pearls"]]){await choose(day);await p.locator('[data-cinematic-art="'+kind+'"]').waitFor();}
  await choose("thursday");await trigger.click();await panel.locator("fieldset").first().locator("button").nth(1).click();await panel.locator("button").first().click();await p.locator('[data-weekday-scene]').waitFor({state:"detached"});
  assert.deepEqual(errors,[]);console.log("PASS",width,language,theme,"new Thursday art, scroll, gallery, motion, six unchanged scene IDs, original mode");
  await c.close();
 }
}finally{await b.close();}
