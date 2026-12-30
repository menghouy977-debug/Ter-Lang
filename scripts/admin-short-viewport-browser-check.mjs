import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require=createRequire(import.meta.url);
const { chromium }=require("playwright-core");
const base="http://127.0.0.1:3003",fixture="http://127.0.0.1:45891";
const owner=readFileSync(new URL("../lib/supabase/constants.ts",import.meta.url),"utf8").match(/[a-f0-9-]{36}/)[0];
const enc=o=>Buffer.from(JSON.stringify(o)).toString("base64url");
async function session(c){
  const now=Math.floor(Date.now()/1000),access_token=enc({alg:"HS256",typ:"JWT"})+"."+enc({sub:owner,aud:"authenticated",role:"authenticated",exp:now+3600,iat:now})+"."+Buffer.from("fixture-signature").toString("base64url");
  await c.addCookies([{name:"sb-127-auth-token",value:"base64-"+enc({access_token,refresh_token:"fixture-refresh",token_type:"bearer",expires_in:3600,expires_at:now+3600,user:{id:owner,email:"fixture@example.invalid",aud:"authenticated",role:"authenticated",user_metadata:{display_name:"Local admin"},app_metadata:{provider:"email"},created_at:"2026-01-01T00:00:00Z"}}),url:base}]);
}
const browser=await chromium.launch({channel:"chrome",headless:true,args:["--mute-audio"]});
try {
  for(const [width,height,lang] of [[568,320,"km"],[640,360,"en"],[768,360,"km"],[844,390,"en"],[390,844,"km"],[1240,800,"en"]]){
    const c=await browser.newContext({baseURL:base,viewport:{width,height},reducedMotion:"reduce",serviceWorkers:"block"});
    await session(c);
    await c.route("**/*",r=>{const q=r.request(),u=q.url();return (u.startsWith(base+"/")||u.startsWith(fixture+"/"))&&!u.includes("/api/analytics/visit")&&q.resourceType()!=="image"&&q.resourceType()!=="media"&&!/\/api\/music\/|\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u)?r.continue():r.abort()});
    await c.addInitScript(lang=>{if(window.top!==window)return;localStorage.setItem("language",lang);sessionStorage.setItem("our-memories-welcome-seen","true")},lang);
    const p=await c.newPage(),errors=[]; p.on("pageerror",e=>errors.push(e.message));
    await p.goto("/admin/editor"); await p.locator("#editor-sections").waitFor();
    const nav=p.locator("[data-admin-navigation]"),bar=p.locator("[data-editor-action-bar]");
    const navPosition=await nav.evaluate(e=>getComputedStyle(e).position);
    assert.equal(navPosition,height<=500?"relative":width>=640?"sticky":"static");
    await p.locator("[data-editor-shortcut=visitor-copy]").click();
    const input=p.locator("[data-visitor-copy-key=ownerCredit]");
    await input.waitFor(); await input.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
    await p.waitForTimeout(150);
    const geometry=await input.evaluate(e=>{
      const r=e.getBoundingClientRect(),bar=document.querySelector("[data-editor-action-bar]").getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return {hit:hit===e,top:r.top,bottom:r.bottom,barBottom:bar.bottom,overflow:document.documentElement.scrollWidth-innerWidth}
    });
    assert(geometry.hit&&geometry.overflow<=1,JSON.stringify({width,height,geometry}));
    if(height<=500)assert(geometry.barBottom<height/2,JSON.stringify(geometry));
    await input.click();const orig=await input.inputValue();await input.fill("Synthetic temporary owner credit");
    await p.locator("[data-editor-unsaved=true]").waitFor({state:"attached"});
    assert(await bar.locator("button[type=submit]").isEnabled());
    await input.fill(orig);await p.locator("[data-editor-unsaved=false]").waitFor({state:"attached"});
    await bar.locator('a[href="#editor-sections"]').click();
    await p.locator("[data-editor-shortcut=website-features]").click();
    const feature=p.locator("[data-feature-key=dailyMemory]"),initial=await feature.getAttribute("aria-checked");
    await feature.click();await p.locator("[data-feature-dirty=true]").waitFor({state:"attached"});
    await feature.click();assert.equal(await feature.getAttribute("aria-checked"),initial);
    await p.locator("[data-editor-unsaved=false]").waitFor({state:"attached"});
    await nav.locator('a[href="/admin/photos#upload"]').click();
    await p.locator("[data-photo-view=upload]").waitFor();
    await p.goBack();await p.locator("#editor-sections").waitFor();
    await p.goForward();await p.locator("[data-photo-view=upload]").waitFor();
    for(const [href,selector] of [["/admin/dashboard#overview","[data-admin-dashboard]"],["/admin/events","#event-picker"],["/admin/analytics","[data-analytics-panel]"]]){
      await nav.locator('a[href="'+href+'"]').first().click();
      await p.locator(selector).waitFor();
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    }
    assert.deepEqual(errors,[]);
    console.log("PASS editor fields, save state, feature controls, all five admin pages and Back/Forward",width,height,lang,JSON.stringify(geometry));
    await c.close();
  }
} finally {await browser.close();}
