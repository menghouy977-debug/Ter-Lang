// Local loopback preview only by default. opt-in live verification blocks analytics and all external frames/media.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const load=createRequire(import.meta.url),{chromium}=load("playwright-core");
const base=process.env.CONTACT_MAP_LIVE==="1"?"https://photo-engage.vercel.app":"http://127.0.0.1:3003";
const fixture="http://127.0.0.1:45891";
const routes=["/about-us","/contact"];
(async()=>{const browser=await chromium.launch({channel:"chrome",headless:true,args:["--mute-audio"]});try{
 for(const [width,lang] of [[320,"km"],[320,"en"],[360,"en"],[390,"km"],[1240,"en"]]){
  const context=await browser.newContext({viewport:{width,height:800},hasTouch:width<600,reducedMotion:"reduce",extraHTTPHeaders:{DNT:"1"}});
  await context.addInitScript(language=>{if(window.top!==window)return;Object.defineProperty(navigator,"doNotTrack",{value:"1"});localStorage.setItem("language",language);sessionStorage.setItem("our-memories-welcome-seen","true")},lang);
  let blocked=0;
  await context.route("**/*",r=>{const q=r.request(),u=q.url();if(u.includes("/api/analytics/visit")){blocked++;return r.abort()}
    if(q.resourceType()==="media"||/\/api\/music\/|\/music\/|\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u))return r.abort();
    return u.startsWith(base+"/")||(base.startsWith("http://127.")&&u.startsWith(fixture+"/"))?r.continue():r.abort();
  });
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
  for(const path of routes){
   const response=await page.goto(base+path,{waitUntil:"domcontentloaded",timeout:20000});assert.equal(response.status(),200);
   const frame=page.locator("section[aria-labelledby=map-heading] iframe");
   await frame.waitFor();await page.waitForFunction(lang=>document.documentElement.lang===lang,lang);
   await page.locator("section[aria-labelledby=map-heading]").scrollIntoViewIfNeeded();
   const box=await frame.evaluate(e=>{const outer=e.parentElement.getBoundingClientRect(),section=e.closest("section").getBoundingClientRect(),inner=e.getBoundingClientRect();return {outerWidth:outer.width,sectionWidth:section.width,left:outer.left,right:outer.right,sectionLeft:section.left,sectionRight:section.right,height:outer.height,innerLeft:inner.left,innerRight:inner.right,documentWidth:document.documentElement.scrollWidth,viewport:innerWidth}});
   assert(box.outerWidth<=box.sectionWidth+1,"map wider than contact section "+JSON.stringify(box));
   assert(box.left>=box.sectionLeft-1&&box.right<=box.sectionRight+1,"map outside section "+JSON.stringify(box));
   assert(box.right<=box.viewport+1&&box.innerRight<=box.viewport+1&&box.innerLeft>=0,"map clipped by viewport "+JSON.stringify(box));
   assert(box.height>=255,"usable map height");
   assert(box.documentWidth<=width+1,"page overflow");
   assert.equal(new URL(await frame.getAttribute("src")).searchParams.get("hl"),lang);
   assert.equal(await frame.getAttribute("loading"),"lazy");
   assert.equal(await page.locator("section[aria-labelledby=map-heading] a[target=_blank]").count(),1);
   assert.deepEqual(errors,[]);console.log("PASS",path,width,lang,"map",Math.round(box.outerWidth),"x",Math.round(box.height));
  }
  assert.equal(blocked,0);await context.close();
 }
}finally{await browser.close()}})().catch(error=>{console.error(error);process.exitCode=1});
