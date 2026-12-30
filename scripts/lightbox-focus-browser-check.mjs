// Local synthetic fixture only. All image data replaced with a generated geometric placeholder; no media or analytics.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const load=createRequire(import.meta.url),{chromium}=load("playwright-core");
const base="http://127.0.0.1:3003",fixture="http://127.0.0.1:45891";
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="#73596d"/><circle cx="320" cy="240" r="120" fill="#eecead"/></svg>';
async function makeContext(b,width,height,lang){
 const c=await b.newContext({baseURL:base,viewport:{width,height},reducedMotion:"reduce",hasTouch:width<700,extraHTTPHeaders:{DNT:"1"}});
 await c.addInitScript(language=>{if(window.top!==window)return;Object.defineProperty(navigator,"doNotTrack",{value:"1"});localStorage.setItem("language",language);sessionStorage.setItem("our-memories-welcome-seen","true");localStorage.setItem("our-memories-favorites","/api/gallery/photos/00000000-0000-4000-8000-000000000002/image")},lang);
 await c.route("**/*",r=>{const q=r.request(),u=q.url();if(q.resourceType()==="media"||/\/api\/analytics\/visit|\/api\/music\/|\/music\/|\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u))return r.abort();if(q.resourceType()==="image")return r.fulfill({status:200,contentType:"image/svg+xml",body:svg});return u.startsWith(base+"/")||u.startsWith(fixture+"/")?r.continue():r.abort()});
 return c;
}
async function open(p,trigger,keyboard=true){
 await trigger.waitFor();await trigger.scrollIntoViewIfNeeded();await trigger.focus();
 await trigger.evaluate(e=>e.addEventListener("click",()=>{window.__viewerOpenScroll=scrollY},{capture:true,once:true}));
 if(keyboard)await trigger.press("Enter");else await trigger.click();
 const dialog=p.locator("[role=dialog]");await dialog.waitFor();
 await p.waitForFunction(()=>document.querySelector("[role=dialog]")?.contains(document.activeElement));
 const scroll=await p.evaluate(()=>window.__viewerOpenScroll);assert(Number.isFinite(scroll));return {dialog,scroll};
}
async function close(p,trigger,dialog,scroll,useButton=false){
 if(useButton)await dialog.locator("button").first().click();else await p.keyboard.press("Escape");
 await dialog.waitFor({state:"hidden"});
 await p.waitForFunction(e=>document.activeElement===e,await trigger.elementHandle(),{timeout:2500});
 const restored=await p.evaluate(()=>({y:scrollY,max:document.documentElement.scrollHeight-innerHeight}));assert(Math.abs(restored.y-scroll)<=2,"closing viewer moved scroll from "+scroll+" to "+JSON.stringify(restored));
}
(async()=>{const b=await chromium.launch({channel:"chrome",headless:true,args:["--mute-audio"]});try{
 for(const [width,height,lang] of [[320,568,"km"],[320,568,"en"],[390,760,"km"],[640,360,"en"],[568,320,"km"],[1240,820,"en"]]){
  const c=await makeContext(b,width,height,lang),p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
  await p.goto("/gallery/albums?slug=trips",{waitUntil:"domcontentloaded"});
  const trigger=p.locator("[data-album-photo]").first().locator("button").first();
  const {dialog,scroll}=await open(p,trigger);
  await dialog.locator("[data-lightbox-detail=ready]").waitFor();
  const geometry=await dialog.evaluate(e=>{const toolbar=e.querySelector("button[aria-pressed]")?.parentElement,stage=e.querySelector(".lightbox-stage"),strip=e.querySelector(".lightbox-filmstrip");const r=x=>{const b=x.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height}};return {toolbar:r(toolbar),stage:r(stage),strip:r(strip)}});
  assert(geometry.toolbar.bottom<=geometry.stage.top+2&&geometry.stage.bottom<=geometry.strip.top+2,"overlapping viewer controls "+JSON.stringify(geometry));
  assert(geometry.toolbar.right<=width&&geometry.stage.right<=width&&geometry.stage.left>=0,"viewer clipped");
  await p.keyboard.press("Shift+Tab");assert(await dialog.evaluate(e=>e.contains(document.activeElement)));
  await p.keyboard.press("End");assert((await dialog.locator("[data-photo-position]").textContent()).includes("2 / 2"));
  await p.keyboard.press("ArrowRight");assert((await dialog.locator("[data-photo-position]").textContent()).includes("1 / 2"));
  await close(p,trigger,dialog,scroll,width===390);
  assert.deepEqual(errors,[]);console.log("PASS album focus, scroll, navigation and landscape geometry",width,height,lang);await c.close();
 }
 const c=await makeContext(b,390,760,"en"),p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
 async function verify(trigger,name){const {dialog,scroll}=await open(p,trigger,false);await close(p,trigger,dialog,scroll,true);console.log("PASS explicit opener and return focus:",name);}
 await p.goto("/gallery/albums?slug=trips",{waitUntil:"domcontentloaded"});await verify(p.locator("[data-album-play]"),"album slideshow");
 await p.goto("/gallery/trip",{waitUntil:"domcontentloaded"});await verify(p.locator('button[aria-label^="Open photo"]').first(),"category collection");
 await p.goto("/gallery",{waitUntil:"domcontentloaded"});await p.locator("[data-favorites-expand]").click();await verify(p.locator("[data-favorite-open]").first(),"favorites");
 await verify(p.locator("[data-gallery-card=photo] button").first(),"standalone memories");
 await p.locator("[data-memory-calendar] summary").click();await verify(p.locator("[data-calendar-recap]"),"year recap");
 await p.goto("/",{waitUntil:"domcontentloaded"});await p.locator("#daily-memory").scrollIntoViewIfNeeded();await verify(p.locator("button.daily-memory-photo"),"daily memory photo");await verify(p.locator(".daily-memory-primary"),"daily memory button");
 assert.deepEqual(errors,[]);await c.close();
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
