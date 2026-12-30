"use client";

import {useEffect,useRef,type CSSProperties} from "react";
import {useStory} from "./StoryProvider";
import {useIntensity} from "./Intensity";
import type {DisplayThemeId} from "../../config/festivalThemes";
import styles from "./FestivalStage.module.css";

type MotionKind="water"|"candle"|"lotus"|"boat"|"rice"|"roses"|"pumpkin"|"snow"|"fireworks"|"lantern"|"diamond"|"rings";
type Detail="petal"|"spark"|"snow"|"droplet";
type Palette={accent:string; shade:string; motion:MotionKind; detail:Detail};
const palettes:Record<DisplayThemeId,Palette>={
 "khmer-new-year":{accent:"#f4d487",shade:"#237b82",motion:"water",detail:"droplet"},
 "pchum-ben":{accent:"#ffc88d",shade:"#815276",motion:"candle",detail:"spark"},
 "visak-bochea":{accent:"#ffda8c",shade:"#aa6b3e",motion:"candle",detail:"spark"},
 "meak-bochea":{accent:"#e1d1f8",shade:"#7665a8",motion:"lotus",detail:"petal"},
 "water-festival":{accent:"#88e0f4",shade:"#315d9e",motion:"boat",detail:"droplet"},
 "royal-ploughing-ceremony":{accent:"#efd384",shade:"#668150",motion:"rice",detail:"spark"},
 "valentines-day":{accent:"#ef91b2",shade:"#9b315b",motion:"roses",detail:"petal"},
 halloween:{accent:"#ffb263",shade:"#683b89",motion:"pumpkin",detail:"spark"},
 christmas:{accent:"#ffccac",shade:"#456c57",motion:"snow",detail:"snow"},
 "international-new-year":{accent:"#ffe0a1",shade:"#7860bd",motion:"fireworks",detail:"spark"},
 "chinese-new-year":{accent:"#ffc66d",shade:"#a5262e",motion:"lantern",detail:"spark"},
 engagement:{accent:"#c2e7ff",shade:"#557cb3",motion:"diamond",detail:"spark"},
 wedding:{accent:"#f5d4b4",shade:"#bd7688",motion:"rings",detail:"petal"},
};
type StagePreview={effect?:string;color:string;level:string;fullPage?:boolean};
const asset=(name:string)=>'url("/festival-natural/'+name+'.png")';
function useFestivalSettings(theme:DisplayThemeId,preview?:StagePreview){
 const {decor}=useStory(),custom=useIntensity(),palette=palettes[theme];
 const effect=preview?.effect??decor.effect;
 const level=preview?.level||(custom||decor.level);
 const tint=(preview?.color??decor.color)||palette.accent;
 const detail=effect==="petals"?"petal":effect==="sparkle"?"spark":effect==="hearts"?"petal":palette.detail;
 return {effect,level,palette,tint,style:{
  "--fest-prop":asset(theme),"--fest-detail":detail==="droplet"?"none":asset(detail),
  "--fest-tint":tint,"--fest-shade":palette.shade,"--fest-extra-prop":asset(detail==="droplet"?"spark":detail),"--fest-spark":asset("spark"),
 } as CSSProperties,detail};
}
function Details({count,detail,hero=false,effect}:{count:number;detail:Detail;hero?:boolean;effect:string}){
 return <>{Array.from({length:count},(_,i)=>{
  // Deterministic paths keep particles from jumping on React updates or navigation.
  const style={"--left":(5+(i*37+11)%90)+"%","--top":(i*23+7)%89+"%",
    "--size":(hero?13+(i%4)*8:11+(i%4)*6)+"px","--delay":-(i*1.97)+"s","--duration":(8+(i%5)*1.6)+"s",
    "--drift":((i%2?-1:1)*(5+i%4*4))+"vw","--spin":(i%2?1:-1)*(75+i%4*45)+"deg"} as CSSProperties;
  return <i key={i} data-festival-detail={detail} data-festival-extra={i>=(hero?4:6)?"":undefined}
    data-festival-heart={effect==="hearts"?"":undefined} className={styles.detail} style={style}>{effect==="hearts"?"♡":null}</i>;
 })}</>;
}

/** One or two visible, event-specific effects add depth beyond floating props.
 * Every actor is a small, independent compositor layer. */
