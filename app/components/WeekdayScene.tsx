"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { WeekdayThemeId } from "../../config/festivalThemes";
import { useStory } from "./StoryProvider";
import { useIntensity } from "./Intensity";
import WeekdayArtwork, {type SceneKind} from "./WeekdayArtwork";
import styles from "./WeekdayScene.module.css";

const scenes: Record<WeekdayThemeId,SceneKind> = {
  "weekday-monday":"sunrise",
  "weekday-tuesday":"petals",
  "weekday-wednesday":"aurora",
  "weekday-thursday":"moon",
  "weekday-friday":"cosmos",
  "weekday-saturday":"sunset",
  "weekday-sunday":"pearls",
};

/** Original layered vector scenes, with ambient particles and motion paused offscreen. */
export default function WeekdayScene({theme, preview = false}: {theme: WeekdayThemeId; preview?: boolean}) {
  const {decor} = useStory();
  const custom = useIntensity();
  const level = (preview ? "" : custom) || decor.level;
  const scene = scenes[theme];
  const count = level === "full" ? 24 : level === "light" ? 8 : 16;
  const ref=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(true);
  useEffect(()=>{
    const elem=ref.current;
    const observerClass=elem?.ownerDocument.defaultView?.IntersectionObserver;
    if (!elem || !observerClass) return;
    const observer=new observerClass(([entry])=>setVisible(entry.isIntersecting),{rootMargin:"0px",threshold:.04});
    observer.observe(elem);
    return ()=>observer.disconnect();
  },[]);
  return <div ref={ref} aria-hidden="true" data-weekday-scene={scene} data-scene-paused={!visible} data-motion={decor.effect === "still" ? "still" : level} className={styles.scene}>
    <WeekdayArtwork kind={scene}/>
    <div className={styles.particles}>
      {Array.from({length:count}, (_,i) => <i key={i} style={{
        "--x": (i * 37 + 9) % 100 + "%",
        "--y": (i * 23 + 11) % 96 + "%",
        "--size": (3 + (i * 7) % 8) + "px",
        "--delay": -(i * 1.7) + "s",
        "--duration": (9 + (i * 3) % 12) + "s",
        "--drift": ((i % 2 ? -1 : 1) * (30 + (i * 13) % 70)) + "px",
      } as CSSProperties}/>)}
    </div>
  </div>;
}
