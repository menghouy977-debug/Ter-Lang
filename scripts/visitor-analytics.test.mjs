import test from "node:test";
import assert from "node:assert/strict";
import {classifyDevice,isPublicPath,isRobot,newVisit,createVisitRecorder,VISIT_IDLE_MS,isPeriod,isSameOrigin,analyticsCsv} from "../lib/analytics/metrics.ts";
test("ordinary mobile tablet and desktop device families",()=>{
 assert.equal(classifyDevice("Mozilla iPhone Mobile Safari"),"iphone");assert.equal(classifyDevice("Mozilla Android Mobile"),"android-phone");
 assert.equal(classifyDevice("Mozilla Android tablet"),"android-tablet");assert.equal(classifyDevice("Mozilla iPad"),"ipad");
 assert.equal(classifyDevice("Mozilla Macintosh Safari",5),"ipad");assert.equal(classifyDevice("Mozilla Macintosh Safari",0),"mac");
 assert.equal(classifyDevice("Mozilla Windows NT 10"),"windows");assert.equal(classifyDevice("Mozilla Linux"),"linux");
});
test("public allowlist does not include admin, preview, data URLs or arbitrary paths",()=>{
 for(const p of ["/","/gallery","/gallery/albums","/surprise"])assert(isPublicPath(p));
 for(const p of ["/admin","/admin/dashboard","/preview-admin","/api/gallery","/gallery?private=1","https://example.invalid",null])assert(!isPublicPath(p));
});
test("approximate visits renew after inactivity without persistent IDs",()=>{
 const now=123456789;assert(newVisit(0,now));assert(!newVisit(now-100,now));assert(!newVisit(now-VISIT_IDLE_MS+1,now));assert(newVisit(now-VISIT_IDLE_MS,now));assert(newVisit(now+10,now));
});
test("common bots and range validation",()=>{
 for(const ua of ["", "Googlebot","HeadlessChrome","curl","facebookexternalhit"])assert(isRobot(ua));
 assert(!isRobot("Mozilla iPhone"));assert(isPeriod("7")&&isPeriod("30")&&isPeriod("0"));assert(!isPeriod("999"));
});

test("same-origin request check uses incoming host instead of internal Next origin",()=>{
 const req=(origin,headers={})=>new Request("http://localhost:3003/api/analytics/visit",{headers:{host:"127.0.0.1:3003",origin,...headers}});
 assert(isSameOrigin(req("http://127.0.0.1:3003")));
 assert(!isSameOrigin(req("http://localhost:3003")));
 assert(!isSameOrigin(req("http://127.0.0.1:3003",{"sec-fetch-site":"cross-site"})));
 assert(!isSameOrigin(req("https://127.0.0.1:3003")));
 assert(isSameOrigin(req("https://photo-engage.vercel.app",{host:"photo-engage.vercel.app","x-forwarded-proto":"https"})));
});

test("only an accepted public view advances the visit clock",async()=>{
 let last=0; const seen=[]; const results=[false, new Error("network"), true, true];
 const record=createVisitRecorder(()=>last, now=>{last=now}, async(path,device,visit)=>{
   seen.push({path,device,visit});const result=results.shift();if(result instanceof Error)throw result;return result;
 });
 const now=1710000000000;
 await record("/","iphone",now);
 assert.equal(last,0);
 await record("/gallery","iphone",now+100);
 assert.equal(last,0);
 await record("/about","iphone",now+200);
 assert.equal(last,now+200);
 await record("/journey","iphone",now+300);
 assert.deepEqual(seen.map(x=>x.visit),[true,true,true,false]);
 assert.equal(last,now+300);
});
test("rapid navigation does not count two new visits while first request is pending",async()=>{
 let last=0;const flags=[];let resolveFirst;
 const first=new Promise(resolve=>{resolveFirst=resolve});
 const record=createVisitRecorder(()=>last,now=>{last=now},async(_path,_device,visit)=>{
   flags.push(visit);if(flags.length===1)await first;return true;
 });
 const now=1710000000000;
 const a=record("/","windows",now),b=record("/gallery","windows",now+1);
 await Promise.resolve();assert.deepEqual(flags,[true]);
 resolveFirst();await Promise.all([a,b]);assert.deepEqual(flags,[true,false]);
 await record("/about","windows",now+1+VISIT_IDLE_MS);
 assert.deepEqual(flags,[true,false,true]);
});

test("private export contains selected aggregates only and labels daily rows separately",()=>{
 const data={enabled:true,since:"2026-12-30T00:00:00Z",visits:48,pageViews:120,todayVisits:3,todayViews:5,devices:[{device:"iphone",visits:20,pageViews:50}],daily:[{day:"2026-12-30",visits:5,pageViews:8},{day:"2026-12-31",visits:3,pageViews:5}],privateExtra:"SHOULD_NOT_EXPORT"};
 const all=analyticsCsv(data,"0");
 assert.equal(all.filename,"photo-engage-analytics-all-time-2026-12-31.csv");
 assert.deepEqual(all.csv.slice(1).trimEnd().split("\r\n"),[
  "Range,Type,Date or device,Visits,Page views","All time,Total,,48,120","Today (Cambodia),Total,2026-12-31,3,5",
  "All time,Device,iphone,20,50","Last 30 days,Daily (Cambodia),2026-12-30,5,8","Last 30 days,Daily (Cambodia),2026-12-31,3,5"
 ]);
 assert.equal(all.csv.charCodeAt(0),65279);
 const week=analyticsCsv(data,"7");assert(week.csv.includes("Last 7 days,Daily (Cambodia),2026-12-31,3,5"));assert(!week.csv.includes("All time"));assert(!week.csv.includes("SHOULD_NOT_EXPORT"));
 assert(analyticsCsv(data,"30").filename.includes("30-days"));
 const empty=analyticsCsv({...data,visits:0,pageViews:0,todayVisits:0,todayViews:0,devices:[],daily:[]},"7");
 assert.equal(empty.filename,"photo-engage-analytics-7-days.csv");assert(empty.csv.includes("Last 7 days,Total,,0,0"));
});
test("analytics CSV refuses malformed or formula-like values",()=>{
 const data={visits:2,pageViews:4,todayVisits:0,todayViews:0,devices:[],daily:[{day:"2026-12-31",visits:0,pageViews:0}]};
 assert.throws(()=>analyticsCsv({...data,visits:-1},"7"));
 assert.throws(()=>analyticsCsv({...data,devices:[{device:"=BAD()",visits:2,pageViews:4}]},"7"));
 assert.throws(()=>analyticsCsv({...data,daily:[{day:"=BAD()",visits:0,pageViews:0}]},"7"));
 assert.throws(()=>analyticsCsv(data,"999"));
});