function Atmosphere({motion,level,effect,hero=false}:{motion:MotionKind;level:string;effect:string;hero?:boolean}){
 if(effect!=="theme"||level==="light")return null;
 const count=level==="full"?3:2;
 return <>{Array.from({length:count},(_,i)=><span key={i}
  data-festival-field={motion} data-field-index={i} data-festival-extra={i>=1?"":undefined}
  className={styles.field} style={{"--field-x":[12,78,48][i]+"%","--field-y":[18,66,39][i]+"%",
    "--field-delay":-(i*2.4)+"s","--field-duration":(5.2+i*1.3)+"s",
    "--field-drift":(i%2?-1:1)*(hero?28:18)+"px"} as CSSProperties}/>)}</>;
}

/** Original photo-textured props use bounded transform/opacity animations, never a full-screen filter. */
export default function FestivalStage({theme,preview}:{theme:DisplayThemeId;title?:string;preview?:StagePreview}){
 const {effect,level,palette,tint,style,detail}=useFestivalSettings(theme,preview);
 const ref=useRef<HTMLDivElement>(null),sample=!!preview&&!preview.fullPage,fullPreview=!!preview?.fullPage;
 useEffect(()=>{
  if(sample)return;
  const doc=ref.current?.ownerDocument,win=doc?.defaultView,root=doc?.documentElement;
  if(!win||!root)return;
  root.dataset.festivalMotion=effect==="still"?"still":level;
  root.style.setProperty("--festival-live-color",tint);
  let settle=0;
  const scrolling=()=>{root.setAttribute("data-scroll-active","");win.clearTimeout(settle);settle=win.setTimeout(()=>root.removeAttribute("data-scroll-active"),160)};
  if(fullPreview)for(const event of ["scroll","wheel","touchmove"])win.addEventListener(event,scrolling,{passive:true});
  return ()=>{
   delete root.dataset.festivalMotion;
   root.style.removeProperty("--festival-live-color");
   if(fullPreview){for(const event of ["scroll","wheel","touchmove"])win.removeEventListener(event,scrolling);win.clearTimeout(settle);root.removeAttribute("data-scroll-active")}
  };
 },[effect,level,fullPreview,sample,tint]);
 const count=effect==="still"?0:level==="light"?2:level==="full"?16:11;
 return <div ref={ref} aria-hidden="true" data-stage-art={theme} data-festival-natural="true" data-stage-motion={palette.motion} data-level={level} data-effect={effect} data-sample={sample?"true":undefined} className={styles.stage} style={style}>
  <span className={styles.edgeProp} data-festival-continuous="primary"/>
  <span className={styles.edgeProp} data-festival-continuous="secondary"/>
  <span className={styles.edgeProp} data-festival-extra/><span className={styles.edgeProp} data-festival-extra/>
  {!sample&&<Atmosphere motion={palette.motion} level={level} effect={effect}/>}
  <Details count={sample?Math.min(count,5):count} detail={detail} effect={effect}/>
 </div>;
}

/** Larger cinematic, photo-textured objects remain behind the hero's real content. */
export function FestivalHeroScene({theme,preview=false}:{theme:DisplayThemeId;preview?:boolean}){
 const {decor}=useStory();
 const {effect,level,palette,style,detail}=useFestivalSettings(theme,preview?decor:undefined);
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const elem=ref.current,Observer=elem?.ownerDocument.defaultView?.IntersectionObserver;
  if(!elem||!Observer)return;
  const observer=new Observer(([entry])=>{elem.dataset.heroOffscreen=String(!entry.isIntersecting)},{threshold:.03});
  observer.observe(elem);return ()=>observer.disconnect();
 },[]);
 return <div ref={ref} aria-hidden="true" data-festival-hero={theme} data-stage-motion={palette.motion} data-level={level} data-effect={effect} data-hero-offscreen="false" className={styles.hero} style={style}>
  <div className={styles.scenery}/>
  <span className={styles.heroProp} data-festival-continuous="hero-primary"/>
  <span className={styles.heroProp} data-festival-continuous="hero-secondary"/>
  <span className={styles.heroProp} data-festival-extra/>
  <span className={styles.halo} data-festival-extra/>
  <Atmosphere motion={palette.motion} level={level} effect={effect} hero/>
  <Details count={effect==="still"?0:level==="light"?2:level==="full"?12:8} detail={detail} effect={effect} hero/>
  <div className={styles.veil}/>
 </div>;
}
