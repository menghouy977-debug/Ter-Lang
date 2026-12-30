// Run against the loopback preview on port 3003 and the synthetic SQL fixture on 45891; playwright-core must be available. No production requests.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const loadFromLocal=createRequire(import.meta.url),{chromium}=loadFromLocal('playwright-core');
const base='http://127.0.0.1:3003',fixture='http://127.0.0.1:45891',owner=fs.readFileSync('lib/supabase/constants.ts','utf8').match(/[a-f0-9-]{36}/)[0],enc=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const summary=(days,visits)=>({enabled:true,since:'2026-12-30T05:00:00Z',visits,pageViews:visits*2,todayVisits:2,todayViews:4,devices:[{device:'iphone',visits,pageViews:visits*2}],daily:Array.from({length:days===7?7:30},(_,i)=>({day:'2026-12-'+String(i+1).padStart(2,'0'),visits:i,pageViews:i*2}))});
async function session(ctx){const now=Math.floor(Date.now()/1000),access_token=enc({alg:'HS256',typ:'JWT'})+'.'+enc({sub:owner,aud:'authenticated',role:'authenticated',exp:now+3600,iat:now})+'.'+Buffer.from('fixture-signature').toString('base64url');await ctx.addCookies([{name:'sb-127-auth-token',value:'base64-'+enc({access_token,refresh_token:'fixture-refresh',token_type:'bearer',expires_in:3600,expires_at:now+3600,user:{id:owner,email:'fixture@example.invalid',aud:'authenticated',role:'authenticated',user_metadata:{display_name:'Local admin'},app_metadata:{provider:'email'},created_at:'2026-01-01T00:00:00Z'}}),url:base}])}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});try{
for(const [width,lang] of [[390,'km'],[1240,'en']]){
 const c=await b.newContext({baseURL:base,viewport:{width,height:760},reducedMotion:'reduce'});await session(c);
 await c.route('**/*',r=>{const u=r.request().url();return r.request().resourceType()!=='media'&&!/\/api\/music\/|\/music\/|\.(mp3|wav|m4a|ogg)(\?|$)/i.test(u)&&(u.startsWith(base+'/')||u.startsWith(fixture+'/'))?r.continue():r.abort()});
 await c.addInitScript(l=>{localStorage.setItem('language',l);sessionStorage.setItem('our-memories-welcome-seen','true')},lang);
 const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));let mode='normal',release=null,started=null;
 const waitGate=()=>new Promise(resolve=>{release=resolve;if(started)started()});
 await p.route('**/api/admin/analytics?*',async r=>{const days=Number(new URL(r.request().url()).searchParams.get('days'));const action=mode;try{if((action==='delay30'&&days===30)||(action==='delay0'&&days===0))await waitGate();if(action==='delay30'&&days===30||action==='fail'){await r.fulfill({status:503,json:{error:'Fixture unavailable'}});return}await r.fulfill({status:200,json:summary(days,days===7?17:days===30?31:91)})}catch{}});
 await p.goto('/admin/analytics',{waitUntil:'domcontentloaded'});const visits=p.locator('[data-analytics-count=visits]:visible'),refresh=p.locator('[data-analytics-refresh]:visible'),button=n=>p.locator('[data-analytics-period="'+n+'"]:visible'),toggle=p.locator('[data-analytics-toggle]:visible'),exportButton=p.locator('[data-analytics-export]:visible');
 const download=async (range,visits,date)=>{const pending=p.waitForEvent("download");await exportButton.click();const d=await pending;assert.equal(d.suggestedFilename(),"photo-engage-analytics-"+range+"-"+date+".csv");const contents=fs.readFileSync(await d.path(),"utf8");assert(contents.includes(","+visits+","+visits*2+"\r\n"));assert(contents.includes("Device,iphone,"+visits+","+visits*2));assert(contents.includes("Daily (Cambodia),"));};
 await visits.waitFor();assert.equal(await visits.textContent(),'17');await download("7-days",17,"2026-12-07");if(process.env.ANALYTICS_SCREENSHOTS)await p.locator("[data-analytics-panel]").screenshot({path:process.env.ANALYTICS_SCREENSHOTS+"/analytics-"+width+".png"});
 assert.equal(await button(30).count(),1,'One visible period control');mode='delay30';let gate=new Promise(resolve=>{started=resolve});await button(30).click();await gate;
 assert.equal(await visits.count(),0,'Previous 7-day numbers must not appear under selected 30-day range');
 assert.equal(await toggle.isDisabled(),true);assert(await exportButton.isDisabled());
 release();await p.locator('[role=alert]:visible').first().waitFor();assert.equal(await visits.count(),0,'Failed range must not display old data as requested range');
 mode='normal';await refresh.click();await visits.waitFor();assert.equal(await visits.textContent(),'31');await download("30-days",31,"2026-12-30");
 await button(0).click();await visits.waitFor();assert.equal(await visits.textContent(),"91");await download("all-time",91,"2026-12-30");await button(30).click();await visits.waitFor();assert.equal(await visits.textContent(),"31");
 mode='delay0';gate=new Promise(resolve=>{started=resolve});await button(0).click();await gate;assert.equal(await visits.count(),0);mode='normal';await button(7).click();await visits.waitFor();assert.equal(await visits.textContent(),'17');release();await p.waitForTimeout(250);assert.equal(await visits.textContent(),'17','Out-of-order response must not overwrite selected range');
 mode='fail';await refresh.click();await p.locator('[role=alert]:visible').first().waitFor();assert.equal(await visits.textContent(),'17','Same-range refresh failure may keep last known totals with warning');assert(await toggle.isDisabled());assert(await exportButton.isDisabled());
 // Verify the real authenticated loopback API and fixture database, after the failure simulation.
 await p.unroute("**/api/admin/analytics?*");
 const actual=await c.request.get("/api/admin/analytics?days=7");assert.equal(actual.status(),200);
 const aggregate=await actual.json();
 await refresh.click();await p.locator("[data-analytics-export]:enabled").waitFor();
 const pending=p.waitForEvent("download");await exportButton.click();const report=await pending;
 const content=fs.readFileSync(await report.path(),"utf8");
 assert(content.includes("Last 7 days,Total,,"+aggregate.visits+","+aggregate.pageViews));
 assert(content.includes("Today (Cambodia),Total,"+aggregate.daily.at(-1).day+","+aggregate.todayVisits+","+aggregate.todayViews));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await c.close();
 console.log('PASS CSV downloads for 7/30/all time, stale export blocked, range switch/retry and out-of-order responses '+width+' '+lang);
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
