"use client";

import { useId } from "react";
import type { CSSProperties } from "react";
import styles from "./WeekdayArtwork.module.css";

export type SceneKind = "sunrise" | "petals" | "aurora" | "moon" | "cosmos" | "sunset" | "pearls";

const colors: Record<SceneKind,[string,string,string,string]> = {
  sunrise:["#fcd892","#d5894a","#9d5260","#352333"],
  petals:["#ffdbda","#e398af","#925d91","#47273e"],
  aurora:["#bbe9ff","#78bada","#a8a4e9","#202b49"],
  moon:["#f1d2fe","#a783e7","#6e5fcb","#292040"],
  cosmos:["#fce0b8","#bc8868","#985d83","#251a34"],
  sunset:["#ffd6c0","#d26777","#a63f6a","#3e1f34"],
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
  const peony=(x:number,y:number,size:number,i:number)=><g key={i} transform={"translate("+x+" "+y+") scale("+size+")"}>
    <g data-motion-layer={i%4===0?"flower":undefined} style={phase(i,8)}>
      {seq(10).map(n=><ellipse key={n} cy="-21" rx="15" ry="29" transform={"rotate("+n*36+")"} fill={url("petal")} stroke={b} strokeWidth=".65"/>)}
      {seq(7).map(n=><ellipse key={n} cy="-13" rx="10" ry="19" transform={"rotate("+(n*360/7+13)+")"} fill={url("pearl")} opacity=".86"/>)}
      <circle r="8" fill={url("gold")}/>{seq(7).map(n=><circle key={n} cx={Math.cos(n*Math.PI*2/7)*5} cy={Math.sin(n*Math.PI*2/7)*5} r="1.4" fill="#fff5d7"/>)}
    </g>
  </g>;
  const butterfly=(x:number,y:number,s:number,i:number)=><g key={i} transform={"translate("+x+" "+y+") scale("+s+")"}>
    <g data-motion-layer="butterfly" data-motion-detail={i%2?"extra":"key"} style={phase(i,10)}>
      <g data-motion-layer="flutter" data-wing="left"><path d="M0 0C-12-48-65-86-76-47C-92-8-44 6-22 9C-59 5-58 49-33 45Q-8 32 0 0Z" fill={url("petal")} stroke={a} strokeWidth="1.2"/><path d="M-5 0Q-32-30-66-44M-18 8Q-39 25-40 39M-23-14Q-44-18-65-9" stroke={url("gold")} strokeWidth="1.2" fill="none"/></g>
      <g data-motion-layer="flutter" data-wing="right"><path d="M0 0C12-48 65-86 76-47C92-8 44 6 22 9C59 5 58 49 33 45Q8 32 0 0Z" fill={url("petal")} stroke={a} strokeWidth="1.2"/><path d="M5 0Q32-30 66-44M18 8Q39 25 40 39M23-14Q44-18 65-9" stroke={url("gold")} strokeWidth="1.2" fill="none"/></g><path d="M0-11V29M0-9Q-8-24-18-22M0-9Q8-24 18-22" stroke="#e8d4bb" strokeWidth="2" strokeLinecap="round" fill="none"/>
    </g>
  </g>;
  const candle=(x:number,y:number,s:number,i:number)=><g key={i} transform={"translate("+x+" "+y+") scale("+s+")"}>
    <ellipse cx="0" cy="-73" rx="59" ry="74" fill={url("sun")} opacity=".55" data-motion-layer="flame-glow" data-motion-detail={i%2?"extra":"key"} style={phase(i,5)}/>
    <rect x="-14" y="-55" width="28" height="102" rx="5" fill={url("gold")}/><ellipse cy="-55" rx="14" ry="5" fill="#fff0d1"/><path d="M-8-50V-16Q-3-4 0-18V-41M5-48V-30" stroke="#fff5df" strokeWidth="3" strokeLinecap="round"/>
    <path d="M0-58C-22-82 3-106 4-117C9-95 25-81 0-58Z" fill="#ffca7b" data-motion-layer="flame" data-motion-detail={i%2?"extra":"key"} style={phase(i,2)}/><path d="M0-58Q-8-75 1-88Q8-75 0-58Z" fill="#fff8dc"/>
    <ellipse cy="48" rx="27" ry="5" fill={url("gold")}/><path d="M0 49V82M-22 84H22" stroke={url("gold")} strokeWidth="7" strokeLinecap="round"/>
  </g>;
  const heart=(x:number,y:number,s:number,i:number)=><g key={i} transform={"translate("+x+" "+y+") scale("+s+")"}>
    <path d="M0 32C-29 9-45-19-26-31Q-10-40 0-20Q10-40 26-31C45-19 29 9 0 32Z" fill={url("petal")} stroke={url("gold")} strokeWidth="1.5" data-motion-layer="pearl" data-motion-detail={i%2?"extra":"key"} style={phase(i,10)}/>
  </g>;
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
      <g data-motion-layer="bokeh">{seq(20).map(i=><circle key={i} cx={variation(i,2)*1440} cy={variation(i,4)*900} r={20+variation(i,5)*65} fill={url("sun")} opacity=".3"/>)}</g>
      <g data-mobile-anchor="golden-bouquet" transform="translate(720 108)" fill="none" stroke={url("gold")}>
        <path d="M-260 80Q-130-40 0-4Q130-40 260 80" strokeWidth="2"/>
        {seq(12).map(i=><g key={i} transform={"translate("+(-242+i*44)+" "+(Math.abs(i-5.5)*12)+")"}><path d="M0 0Q-25-34-34-9Q-24 12 0 0Q31-11 27 15Q11 24 0 0Z" fill={url("gold")} opacity=".72"/></g>)}
        {peony(0,6,1.25,0)}{peony(-65,36,.8,1)}{peony(66,36,.8,2)}
      </g>
      <g opacity=".8">{seq(8).map(i=><g key={i}>{peony(85+i*72,95+Math.sin(i*.9)*56,.65+variation(i,5)*.45,i+3)}{peony(1355-i*68,120+Math.sin(i*.65)*64,.6+variation(i,6)*.52,i+20)}</g>)}</g>
      <g stroke={url("gold")} fill="none" opacity=".6"><path d="M0 830Q155 608 285 720T700 805T1440 690" strokeWidth="2"/><path d="M0 860Q170 645 315 764T780 835T1440 725" strokeWidth="1"/></g>
      {butterfly(280,250,.52,0)}{butterfly(1210,275,.53,1)}{butterfly(720,165,.47,2)}
      {seq(8).map(i=>heart(90+variation(i,1)*1250,430+variation(i,5)*300,.18+variation(i,7)*.12,i))}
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
      <g data-motion-layer="branch" style={phase(0,11)} stroke={url("gold")} fill="none" opacity=".8">
        <path d="M0 0Q150 50 210 220T430 350M1440 0Q1290 50 1230 220T1010 350M500 0Q575 100 670 110T940 0" strokeWidth="3"/>
        {seq(15).map(i=><g key={i} transform={"translate("+(50+i*95)+" "+(5+(i%4)*35)+")"}><path d="M0 0Q-25 45 0 92" stroke={a} strokeWidth="1.4"/>{peony(0,86,.42,i)}{peony(-14,58,.3,i+20)}<path d="M-8 25Q-40 19-29 46Q-17 48-8 25Z" fill={b} opacity=".6"/></g>)}
      </g>
      {butterfly(720,145,1.0,0)}{butterfly(310,245,.66,1)}{butterfly(1090,275,.75,2)}{butterfly(1180,700,.44,3)}{butterfly(250,680,.4,4)}
      <g opacity=".8">{seq(9).map(i=>peony(80+variation(i,4)*1280,680+variation(i,1)*180,.42+variation(i,2)*.42,i+35))}</g>
      <path d="M0 900Q270 740 520 844T1000 836T1440 750V900Z" fill={d} opacity=".52"/>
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
      <g stroke={url("gold")} fill="none" opacity=".65"><path d="M0 0Q220 160 440 55Q720 180 1000 55Q1220 160 1440 0" strokeWidth="2"/><path d="M0 28Q220 185 440 78Q720 204 1000 78Q1220 185 1440 28" strokeWidth="1"/></g>
      <path d="M0 0H340Q165 169 0 365ZM1440 0H1100Q1275 169 1440 365Z" fill={url("branch")} opacity=".64"/>
      <g transform="translate(720 100)" data-motion-layer="bokeh"><path d="M0 65C-55 20-93-20-56-49Q-22-70 0-22Q22-70 56-49C93-20 55 20 0 65Z" fill="none" stroke={url("gold")} strokeWidth="2.4"/><circle r="105" fill={url("sun")} opacity=".3"/></g>
      {candle(205,500,.9,0)}{candle(1235,500,.9,1)}{candle(640,160,.66,2)}{candle(800,160,.66,3)}{candle(90,650,.8,4)}{candle(1350,650,.8,5)}
      <g data-motion-layer="reflection" fill="none" stroke={url("gold")} opacity=".45">{seq(5).map(i=><path key={i} d={"M-10 "+(765+i*20)+"Q360 "+(708+i*23)+" 720 "+(765+i*20)+"T1450 "+(765+i*20)} strokeWidth="1.5"/>)}</g>
      {seq(7).map(i=>heart(variation(i,4)*1440,300+variation(i,6)*450,.18+variation(i,3)*.13,i))}
    </>}
    {kind==="sunset" && <>
      <g data-motion-layer="curtain" style={phase(0,12)}><path d="M-180 3Q260 350 610 105T1510 100L1510 170Q1180-10 850 205T-180 100Z" fill={url("aurora")} stroke={url("gold")} strokeWidth="1.2" opacity=".9"/></g>
      <g data-motion-layer="curtain2" style={phase(1,13)}><path d="M-80 660Q340 375 710 680T1510 610L1510 704Q1100 845 710 764T-80 760Z" fill={url("aurora2")} opacity=".54"/></g>
      {seq(5).map(i=><g key={i} transform={"translate("+(160+i*280)+" "+(75+(i%2)*55)+") scale("+(i===2?.92:.55)+")"}><g data-motion-layer="letter" data-motion-detail={i%2?"extra":"key"} style={phase(i,8)}><rect x="-70" y="-43" width="140" height="92" rx="11" fill="#f9e5ce" stroke={url("gold")} strokeWidth="2"/><path d="M-67-37L0 10L67-37M-67 42L-11 1M67 42L11 1" fill="none" stroke="#a97869" strokeWidth="1.5"/><circle r="18" cy="10" fill="#a73858" stroke="#d9a381" strokeWidth="2"/><path d="M0 20Q-19 4-8 1Q-1-2 0 5Q1-2 8 1Q19 4 0 20Z" fill="#ffd3b7"/></g></g>)}
      {seq(14).map(i=>heart(variation(i,5)*1440,100+variation(i,9)*720,.25+variation(i,2)*.35,i))}
      <g opacity=".8">{peony(115,735,.9,0)}{peony(190,780,.66,1)}{peony(1325,735,.9,2)}{peony(1250,785,.66,3)}</g>
    </>}
    {kind==="pearls" && <>
      <g data-motion-layer="bokeh">{seq(18).map(i=><circle key={i} cx={variation(i,3)*1440} cy={variation(i,8)*900} r={15+variation(i,5)*64} fill={url("sun")} opacity=".35"/>)}</g>
      <g transform="translate(720 22)"><g data-motion-layer="strings" style={phase(1,11)} stroke={url("gold")} fill="none">
        <path d="M0-90V17M0 18Q-95 19-152 103M0 18Q95 19 152 103M-152 103Q-70 142 0 112Q70 142 152 103" strokeWidth="4"/>
        <ellipse cy="95" rx="156" ry="38" strokeWidth="3.5"/>
        {seq(11).map(i=>{const x=(i-5)*30,h=45+(5-Math.abs(i-5))*8;return <g key={i}><path d={"M"+x+" 102v"+h} strokeWidth="1.4"/><path d={"M"+x+" "+(104+h)+"l-9 14 9 14 9-14Z"} fill={url("pearl")}/><circle cx={x} cy={112+h} r="2" fill="#fffaf2"/></g>})}
        <ellipse cy="108" rx="95" ry="20" strokeWidth="1"/>
      </g></g>
      <g stroke={url("gold")} fill="none" opacity=".6"><path d="M0 0Q180 160 360 60M1440 0Q1260 160 1080 60" strokeWidth="2"/><path d="M0 26Q180 186 360 86M1440 26Q1260 186 1080 86" strokeWidth="1"/></g>
      {seq(10).map(i=><g key={i}>{peony(75+i*48,107+variation(i,3)*90,.46+variation(i,4)*.27,i)}{peony(1365-i*48,102+variation(i,5)*85,.46+variation(i,7)*.27,i+18)}</g>)}
      {seq(13).map(i=><g key={i} transform={"translate("+(variation(i,6)*1440)+" "+(200+variation(i,9)*620)+")"}><g data-motion-layer="pearl" data-motion-detail={i%3?"extra":"key"} style={phase(i,11)}><circle r={5+variation(i,1)*11} fill={url("pearl")} stroke="#fff7db" strokeWidth=".6"/><path d="M0-12V12M-12 0H12" stroke="#fff2cf" strokeWidth=".8" opacity=".5"/></g></g>)}
      <path d="M0 875Q290 720 560 850T960 846T1440 790V900Z" fill={d} opacity=".28"/>
    </>}
  </svg>;
}
