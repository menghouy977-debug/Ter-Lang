"use client";

import { useEffect, useRef } from "react";
import type { WeekdayThemeId } from "../../config/festivalThemes";
import { useStory } from "./StoryProvider";
import { useIntensity } from "./Intensity";

/** Animate small, visible accents across the current public page, not large fixed layers.
 * No scroll-frame measurement or React rerenders. Existing controls and images stay in place.
 */
export default function ThemePageMotion({weekday, preview=false}: {weekday: WeekdayThemeId; preview?: boolean}) {
  const anchor=useRef<HTMLSpanElement>(null);
  const {decor}=useStory();
  const custom=useIntensity();
  const level=decor.effect==="still"?"still":(preview?"":custom)||decor.level;
  useEffect(()=>{
    const doc=anchor.current?.ownerDocument,win=doc?.defaultView,root=doc?.documentElement;
    if(!doc||!win||!root)return;
    root.dataset.weekdayMotion=level;
    const seen=new Set<HTMLElement>();
    const mark=(node:HTMLElement,visible:boolean)=>{
      if(node.matches(".story-hero")){root.toggleAttribute("data-weekday-hero-visible",visible);return}
      node.toggleAttribute("data-weekday-inview",visible);
      if(visible)node.setAttribute("data-weekday-arrived","");
    };
    const pending=new Map<HTMLElement,boolean>();
    const flush=()=>{
      if(root.hasAttribute("data-scroll-active"))return;
      for(const [node,visible] of pending){if(node.isConnected)mark(node,visible)}
      pending.clear();
    };
    const observer=new win.IntersectionObserver(entries=>{
      for(const entry of entries)pending.set(entry.target as HTMLElement,entry.isIntersecting);
      flush();
    },{threshold:.05});
    let scanFrame=0,needsScan=false;
    function scan(){
      scanFrame=0;
      if(root!.hasAttribute("data-scroll-active")){needsScan=true;return}
      needsScan=false;
      for(const node of seen){if(!node.isConnected){if(node.matches(".story-hero"))root!.removeAttribute("data-weekday-hero-visible");observer.unobserve(node);seen.delete(node);pending.delete(node)}}
      for(const node of Array.from(doc!.querySelectorAll<HTMLElement>("main, main .story-hero, main h1, main h2, main section:not(.story-hero), main footer, [data-owner-credit], [data-album-header]")).slice(0,100)){
        if(seen.has(node)||node.closest('[role="dialog"]')||(node.closest(".story-hero")&&!node.matches(".story-hero")))continue;
        seen.add(node);
        if(node.matches("main")){node.setAttribute("data-weekday-page","");continue}
        if(node.matches(".story-hero")){observer.observe(node);continue}
        if(node.matches("h1,h2"))node.setAttribute("data-weekday-heading","");
        else node.setAttribute("data-weekday-panel","");
        observer.observe(node);
      }
    }
    scan();
    const mutations=new win.MutationObserver(records=>{
      if(!records.some(record=>Array.from(record.addedNodes).some(n=>n.nodeType===1)))return;
      needsScan=true;
      if(!scanFrame&&!root.hasAttribute("data-scroll-active"))scanFrame=win.requestAnimationFrame(scan);
    });
    mutations.observe(doc.body,{childList:true,subtree:true});
    const scrollState=new win.MutationObserver(()=>{
      if(root.hasAttribute("data-scroll-active"))return;
      flush();
      if(needsScan&&!scanFrame)scanFrame=win.requestAnimationFrame(scan);
    });
    scrollState.observe(root,{attributes:true,attributeFilter:["data-scroll-active"]});
    let settle=0;
    const previewScroll=()=>{
      root.setAttribute("data-scroll-active","");
      win.clearTimeout(settle);
      settle=win.setTimeout(()=>root.removeAttribute("data-scroll-active"),160);
    };
    if(preview)win.addEventListener("scroll",previewScroll,{passive:true});
    return ()=>{
      if(preview){win.removeEventListener("scroll",previewScroll);win.clearTimeout(settle);root.removeAttribute("data-scroll-active")}
      mutations.disconnect();scrollState.disconnect();observer.disconnect();win.cancelAnimationFrame(scanFrame);pending.clear();
      for(const node of seen)for(const name of ["data-weekday-heading","data-weekday-panel","data-weekday-inview","data-weekday-arrived"])node.removeAttribute(name);
      for(const node of seen)node.removeAttribute("data-weekday-page");
      root.removeAttribute("data-weekday-hero-visible");
      delete root.dataset.weekdayMotion;
    };
  },[weekday,level,preview]);
  return <span ref={anchor} data-weekday-atmosphere aria-hidden="true">
    <i/><i/><i/><i/>
  </span>;
}
