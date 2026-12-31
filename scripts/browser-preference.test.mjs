import test from "node:test";
import assert from "node:assert/strict";
import {createBrowserPreference} from "../app/components/browserPreference.mjs";

test("blocked browser storage preserves preferences in this document only",()=>{
 const prior=Object.getOwnPropertyDescriptor(globalThis,"window");
 try {
   globalThis.window={get localStorage(){throw new Error("Denied")}};
   const p=createBrowserPreference("localStorage","lang");
   assert.equal(p.read(),null);
   p.write("en");assert.equal(p.read(),"en");
   assert.equal(createBrowserPreference("localStorage","lang").read(),null);
 } finally {if(prior)Object.defineProperty(globalThis,"window",prior);else delete globalThis.window;}
});
test("failed writes override stale readable storage and ordinary sessions persist",()=>{
 const prior=Object.getOwnPropertyDescriptor(globalThis,"window");
 const store=new Map([["lang","km"]]);let readonly=true;
 try {
   globalThis.window={localStorage:{getItem:k=>store.get(k)??null,setItem(k,v){if(readonly)throw new Error("Full");store.set(k,v)}}};
   const p=createBrowserPreference("localStorage","lang");
   assert.equal(p.read(),"km");p.write("en");assert.equal(p.read(),"en");assert.equal(store.get("lang"),"km");
   readonly=false;p.write("en");assert.equal(store.get("lang"),"en");
   store.set("lang","km");assert.equal(p.read(),"km");
 } finally {if(prior)Object.defineProperty(globalThis,"window",prior);else delete globalThis.window;}
});
