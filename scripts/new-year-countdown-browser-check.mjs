// Local synthetic Supabase fixture (45891) and compiled website (3003) only.
import fs from "node:fs";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const loadFromLocal=createRequire(import.meta.url),{chromium}=loadFromLocal("playwright-core");
const base="http://127.0.0.1:3003",fixture="http://127.0.0.1:45891",out=process.env.COUNTDOWN_SCREENSHOTS;
const owner=fs.readFileSync("lib/supabase/constants.ts","utf8").match(/[a-f0-9-]{36}/)[0],enc=o=>Buffer.from(JSON.stringify(o)).toString("base64url");
async function session(ctx){
 const now=Math.floor(Date.now()/1000),access_token=enc({alg:"HS256",typ:"JWT"})+"."+enc({sub:owner,aud:"authenticated",role:"authenticated",exp:now+3600,iat:now})+"."+Buffer.from("fixture-signature").toString("base64url");
 await ctx.addCookies([{name:"sb-127-auth-token",value:"base64-"+enc({access_token,refresh_token:"fixture-refresh",token_type:"bearer",expires_in:3600,expires_at:now+3600,user:{id:owner,email:"fixture@example.invalid",aud:"authenticated",role:"authenticated",user_metadata:{display_name:"Local admin"},app_metadata:{provider:"email"},created_at:"2026-01-01T00:00:00Z"}}),url:base}]);
}
async function context(b,w,lang,tz,reduced){
 const c=await b.newContext({baseURL:base,viewport:{width:w,height:820},timezoneId:tz,hasTouch:w<600,reducedMotion:reduced,extraHTTPHeaders:{DNT:"1"}});
 await c.route("**/*",r=>{const q=r.request(),u=q.url();return q.resourceType()!=="media"&&!/\/api\/analytics\/visit|\/api\/music\/|\/music\/|\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u)&&(u.startsWith(base+"/")||u.startsWith(fixture+"/"))?r.continue():r.abort()});
 await c.addInitScript(l=>{Object.defineProperty(navigator,"doNotTrack",{value:"1"});localStorage.setItem("language",l);sessionStorage.setItem("our-memories-welcome-seen","true")},lang);
 return c;
}
const story=async c=>(await (await c.request.get("/api/story")).json());
(async()=>{const b=await chromium.launch({channel:"chrome",headless:true,args:["--mute-audio"]});try{
 const admin=await context(b,390,"en","Asia/Phnom_Penh","reduce");await session(admin);
 const a=await admin.newPage();const baseStory=await story(admin);
 await a.goto("/admin/editor#website-features",{waitUntil:"domcontentloaded"});
 const feature=a.locator("#website-features:visible"),toggle=feature.locator('[data-feature-key="newYearCountdown"]:visible'),bar=feature.locator("[data-feature-save-status]"),save=bar.locator(".admin-feature-primary");
 await toggle.waitFor();assert.equal(await toggle.getAttribute("aria-checked"),"true");
 const personal=feature.locator("[data-new-year-greeting-editor]");
 await personal.locator("summary").click();
 const english="A new chapter together. May every day bring another memory.";
 const khmer="ឆ្នាំថ្មី សូមឱ្យយើងមានអនុស្សាវរីយ៍ថ្មីៗ។";
 await personal.locator('[data-new-year-greeting="en"]').fill(english);
 await personal.locator('[data-new-year-greeting="km"]').fill(khmer);
 const preview=personal.locator("[data-new-year-preview]");
 for(const [lang,message] of [["en",english],["km",khmer]]){
  await personal.locator('[data-new-year-preview-language="'+lang+'"]').click();
  await preview.waitFor();assert.equal(await preview.locator("[data-new-year-message]").textContent(),message);
  assert.equal(await preview.locator("a").count(),0);
  assert(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"admin preview overflow");
  await preview.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
  assert(await preview.evaluate(e=>{const r=e.getBoundingClientRect(),at=document.elementFromPoint((r.left+r.right)/2,r.bottom-12);return e.contains(at)}),"preview bottom must be visible above sticky save bar");
  if(out)await preview.screenshot({path:out+"/greeting-preview-"+lang+".png"});
 }
 assert.deepEqual(await story(admin),baseStory,"preview must not publish");
 await save.click();await feature.locator('[data-feature-save-status="saved"]').waitFor();
 const personalized=await story(admin);assert.deepEqual(personalized,{...baseStory,features:{...baseStory.features,newYearGreetingEn:english,newYearGreetingKm:khmer}});
 for(const [w,lang,message] of [[320,"km",khmer],[1240,"en",english]]){
   const c=await context(b,w,lang,"UTC","reduce");const p=await c.newPage();
   await p.clock.install({time:new Date("2026-12-31T15:59:00Z")});await p.goto("/",{waitUntil:"domcontentloaded"});
   const countdown=p.locator('[data-new-year-phase="countdown"]');await countdown.waitFor();assert.notEqual(await countdown.locator("[data-new-year-message]").textContent(),message);
   await p.clock.pauseAt(new Date("2026-12-31T16:59:59Z"));await p.clock.runFor(1500);
   const celebration=p.locator('[data-new-year-phase="celebration"]');await celebration.waitFor();assert.equal(await celebration.locator("[data-new-year-message]").textContent(),message);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"visitor greeting overflow");
   await c.close();
 }
 await personal.locator('[data-new-year-greeting="en"]').fill("");
 await personal.locator('[data-new-year-greeting="km"]').fill("");
 await save.click();await feature.locator('[data-feature-save-status="saved"]').waitFor();assert.deepEqual(await story(admin),baseStory);
 console.log("PASS bilingual live preview and isolated save, countdown unchanged, custom message at Cambodia midnight, clearing restores defaults.");
 await toggle.click();assert.equal(await bar.getAttribute("data-feature-dirty"),"true");
 await save.click();await feature.locator('[data-feature-save-status="saved"]').waitFor();
 const off=await story(admin);assert.equal(off.features.newYearCountdown,false);assert.deepEqual({...off,features:baseStory.features},baseStory);
 assert.deepEqual(off.features,{...baseStory.features,newYearCountdown:false});
 const hidden=await context(b,390,"en","UTC","reduce");const h=await hidden.newPage();await h.clock.install({time:new Date("2026-12-31T15:40:00Z")});await h.goto("/",{waitUntil:"domcontentloaded"});await h.locator("html[data-weekday-theme]").waitFor();await h.waitForTimeout(500);assert.equal(await h.locator("[data-new-year-phase]:visible").count(),0);await hidden.close();
 await toggle.click();await save.click();await feature.locator('[data-feature-save-status="saved"]').waitFor();assert.deepEqual(await story(admin),baseStory);await admin.close();
 console.log("PASS real admin switch hides/re-enables countdown, save preserves other content and settings.");
 for(const [w,lang,tz,reduced] of [[320,"en","UTC","reduce"],[390,"km","Asia/Phnom_Penh","reduce"],[1240,"en","UTC","no-preference"]]){
  const c=await context(b,w,lang,tz,reduced),p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));await p.clock.install({time:new Date("2026-12-31T16:57:00Z")});await p.goto("/",{waitUntil:"domcontentloaded"});const countdown=p.locator('[data-new-year-phase="countdown"]:visible');await countdown.waitFor({timeout:30000});
  assert.equal(await countdown.getAttribute("data-new-year"),"2027");assert.equal(await countdown.locator("[data-countdown-unit]").count(),3);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow "+w);
  if(reduced==="reduce")assert.equal(await countdown.evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==="running").length),0);
  else assert(await countdown.evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==="running").length>=4));
  await countdown.scrollIntoViewIfNeeded();if(out)await countdown.screenshot({path:out+"/countdown-"+w+".png"});
  await p.clock.pauseAt(new Date("2026-12-31T16:59:59.000Z"));await p.clock.runFor(500);
  assert.equal(await countdown.locator("[data-countdown-unit=seconds]").textContent(),"01");
  await p.clock.runFor(800);await p.clock.resume();const celebrate=p.locator('[data-new-year-phase="celebration"]:visible');await celebrate.waitFor();assert.equal(await celebrate.getAttribute("data-new-year"),"2027");
  await p.locator('html[data-festival-theme="international-new-year"]').waitFor({timeout:30000});if(out)await celebrate.screenshot({path:out+"/celebration-"+w+".png"});
  await p.clock.setSystemTime(new Date("2027-01-01T16:59:10Z"));await p.evaluate(()=>window.dispatchEvent(new Event("focus")));await p.clock.pauseAt(new Date("2027-01-01T16:59:59Z"));await p.clock.runFor(1300);await p.clock.resume();await celebrate.waitFor({state:"detached"});assert.equal(await p.locator("[data-new-year-phase]:visible").count(),0);assert.deepEqual(errors,[]);console.log("PASS",w,lang,tz,"countdown, Cambodia midnight celebration, reduced motion and Jan 2 disappearance.");await c.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
