"use client";
import type { GalleryDensity } from "./galleryDensity";
export default function GalleryDensityControl({density,choose,en}: {density:GalleryDensity;choose:(value:GalleryDensity)=>void;en:boolean}) {
  return <div className="gallery-density-control" data-gallery-density-control role="group" aria-label={en?"Gallery layout":"ប្លង់សាលរូបថត"}>
    {(["spacious","compact"] as const).map(mode=><button type="button" key={mode} aria-pressed={density===mode} data-gallery-density-choice={mode} onClick={()=>choose(mode)}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        {mode==="spacious" ? <><rect x="3" y="4" width="8" height="16" rx="1.5"/><rect x="13" y="4" width="8" height="16" rx="1.5"/></> : <>{[3,10,17].flatMap(x=>[4,11,18].map(y=><rect key={x+"-"+y} x={x} y={y} width="4" height="4" rx=".6"/>))}</>}
      </svg>
      <span>{mode==="spacious"?(en?"Large":"ធំ"):(en?"Compact":"តូច")}</span>
    </button>)}
  </div>;
}
