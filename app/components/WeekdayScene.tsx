"use client";

import type { CSSProperties } from "react";
import type { WeekdayThemeId } from "../../config/festivalThemes";
import { useStory } from "./StoryProvider";
import { useIntensity } from "./Intensity";
import styles from "./WeekdayScene.module.css";

const scenes = {
  "weekday-monday": { kind: "sunrise", motif: "✧" },
  "weekday-tuesday": { kind: "petals", motif: "❀" },
  "weekday-wednesday": { kind: "aurora", motif: "✦" },
  "weekday-thursday": { kind: "moon", motif: "✧" },
  "weekday-friday": { kind: "cosmos", motif: "✦" },
  "weekday-saturday": { kind: "sunset", motif: "◇" },
  "weekday-sunday": { kind: "pearls", motif: "○" },
} as const;

/** Deterministic CSS motion: no extra downloads, timers, or pointer interception. */
export default function WeekdayScene({theme, preview = false}: {theme: WeekdayThemeId; preview?: boolean}) {
  const {decor} = useStory();
  const custom = useIntensity();
  const level = (preview ? "" : custom) || decor.level;
  const scene = scenes[theme];
  const count = level === "full" ? 24 : level === "light" ? 8 : 16;
  return <div aria-hidden="true" data-weekday-scene={scene.kind} data-motion={decor.effect === "still" ? "still" : level} className={styles.scene}>
    <div className={styles.halo} />
    <div className={styles.arch} />
    <div className={styles.orb} />
    <div className={styles.ribbon} />
    <div className={styles.ribbon2} />
    <div className={styles.particles}>
      {Array.from({length:count}, (_,i) => <i key={i} style={{
        "--x": (i * 37 + 9) % 100 + "%",
        "--y": (i * 23 + 11) % 96 + "%",
        "--size": (7 + (i * 7) % 15) + "px",
        "--delay": -(i * 1.7) + "s",
        "--duration": (9 + (i * 3) % 12) + "s",
        "--drift": ((i % 2 ? -1 : 1) * (30 + (i * 13) % 70)) + "px",
      } as CSSProperties}>{scene.motif}</i>)}
    </div>
  </div>;
}