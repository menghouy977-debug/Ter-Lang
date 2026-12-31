"use client";

import { useId } from "react";
import type { CSSProperties } from "react";
import styles from "./WeekdayArtwork.module.css";

export type SceneKind = "sunrise" | "petals" | "aurora" | "conservatory" | "cosmos" | "sunset" | "pearls";

const colors: Record<SceneKind,[string,string,string,string]> = {
  sunrise:["#fcd892","#d5894a","#9d5260","#352333"],
  petals:["#ffdbda","#e398af","#925d91","#47273e"],
  aurora:["#bbe9ff","#78bada","#a8a4e9","#202b49"],
  conservatory:["#e9e4b0","#8cbb93","#438a65","#102f25"],
  cosmos:["#dddfff","#94acd4","#7887bd","#16263d"],
  sunset:["#ffe2bd","#dba28c","#bd8791","#39252d"],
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
  const lotus=(x:number,y:number,size:number,i:number,royal=false)=><g key={i} transform={"translate("+x+" "+y+") scale("+size+")"}>
    <g data-motion-layer="lotus-sway" data-motion-detail={i%2?"extra":"key"} style={phase(i,9)}>
      {!royal&&<><ellipse cy="19" rx="80" ry="15" fill="#396f83" opacity=".8"/><path d="M0 19L53 13Q71 25 80 19Q65 36 0 33Z" fill="#5b9ea2" opacity=".6"/><path d="M-65 20Q-10 6 49 18" fill="none" stroke="#91d5ce" strokeWidth="1.1" opacity=".55"/></>}
      <g stroke={a} strokeWidth=".65" fill={url("petal")} opacity=".94">
        {[-69,-48,-27,0,27,48,69].map((rot,n)=><path key={n} transform={"rotate("+rot+" 0 12)"} d="M0 13C-27 2-24-27 0-61C24-27 27 2 0 13Z"/>)}
      </g>
      <g fill={url("lotusInner")} stroke="#efe5ff" strokeWidth=".55">
        {[-64,-34,0,34,64].map((rot,n)=><path key={n} transform={"rotate("+rot+" 0 18)"} d="M0 18C-21 8-18-14 0-42C18-14 21 8 0 18Z"/>)}
      </g>
      <path d="M-9 13Q0-3 9 13Q9 21 0 22Q-9 21-9 13Z" fill="#fff0b7" stroke="#dfc88f" strokeWidth=".7"/>
      <circle cx="-3" cy="12" r="1.3" fill="#f1c878"/><circle cx="2" cy="10" r="1.2" fill="#f1c878"/>
    </g>
  </g>;
  const orchid=(x:number,y:number,size:number,angle:number,i:number)=><g key={i} transform={"translate("+x+" "+y+") rotate("+angle+") scale("+size+")"}>
    <g data-motion-layer={i%5===0?"orchid-sway":undefined} style={phase(i,8)}>
      <path d="M0 4C-12-24-9-51 1-55C12-48 15-19 0 4Z" fill={url("orchidPetal")} stroke="#eac2a2" strokeWidth=".8"/>
      <path d="M0 6C-47-29-69-8-49 19Q-29 37 0 6Z" fill={url("orchidPetal")} stroke="#eac2a2" strokeWidth=".8"/>
      <path d="M0 6C47-29 69-8 49 19Q29 37 0 6Z" fill={url("orchidPetal")} stroke="#eac2a2" strokeWidth=".8"/>
      <path d="M0 6Q-42 14-31 39Q-18 50 0 18Q18 50 31 39Q42 14 0 6Z" fill={url("petal")} stroke="#ffe6d3" strokeWidth=".7"/>
      <path d="M-9 8Q-20 27 0 37Q20 27 9 8Q0 17-9 8Z" fill={url("orchidLip")} stroke="#f9c4bd" strokeWidth=".8"/>
      <g stroke="#d89396" opacity=".7" fill="none" strokeWidth=".9"><path d="M0 4Q-20-5-41 4M0 4Q20-5 41 4M0 0V-37M-5 12Q-7 23 0 29M5 12Q7 23 0 29"/></g>
      <circle cy="7" r="4.3" fill="#fff1c9"/><circle cy="7" r="1.5" fill="#d08b76"/>
    </g>
  </g>;
  const fern=(x:number,y:number,size:number,angle:number,i:number)=><g key={i} transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
    <g data-motion-layer={i<10||i>=60?"garden-frond":undefined} data-motion-detail={i%2?"extra":"key"} style={phase(i,9)}>
      <path d="M0 5Q-36-116 5-229" stroke={url("gold")} strokeWidth="1.7" fill="none" strokeLinecap="round"/>
      {seq(7).map(n=>{const py=-22-n*27,px=-13*Math.sin(n*.42),s=1-n*.085;return <g key={n} transform={`translate(${px} ${py}) scale(${s})`}>
        {[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`}><path d="M0 0C22-43 59-56 82-42C71-8 38 9 0 0Z" fill={url("foliage")} stroke="#9ebc91" strokeWidth=".75"/>
        <path d="M0 0Q41-20 81-42M21-10L36-36M43-21L63-19" stroke="#d9d1a0" strokeWidth=".65" fill="none" opacity=".73"/></g>)}
      </g>})}
      <path d="M2-208Q-16-245 11-266Q26-235 2-208Z" fill={url("foliage")} stroke="#d1dbc0" strokeWidth=".8"/>
    </g>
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
      <radialGradient id={gradient("lotusInner")} cx=".33" cy=".25"><stop stopColor="#fffaf9"/><stop offset=".38" stopColor="#f6d5ee"/><stop offset="1" stopColor="#a998d7"/></radialGradient>
      <radialGradient id={gradient("orchidPetal")} cx=".32" cy=".24"><stop stopColor="#fff7e8"/><stop offset=".43" stopColor="#ffd1b4"/><stop offset=".78" stopColor="#e7a498"/><stop offset="1" stopColor="#b8757e"/></radialGradient>
      <linearGradient id={gradient("orchidLip")} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#fff1cf"/><stop offset=".48" stopColor="#eeb0a1"/><stop offset="1" stopColor="#b7748b"/></linearGradient>
      <linearGradient id={gradient("glass")} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#b0c7a3" stopOpacity=".16"/><stop offset=".46" stopColor="#346d56" stopOpacity=".38"/><stop offset="1" stopColor="#102d25" stopOpacity=".72"/></linearGradient>
      <linearGradient id={gradient("foliage")} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e1e5b3"/><stop offset=".27" stopColor="#8fb98d"/><stop offset=".57" stopColor="#3c8765"/><stop offset="1" stopColor="#174b35"/></linearGradient>
      <linearGradient id={gradient("beam")} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff2b0" stopOpacity=".65"/><stop offset="1" stopColor="#c5dfb4" stopOpacity="0"/></linearGradient>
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
    {kind==="conservatory" && <>
      {/* Architectural glasshouse, warm sunbeams, and independently swaying fronds. */}
      <g data-mobile-anchor="conservatory" transform="translate(975 350)">
        <g opacity=".8">
          <path d="M-274 410V-50Q-274-310 0-310Q274-310 274-50V410Z" fill={url("glass")} stroke={url("gold")} strokeWidth="2.6"/>
          <path d="M-248 410V-45Q-248-283 0-283Q248-283 248-45V410" fill="none" stroke="#e9d3a2" strokeWidth="1" opacity=".85"/>
          <path d="M-213 410V-20Q-213-240 0-240Q213-240 213-20V410" fill="none" stroke="#a5c7ae" strokeWidth="1.7" opacity=".7"/>
          {[-178,-90,0,90,178].map(x=><path key={x} d={`M${x} 408V-145Q${x} -220 0-283`} fill="none" stroke={url("gold")} strokeWidth=".85" opacity=".63"/>)}
          {[-65,55,175,295].map(y=><path key={y} d={`M-248 ${y}H248`} stroke="#b1d0b2" strokeWidth="1.1" opacity=".45"/>)}
          <circle cy="-196" r="47" fill={url("gold")} opacity=".14"/>
          <circle cy="-196" r="41" fill="none" stroke={url("gold")} strokeWidth="1.4"/>
          <path d="M0-237L13-210L41-196L13-182L0-155L-13-182L-41-196L-13-210Z" stroke={url("gold")} fill="none" strokeWidth="1.1"/>
          <circle cy="-196" r="7" fill="#fff0c4" opacity=".8"/>
        </g>
        <g data-motion-layer="garden-light" style={phase(2,13)} opacity=".75">
          <ellipse cx="44" cy="-120" rx="245" ry="224" fill={url("sun")} opacity=".34"/>
          <path d="M-100-282L-52-288L245 410H72Z" fill={url("beam")} opacity=".45"/>
          <path d="M-187-220L-156-249L150 410H-12Z" fill={url("beam")} opacity=".24"/>
        </g>
        <g opacity=".78">{fern(-245,325,1.12,-20,0)}{fern(251,326,1.06,23,1)}{fern(-208,408,1.35,-36,2)}{fern(196,400,1.38,38,3)}</g>
        <g fill="none" stroke={url("gold")} strokeWidth="1.1" opacity=".8"><path d="M-290 410Q-165 370-65 398T290 410"/><path d="M-290 425Q-165 387-65 414T290 425"/></g>
      </g>
      <g data-mobile-anchor="garden-canopy">
        <g data-motion-layer="garden-canopy" style={phase(4,12)}>
          <path d="M0 6Q208 36 343 183T623 120M1440 12Q1250 30 1118 141T945 60" fill="none" stroke={url("gold")} strokeWidth="2" opacity=".62"/>
          {seq(7).map(i=><g key={i}>{fern(42+i*80,20+Math.sin(i*.62)*75,.55+variation(i,8)*.24,135+i*3,i+10)}{fern(1398-i*62,15+Math.sin(i*.68)*48,.52+variation(i,9)*.23,-135-i*4,i+30)}</g>)}
        </g>
      </g>
      <g opacity=".68">{fern(85,880,1.45,-24,60)}{fern(160,915,1.16,28,61)}{fern(1350,880,1.45,28,62)}{fern(1285,915,1.10,-36,63)}</g>
      <g data-motion-layer="bokeh" style={phase(3,13)}>{seq(17).map(i=><circle key={i} cx={60+variation(i,2)*1320} cy={75+variation(i,4)*745} r={8+variation(i,6)*34} fill={url("sun")} opacity={.17+variation(i,1)*.20}/>)}</g>
      {seq(14).map(i=><g key={i} transform={`translate(${80+variation(i,11)*1280} ${90+variation(i,6)*690})`}><g data-motion-layer="firefly" data-motion-detail={i%2?"extra":"key"} style={phase(i,7)}><circle r="16" fill={url("sun")} opacity=".66"/><circle r="2.5" fill="#fff4c7"/><path d="M0-8V8M-8 0H8" stroke="#f8e7bb" strokeWidth=".7" opacity=".55"/></g></g>)}
    </>}
    {kind==="cosmos" && <>
      {stars}
      <g transform="translate(720 160)">
        <circle r="140" fill={url("sun")} opacity=".42"/>
        <g stroke="#cfdbff" opacity=".5" fill="none" data-motion-layer="lotus-halo" style={phase(0,20)}><circle r="102" strokeWidth="1"/><circle r="119" strokeWidth=".6" strokeDasharray="3 9"/>{seq(12).map(i=><path key={i} transform={"rotate("+i*30+")"} d="M0-109Q-8-119 0-128Q8-119 0-109Z" fill="#e7dfff" strokeWidth=".5"/>)}</g>
        {lotus(0,-3,1.1,0,true)}
      </g>
      <g transform="translate(0 20)" opacity=".82" fill="none" stroke="#8aa6d0">
        <path d="M0 40Q190 160 372 56T742 62T1100 56T1440 44" strokeWidth="1.25"/>
        <path d="M0 64Q190 184 372 80T742 86T1100 80T1440 68" strokeWidth=".65"/>
      </g>
      <g opacity=".55">{seq(15).map(i=><circle key={i} cx={50+variation(i,7)*1340} cy={55+variation(i,9)*590} r={6+variation(i,3)*24} fill={url("sun")}/>)}</g>
      <path d="M0 635Q200 603 415 651T840 632T1440 640V900H0Z" fill={url("water")} opacity=".78"/>
      <g data-motion-layer="lotus-ripple" style={phase(1,8)} stroke="#a6cbea" strokeLinecap="round" fill="none" opacity=".58">
        {seq(8).map(i=><path key={i} d={"M-30 "+(665+i*29)+"Q180 "+(643+i*29)+" 390 "+(665+i*29)+"T830 "+(665+i*29)+"T1250 "+(665+i*29)+"T1500 "+(665+i*29)} strokeWidth={i%3===0?2:1}/>)}
      </g>
      {lotus(175,730,1.05,1)}{lotus(405,850,.72,2)}{lotus(730,779,.82,3)}{lotus(1050,844,.95,4)}{lotus(1290,697,1.20,5)}
      {seq(10).map(i=><g key={i} transform={"translate("+(100+variation(i,11)*1240)+" "+(250+variation(i,6)*480)+")"}><g data-motion-layer="firefly" data-motion-detail={i%2?"extra":"key"} style={phase(i,8)}><circle r="13" fill={url("sun")} opacity=".5"/><circle r="2.1" fill="#fff4c9"/></g></g>)}
    </>}
    {kind==="sunset" && <>
      <g data-motion-layer="bokeh" style={phase(1,12)}>{seq(18).map(i=><circle key={i} cx={variation(i,3)*1440} cy={variation(i,8)*900} r={15+variation(i,5)*70} fill={url("sun")} opacity=".33"/>)}</g>
      <g data-motion-layer="orchid-canopy" style={phase(0,11)} fill="none" stroke={url("gold")} opacity=".9">
        <path d="M-60 56Q230 165 440 44Q720 176 1000 44Q1210 165 1500 56" strokeWidth="2.4"/>
        <path d="M-40 87Q230 192 440 75Q720 208 1000 75Q1210 192 1480 87" strokeWidth="1.05"/>
        {seq(15).map(i=>{const x=40+i*97,y=45+Math.abs(i-7)*6;return <g key={i} transform={"translate("+x+" "+y+")"}><path d="M0 0Q-14 28 9 91" strokeWidth="1.6"/><path d="M-5 27Q-34 12-29 39Q-18 49-5 27ZM3 53Q30 39 27 65Q14 75 3 53Z" fill={url("gold")} opacity=".62"/>{orchid(8,85,.55+(i%3)*.1,Math.sin(i)*18,i)}{orchid(-8,50,.38,20,i+20)}</g>})}
      </g>
      <g transform="translate(720 120)" data-motion-layer="orchid-canopy" style={phase(4,13)}>
        <path d="M-163-12Q0-75 163-12Q96 46 0 12Q-96 46-163-12Z" stroke={url("gold")} strokeWidth="1.7" fill="none"/>
        {orchid(-72,2,.92,-22,40)}{orchid(55,2,.92,22,41)}{orchid(-8,40,1.12,0,42)}
      </g>
      <g data-motion-layer="orchid-silk" style={phase(2,12)}><path d="M-130 402Q160 223 372 402T860 378T1540 372L1540 450Q1110 620 840 454T370 466Q160 282-130 486Z" fill={url("aurora")} opacity=".36"/><path d="M-130 486Q160 282 370 466T840 454T1540 450" fill="none" stroke={url("gold")} strokeWidth="1.7" opacity=".76"/></g>
      <g stroke={url("gold")} fill="none" opacity=".57"><path d="M0 860Q110 680 255 752T680 858T1160 774T1440 742" strokeWidth="2"/><path d="M0 882Q120 710 265 775T680 879T1160 796T1440 764" strokeWidth="1"/></g>
      {orchid(122,760,.96,-25,50)}{orchid(220,802,.72,12,51)}{orchid(1318,760,.96,25,52)}{orchid(1210,802,.72,-12,53)}
      {seq(12).map(i=><g key={i} transform={"translate("+(60+variation(i,5)*1320)+" "+(180+variation(i,7)*640)+")"}><g data-motion-layer="orchid-petal" data-motion-detail={i%2?"extra":"key"} style={phase(i,13)}><path d="M0-11C19-17 22-1 7 9Q0 18-7 9Q-19-1 0-11Z" fill={url("orchidPetal")} stroke="#f9d4bf" strokeWidth=".6"/></g></g>)}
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
