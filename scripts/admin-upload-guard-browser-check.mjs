import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require=createRequire(import.meta.url);
const {chromium}=require("playwright-core");
const base="http://127.0.0.1:3003", fixture="http://127.0.0.1:45891";
const owner=readFileSync(new URL("../lib/supabase/constants.ts",import.meta.url),"utf8").match(/[a-f0-9-]{36}/)[0];
const enc=o=>Buffer.from(JSON.stringify(o)).toString("base64url");
const png=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jWZ0AAAAASUVORK5CYII=","base64");
async function session(c){
 const now=Math.floor(Date.now()/1000),access_token=enc({alg:"HS256",typ:"JWT"})+"."+enc({sub:owner,aud:"authenticated",role:"authenticated",exp:now+3600,iat:now})+"."+Buffer.from("fixture-signature").toString("base64url");
 await c.addCookies([{name:"sb-127-auth-token",value:"base64-"+enc({access_token,refresh_token:"fixture-refresh",token_type:"bearer",expires_in:3600,expires_at:now+3600,user:{id:owner,email:"fixture@example.invalid",aud:"authenticated",role:"authenticated",user_metadata:{display_name:"Local admin"},app_metadata:{provider:"email"},created_at:"2026-01-01T00:00:00Z"}}),url:base}]);
}
const browser=await chromium.launch({channel:"chrome",headless:true,args:["--mute-audio"]});
try{
 for(const [width,height] of [[1240,800],[390,844]]){
  const c=await browser.newContext({baseURL:base,viewport:{width,height},reducedMotion:"reduce",serviceWorkers:"block",extraHTTPHeaders:{DNT:"1"}});
  try{
   await session(c);
   let attemptedUpload=false;
   await c.route("**/*",r=>{const q=r.request(),u=q.url();if(q.method()==="POST"&&u.startsWith(fixture+"/storage/v1/object/memories/")&&!u.includes("/sign/")){attemptedUpload=true;return r.abort()}
    return (u.startsWith(base+"/")||u.startsWith(fixture+"/"))&&!/\/api\/analytics\/visit|\/api\/music\/|\/music\/|\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u)&&!["image","media"].includes(q.resourceType())?r.continue():r.abort()});
   await c.addInitScript(()=>{localStorage.setItem("language","en");sessionStorage.setItem("our-memories-welcome-seen","true");Object.defineProperty(navigator,"doNotTrack",{value:"1"})});
   const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
   await p.goto("/admin/photos#upload");await p.locator("[data-admin-photos]").waitFor();
   assert.equal(await p.locator("[data-photo-upload-exit]").count(),0);
   await p.locator('#upload input[type=file]').first().setInputFiles({name:"Synthetic preview.png",mimeType:"image/png",buffer:png});
   await p.locator('[data-photo-upload-exit="unfinished"]').waitFor();
   assert.match(await p.locator("[data-photo-upload-reminder]").innerText(),/1 photo/);
   assert.equal(await p.evaluate(()=>{const e=new Event("beforeunload",{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented}),true);
   let dialogSeen=false;
   p.once("dialog",async d=>{dialogSeen=true;assert.equal(d.type(),"confirm");assert.match(d.message(),/haven't been uploaded/);await d.dismiss()});
   const overview=p.locator('[data-admin-navigation] nav a[href="/admin/dashboard#overview"]');
   await overview.click();assert(dialogSeen);assert.match(p.url(),/\/admin\/photos/);
   await p.locator('[data-photo-task="manage"]').click();await p.locator('[data-photo-view="manage"]').waitFor();
   await p.getByRole("button",{name:"Return to upload",exact:true}).click();await p.locator('[data-photo-view="upload"]').waitFor();
   assert.equal(await p.locator('[data-photo-upload-exit="unfinished"]').count(),1);
   await p.locator("#upload").getByRole("button",{name:"Remove",exact:true}).click();
   await p.locator("[data-photo-upload-exit]").waitFor({state:"detached"});
   assert.equal(await p.evaluate(()=>{const e=new Event("beforeunload",{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented}),false);
   await overview.click();await p.locator("[data-admin-dashboard]").waitFor();
   assert(!attemptedUpload);assert.deepEqual(errors,[]);
   console.log("PASS photo draft preserved on canceled navigation, task tabs, refresh warning, no-warning after removal",width,height);
  }finally{await c.close()}
 }
}finally{await browser.close()}
