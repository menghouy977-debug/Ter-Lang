"use client";

import { useId } from "react";
import type { CSSProperties } from "react";
import styles from "./WeekdayArtwork.module.css";

export type SceneKind = "sunrise" | "petals" | "aurora" | "moon" | "cosmos" | "sunset" | "pearls";

const colors: Record<SceneKind,[string,string,string,string]> = {
  sunrise:["#fcd892","#d5894a","#9d5260","#352333"],
  petals:["#ffdbda","#e398af","#925d91","#47273e"],
  aurora:["#81f4da","#829dee","#bd8bff","#182948"],
  moon:["#f1d2fe","#a783e7","#6e5fcb","#292040"],
  cosmos:["#c6eaff","#598be9","#bc78ed","#151a3f"],
  sunset:["#fff1b2","#fb977d","#b96a8e","#42324d"],
  pearls:["#fff6df","#dbb88e","#c899a8","#4b3848"],
};

const seq = (n:number) => Array.from({length:n},(_,i)=>i);
const variation=(i:number,offset=0)=>((i*137+offset*59+31)%997)/997;
function phase(i:number, seconds=12): CSSProperties {
  return {"--delay": -(i*1.73)+"s","--duration": (seconds+(i%5)*1.7)+"s"} as CSSProperties;
}

