import test from "node:test";
import assert from "node:assert/strict";
import {classifyDevice,isPublicPath,isRobot,newVisit,VISIT_IDLE_MS,isPeriod,isSameOrigin} from "../lib/analytics/metrics.ts";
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
