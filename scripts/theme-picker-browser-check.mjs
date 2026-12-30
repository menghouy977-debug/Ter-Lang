import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");
const base = process.env.BASE_URL || "http://127.0.0.1:3003";
const live = base.startsWith("https:");
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--mute-audio"] });
try {
  for (const [width,height,language] of [[320,568,"km"],[390,844,"en"],[568,320,"km"],[1240,844,"en"]]) {
    const c = await browser.newContext({baseURL:base,viewport:{width,height}, timezoneId:"Asia/Phnom_Penh",
      extraHTTPHeaders:{DNT:"1"}, reducedMotion:"reduce", serviceWorkers:"block"});
    await c.addInitScript(({language})=>{
      Object.defineProperty(navigator,"doNotTrack",{value:"1"});
      if(window.top!==window)return;
      localStorage.setItem("language",language);
      sessionStorage.setItem("our-memories-welcome-seen","true");
    },{language});
    await c.route("**/*",r=>{
      const q=r.request(),u=q.url();
      if(u.includes("/api/analytics/visit") || q.resourceType()==="media" || q.resourceType()==="image" ||
        /\/api\/music\/|\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u))return r.abort();
      return (u.startsWith(base+"/")||(!live&&u.startsWith("http://127.0.0.1:45891/")))?r.continue():r.abort();
    });
    const p=await c.newPage(),errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    await p.goto("/");
    const trigger=p.locator(".festival-theme-trigger"),panel=p.locator("#festival-theme-settings");
    const close=panel.locator("button").first();
    async function open(){
      await trigger.focus();
      await p.keyboard.press("Enter");
      await panel.waitFor();
      await p.waitForFunction(()=>document.activeElement===document.querySelector("#festival-theme-settings button"));
      assert.equal(await trigger.getAttribute("aria-expanded"),"true");
    }
    async function closed(restore=true){
      await panel.waitFor({state:"detached"});
      assert.equal(await trigger.getAttribute("aria-expanded"),"false");
      assert.equal(await trigger.evaluate(e=>e===document.activeElement),restore);
    }
    await open();
    await p.keyboard.press("Tab");
    assert(await panel.evaluate(e=>e.contains(document.activeElement)));
    await panel.locator("[data-weekday-choice=weekday-friday]").focus();
    await p.keyboard.press("Enter");
    await p.locator("html[data-weekday-theme=weekday-friday][data-festival-mode=manual]").waitFor();
    await p.keyboard.press("Escape");
    await closed();
    await open();
    await close.click();
    await closed();
    await open();
    await panel.locator("select").selectOption("full");
    await p.locator("html[data-weekday-motion=full]").waitFor();
    await panel.locator("fieldset").first().locator("button").first().click();
    await p.locator("html[data-festival-mode=auto]").waitFor();
    // Outside action dismisses the non-modal picker and retains destination focus.
    const outside=p.locator(".story-brand");
    await outside.click();
    await closed(false);
    await open();
    await panel.locator("fieldset").first().locator("button").nth(1).click();
    await p.locator("html[data-festival-mode=original]").waitFor();
    await p.keyboard.press("Escape");
    await closed();
    assert.deepEqual(errors,[]);
    console.log("PASS picker keyboard, Esc, close, outside click, manual/auto/original",width,height,language);
    await c.close();
  }
} finally { await browser.close(); }