/** Seven custom vector landscapes: layered art moves independently instead of just recoloring a pattern. */
export default function WeekdayArtwork({kind}: {kind: SceneKind}) {
  const id=useId();
  const [a,b,c,d]=colors[kind];
  const url=(name:string)=>"url(#"+id+name+")";
  const gradient=(name:string)=>id+name;
  const stars=<g data-art-layer="stars">
    {seq(68).map(i=><circle key={i} cx={20+variation(i,2)*1400} cy={18+variation(i,5)*650} r={i%9===0?2.7:i%3===0?1.4:.8} fill={i%4===0?c:a} opacity={.22+variation(i,7)*.65} />)}
    {seq(9).map(i=><path key={i} data-motion-layer="twinkle" style={phase(i,4)} transform={"translate("+(80+variation(i,8)*1280)+" "+(34+variation(i,9)*500)+")"} d="M0-8Q1-1 8 0Q1 1 0 8Q-1 1-8 0Q-1-1 0-8Z" fill={a}/>)}
  </g>;
  const cloud=(x:number,y:number,scale:number,i:number)=><g key={i} transform={"translate("+x+" "+y+") scale("+scale+")"}><g data-motion-layer="cloud" style={phase(i,19)} fill={url("mist")}>
    <path d="M-290 14Q-250-25-165-11Q-105-82-25-43Q48-110 127-36Q207-67 268-17Q312-7 350 18Q224 55 57 37Q-100 50-290 14Z"/>
    <path d="M-245 34Q-92 5 42 36T318 24L324 45Q75 84-245 48Z" opacity=".4"/>
  </g></g>;
  const birds=<g data-motion-layer="birds" style={phase(0,18)} stroke={d} strokeWidth="4" strokeLinecap="round" fill="none">
    {seq(6).map(i=><g key={i} transform={"translate("+(180+i*53)+" "+(220+(i%3)*25)+") scale("+(1-i*.08)+")"}><path data-motion-layer="wing" style={phase(i,1.7)} d="M-20 2Q-9-12 0 0Q9-12 20 2"/></g>)}
  </g>;
  const mountain=(fill:string,y:number,opacity:number)=> <path fill={fill} opacity={opacity} d={"M0 "+y+"L110 "+(y-47)+" 180 "+(y-104)+" 239 "+(y-76)+" 339 "+(y-165)+" 410 "+(y-118)+" 505 "+(y-190)+" 589 "+(y-92)+" 710 "+(y-145)+" 815 "+(y-61)+" 957 "+(y-185)+" 1019 "+(y-99)+" 1090 "+(y-136)+" 1230 "+(y-61)+" 1340 "+(y-145)+" 1440 "+(y-91)+"V900H0Z"}/>;
  const blossom=(x:number,y:number,r:number,i:number)=><g key={i} transform={"translate("+x+" "+y+") scale("+r/29+")"}>
    <g data-motion-layer={i%3===0?"flower":undefined} style={phase(i,6)}>{seq(5).map(p=><ellipse key={p} cx="0" cy="-16" rx="11" ry="19" transform={"rotate("+p*72+")"} fill={url("petal")} stroke={a} strokeWidth=".65"/>)}
    <circle r="7" fill="#f3bb8f"/><circle r="3" fill="#ffead2"/>{seq(6).map(p=><circle key={p} cx={Math.cos(p*Math.PI/3)*5} cy={Math.sin(p*Math.PI/3)*5} r="1.1" fill="#8e4a57"/>)}</g>
  </g>;
  const branch=(side:number)=><g data-mobile-anchor={side===1?"right-blossoms":"left-blossoms"} transform={side===1?"translate(1440 0) scale(-1 1)":undefined}>
    <g data-motion-layer="branch" style={phase(side,9)}>
      <path d="M-40 40Q95 70 145 225T310 408M60 105Q165 100 242 46M135 205Q250 205 315 120M200 315Q292 277 372 279M279 374Q340 361 420 418" stroke={url("branch")} strokeWidth="10" fill="none" strokeLinecap="round"/>
      {seq(30).map(i=>{const x=30+variation(i,3)*380,y=20+variation(i,4)*435;return <g key={i}>{blossom(x,y,12+variation(i,9)*22,i+side*20)}<path d={"M"+(x+12)+" "+(y+7)+"q35-25 30-3q-4 18-30 3"} fill={i%2?"#789d88":"#8b709c"} opacity=".6"/></g>})}
    </g>
  </g>;
  const palms=(x:number,y:number,s:number,i:number)=><g key={i} transform={"translate("+x+" "+y+") scale("+s+")"}><g data-motion-layer="palm" style={phase(i,8)} fill={d}>
    <path d="M-12 280Q10 155-4 0L10-5Q33 157 8 280Z"/>
    {seq(7).map(p=><path key={p} transform={"rotate("+(-78+p*26)+")"} d="M0 0Q38-50 104-28Q60-24 35-9L80-11Q38 4 0 0Z"/>)}
  </g></g>;
  return <svg className={styles.art} data-cinematic-art={kind} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">
    <defs>
      <linearGradient id={gradient("sky")} x1="0" x2="0" y1="0" y2="1"><stop stopColor={d}/><stop offset=".48" stopColor={c} stopOpacity=".35"/><stop offset="1" stopColor={b} stopOpacity=".8"/></linearGradient>
      <radialGradient id={gradient("sun")}><stop stopColor="#fffdf5"/><stop offset=".32" stopColor={a}/><stop offset=".72" stopColor={b} stopOpacity=".7"/><stop offset="1" stopColor={b} stopOpacity="0"/></radialGradient>
      <linearGradient id={gradient("mist")} x1="0" y1="0" x2="0" y2="1"><stop stopColor={a} stopOpacity=".5"/><stop offset="1" stopColor={b} stopOpacity="0"/></linearGradient>
      <linearGradient id={gradient("water")} x1="0" y1="0" x2="0" y2="1"><stop stopColor={b} stopOpacity=".65"/><stop offset="1" stopColor={d}/></linearGradient>
      <linearGradient id={gradient("aurora")} x1="0" x2="0" y1="0" y2="1"><stop stopColor={c} stopOpacity="0"/><stop offset=".38" stopColor={c} stopOpacity=".25"/><stop offset=".72" stopColor={b} stopOpacity=".55"/><stop offset=".96" stopColor={a} stopOpacity=".82"/><stop offset="1" stopColor="#e1fff4" stopOpacity=".12"/></linearGradient>
      <linearGradient id={gradient("aurora2")} x1="0" x2="0" y1="0" y2="1"><stop stopColor={a} stopOpacity="0"/><stop offset=".5" stopColor={a} stopOpacity=".4"/><stop offset="1" stopColor={c} stopOpacity=".8"/></linearGradient>
      <radialGradient id={gradient("petal")} cx=".35" cy=".25"><stop stopColor="#fff1e9"/><stop offset=".45" stopColor={a}/><stop offset="1" stopColor={b}/></radialGradient>
      <linearGradient id={gradient("branch")}><stop stopColor={d}/><stop offset="1" stopColor={c}/></linearGradient>
      <radialGradient id={gradient("planet")} cx=".3" cy=".27"><stop stopColor="#e4f5ff"/><stop offset=".25" stopColor={a}/><stop offset=".62" stopColor={b}/><stop offset="1" stopColor={d}/></radialGradient>
      <radialGradient id={gradient("pearl")} cx=".28" cy=".24"><stop stopColor="#ffffff"/><stop offset=".24" stopColor="#fff8eb"/><stop offset=".58" stopColor={b}/><stop offset=".85" stopColor={c}/><stop offset="1" stopColor={d}/></radialGradient>
      <linearGradient id={gradient("gold")} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#946741"/><stop offset=".24" stopColor="#fdf0c6"/><stop offset=".5" stopColor="#b78e55"/><stop offset=".75" stopColor="#fff4d1"/><stop offset="1" stopColor="#c4965d"/></linearGradient>
    </defs>
    <rect width="1440" height="900" fill={url("sky")} opacity=".72"/>
    {kind==="sunrise" && <>
      <g data-mobile-anchor="sunrise" transform="translate(1010 270)">
        <circle r="280" fill={url("sun")} opacity=".53"/>
        <g data-motion-layer="rays" fill={a} opacity=".26">{seq(24).map(i=><path key={i} transform={"rotate("+i*15+")"} d="M-11-115L-35-550L58-550L11-115Z"/>)}</g>
        <g data-motion-layer="sunlift"><circle r="103" fill={url("petal")}/><circle r="108" stroke="#fff1cf" fill="none" strokeWidth="2" opacity=".75"/></g>
      </g>
      {cloud(280,180,.92,1)}{cloud(1070,370,1.15,2)}{cloud(650,470,1.4,3)}
      <g data-motion-layer="distance">{mountain(b,690,.55)}{mountain(c,765,.7)}</g>
      <path d="M0 790Q220 683 450 779T820 745T1440 735V900H0Z" fill={d} opacity=".88"/>
      <g stroke={a} fill="none" opacity=".4">{seq(7).map(i=><path key={i} d={"M-25 "+(800+i*15)+"Q250 "+(690+i*18)+" 660 "+(810+i*13)+"T1465 "+(740+i*24)} strokeWidth="2"/>)}</g>
      {birds}
    </>}
    {kind==="petals" && <>
      <g data-motion-layer="bokeh">{seq(28).map(i=><circle key={i} cx={variation(i,2)*1440} cy={variation(i,5)*900} r={8+variation(i,4)*80} fill={url("sun")} opacity={.18+variation(i,6)*.35}/>)}</g>
      <path d="M0 900V680Q125 560 240 700T530 760T860 710T1200 690L1440 575V900Z" fill={c} opacity=".5"/>
      {branch(0)}{branch(1)}
      {seq(14).map(i=><g key={i} transform={"translate("+(variation(i,9)*1440)+" "+(40+variation(i,12)*800)+")"}><g data-motion-layer="fall" data-motion-detail={i%2?"extra":"key"} style={phase(i,12)}><path d="M0-17C18-24 26-7 11 8Q0 24-11 9Q-26-7 0-17Z" fill={url("petal")} stroke={a} strokeWidth=".8"/><path d="M0-14Q-2-1 2 10" stroke={c} strokeWidth=".8" fill="none"/></g></g>)}
      <g data-motion-layer="butterfly" style={phase(2,10)} transform="translate(720 236)"><g fill={url("petal")} stroke={a} strokeWidth="1.5"><path data-motion-layer="flutter" data-wing="left" d="M0 0C-46-58-88-10-46 20Q-18 46 0 0Z"/><path data-motion-layer="flutter" data-wing="right" d="M0 0C46-58 88-10 46 20Q18 46 0 0Z"/></g><path stroke={d} strokeWidth="3" d="M0-9V14"/></g>
    </>}
    {kind==="aurora" && <>
      {stars}
      <g data-motion-layer="curtain" style={phase(0,10)}><path d="M-200 8C160 170 191 390 572 186S1030-110 1630 250L1630 361C1100 38 951 85 575 318S168 194-200 145Z" fill={url("aurora")}/><path d="M-200 145C168 194 205 542 575 318S1100 38 1630 361" fill="none" stroke="#9bf8e3" strokeWidth="2.7" opacity=".78"/>{seq(33).map(i=>{const x=-150+i*55;const y=100+Math.sin(i*.29)*100;return <path key={i} d={"M"+x+" "+(y-130)+"q42 75 0 200"} stroke={i%3===0?c:a} strokeWidth={i%4===0?5:1.5} opacity=".14" fill="none"/>})}</g>
      <g data-motion-layer="curtain2" style={phase(2,13)}><path d="M-180 350C170-140 370 365 678 191S1156 180 1660-80L1650 35C1160 310 965 337 680 300S165-10-180 465Z" fill={url("aurora2")} opacity=".83"/><path d="M-180 465C165-10 390 375 680 300S1160 310 1650 35" fill="none" stroke="#b6bfff" strokeWidth="2" opacity=".73"/></g>
      <g data-motion-layer="meteor" style={phase(3,15)} transform="translate(900 160)"><path d="M-195 70L0 0" stroke={url("gold")} strokeWidth="3" opacity=".8"/><circle r="4" fill="#fff"/></g>
      <g data-motion-layer="distance">{mountain("#6977ad",705,.75)}{mountain("#263852",755,.92)}<path d="M360 620L505 565L565 630L503 604L466 638L428 617ZM850 650L957 570L1018 657L961 619L938 647L906 632Z" fill="#c9d9f3" opacity=".6"/></g>
      <path d="M0 753Q250 733 500 757T1000 751T1440 745V900H0Z" fill={url("water")} opacity=".93"/>
      <g data-motion-layer="reflection" fill="none" strokeLinecap="round">{seq(20).map(i=><path key={i} d={"M"+(variation(i,5)*1200)+" "+(766+i*7)+"h"+(50+variation(i,6)*220)} stroke={i%3===0?c:a} strokeWidth={1+variation(i,4)*3} opacity={.12+variation(i,2)*.3}/>)}</g>
    </>}
    {kind==="moon" && <>
      {stars}
      <g data-mobile-anchor="moon"><g data-motion-layer="moonfloat" style={phase(0,10)}><circle cx="980" cy="235" r="215" fill={url("sun")} opacity=".5"/><path d="M1000 116A130 130 0 1 0 1136 291A115 115 0 0 1 1000 116Z" fill={url("petal")} stroke="#f3e0ff" strokeWidth="1.7"/></g></g>
      {cloud(380,320,1.05,1)}{cloud(1050,440,1.4,2)}
      {mountain(c,748,.5)}
      <path d="M0 760Q220 655 450 815T935 761T1440 695V900H0Z" fill={d} opacity=".9"/>
      {seq(7).map(i=>{const x=105+i*205,y=45+(i%3)*50;return <g key={i} transform={"translate("+x+" "+y+")"}><g data-motion-layer="lantern" data-motion-detail={i%2?"extra":"key"} style={phase(i,7)}><path d="M0-70V8" stroke="#d9c1f3" strokeWidth="1.2"/><ellipse cy="68" rx="43" ry="50" fill={url("sun")} opacity=".6"/><path d="M-24 28Q0 8 24 28L16 82Q0 92-16 82Z" fill={url("gold")} opacity=".9"/><path d="M-17 35L-10 78M0 31V82M17 35L10 78" stroke="#644b71" strokeWidth="1.6"/><path d="M-27 29H27M-19 83H19M0 85V103" stroke={a} strokeWidth="2" fill="none"/><path d="M-4 103L0 117L4 103Z" fill="#dfb98a"/></g></g>})}
    </>}
    {kind==="cosmos" && <>
      {stars}
      <g data-motion-layer="nebula" transform="translate(810 400)"><ellipse rx="610" ry="260" fill={url("sun")} opacity=".24" transform="rotate(-26)"/>{seq(20).map(i=><ellipse key={i} rx={110+i*25} ry={42+i*8} transform={"rotate("+(-40+i*2.2)+")"} stroke={i%3===0?a:c} strokeWidth={i%3===0?2:.65} opacity={.09+i*.012} fill="none"/>)}</g>
      <g data-mobile-anchor="planet" transform="translate(1080 235)"><g data-motion-layer="planet" style={phase(1,13)}><circle r="114" fill={url("planet")}/><path d="M-108-16Q-15 25 106-18M-91 51Q0 68 92 40" fill="none" stroke={a} strokeWidth="7" opacity=".25"/><ellipse rx="193" ry="42" transform="rotate(-26)" fill="none" stroke={url("gold")} strokeWidth="11"/><ellipse rx="212" ry="54" transform="rotate(-26)" fill="none" stroke={a} strokeWidth="1.5" opacity=".55"/></g></g>
      <g transform="translate(320 250)"><g data-motion-layer="satellite" style={phase(2,17)}><circle r="35" fill={url("planet")}/><circle r="60" fill={url("sun")} opacity=".22"/></g></g>
      {seq(5).map(i=><g key={i} transform={"translate("+(variation(i,5)*1390)+" "+(50+variation(i,3)*510)+")"}><g data-motion-layer="meteor" data-motion-detail={i%3?"extra":"key"} style={phase(i,10)}><path d="M-180 80L0 0" stroke={a} strokeWidth="2" opacity=".65"/><circle r="3.5" fill="#fff"/></g></g>)}
      <path d="M0 850Q720 650 1440 850V900H0Z" fill={d} opacity=".7"/>
    </>}
    {kind==="sunset" && <>
      <g data-mobile-anchor="sunset"><g data-motion-layer="sunlift"><circle cx="1010" cy="310" r="218" fill={url("sun")} opacity=".64"/><circle cx="1010" cy="310" r="106" fill="#ffb995"/><path d="M910 340H1110M918 359H1100M939 381H1081" stroke={c} strokeWidth="8" opacity=".55"/></g></g>
      {cloud(340,195,1.15,0)}{cloud(1160,198,.8,2)}
      <path d="M0 575Q300 560 690 578T1440 572V900H0Z" fill={url("water")}/>
      <ellipse data-motion-layer="reflection" cx="1010" cy="690" rx="225" ry="120" fill={url("sun")} opacity=".7"/>
      {seq(11).map(i=><g key={i} data-motion-layer={i%2?"wave":"wave2"} data-motion-detail={i%3?"extra":"key"} style={phase(i,9)}><path d={"M-100 "+(598+i*29)+"Q70 "+(576+i*29)+" 260 "+(598+i*29)+"T680 "+(598+i*29)+"T1100 "+(598+i*29)+"T1540 "+(598+i*29)} stroke={i%2?a:b} strokeWidth={i%3===0?3:1.5} fill="none" opacity={.28+i*.03}/></g>)}
      <g data-motion-layer="sail" style={phase(1,15)} transform="translate(720 585)"><path d="M-60 22Q0 50 67 22Z" fill={d}/><path d="M0-68V22" stroke={a} strokeWidth="2"/><path d="M-4-64L-4 16H-50Z" fill="#fff0d9"/><path d="M4-48V16H44Z" fill={b}/></g>
      <path d="M0 827Q240 788 410 861Q680 906 920 851T1440 810V900H0Z" fill={d}/>
      {palms(113,588,1.07,1)}{palms(41,666,.76,2)}<g transform="translate(1440 0) scale(-1 1)">{palms(90,608,.94,3)}</g>
    </>}
    {kind==="pearls" && <>
      <g data-motion-layer="bokeh">{seq(25).map(i=><circle key={i} cx={variation(i,3)*1440} cy={variation(i,8)*900} r={12+variation(i,5)*78} fill={url("sun")} opacity=".35"/>)}</g>
      <g fill="none" stroke={url("gold")} opacity=".7">{seq(7).map(i=><path key={i} strokeWidth={i%2===0?1.8:.6} d={"M"+(80+i*24)+" 910V"+(370+i*10)+"Q"+(80+i*24)+" "+(70+i*22)+" 720 "+(25+i*25)+"Q"+(1360-i*24)+" "+(70+i*22)+" "+(1360-i*24)+" "+(370+i*10)+"V910"}/>)}</g>
      <g data-motion-layer="strings" style={phase(1,12)}>{seq(11).map(i=>{const x=40+i*136;return <g key={i}><path d={"M"+x+" -10Q"+(x-20)+" 135 "+x+" "+(155+(i%4)*35)} stroke={url("gold")} fill="none" opacity=".62"/>{seq(4).map(j=><circle key={j} cx={x-Math.sin(j)*9} cy={30+j*(42+(i%4)*10)} r={j===3?10:4+j*1.6} fill={url("pearl")}/>)}</g>})}</g>
      {seq(18).map(i=><g key={i} transform={"translate("+(variation(i,6)*1440)+" "+(140+variation(i,9)*690)+")"}><g data-motion-layer="pearl" data-motion-detail={i%3?"extra":"key"} style={phase(i,11)}><circle r={6+variation(i,1)*15} fill={url("pearl")} stroke="#fff7db" strokeWidth=".6"/><path d="M0-13V13M-13 0H13" stroke="#fff2cf" strokeWidth=".85" opacity=".5"/></g></g>)}
      <g opacity=".65" stroke={url("gold")} fill="none">{seq(4).map(i=><path key={i} d={"M0 "+(805+i*20)+"Q260 "+(690+i*35)+" 460 "+(840+i*15)+"T960 "+(835+i*18)+"T1440 "+(755+i*24)} strokeWidth="2"/>)}</g>
    </>}
  </svg>;
}
