import { useRef, useState, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { occasions, type GalleryEvent } from "../../lib/albums/events";
import { useLanguage } from "./LanguageContext";
import EventScene from "./EventScene";
import styles from "./EventBanner.module.css";

export default function EventBanner({ event }: { event: GalleryEvent }) {
  const { language } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.12 });
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const theme = occasions.find(([id]) => id === event.id);
  const label =
    language === "en"
      ? paused
        ? "Play animation"
        : "Pause animation"
      : paused
        ? "ចាក់ចលនា"
        : "ផ្អាកចលនា";
  return (
    <div
      ref={ref}
      className={styles.banner}
      data-moving={visible && !paused && !reduced}
      style={{ "--tint": theme?.[6] ?? "#793859" } as CSSProperties}
    >
      <div className={styles.caption}>
        <span className={styles.emblem} aria-hidden="true">
          {event.emoji}
        </span>
        <h3>{event[language]}</h3>
      </div>
      <EventScene id={theme?.[0] ?? "custom"} />
      {!reduced && (
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setPaused(!paused)}
          aria-label={label + " · " + event[language]}
          title={label}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d={paused ? "M3 1L15 8L3 15Z" : "M3 2H6V14H3ZM10 2H13V14H10Z"}
            />
          </svg>
        </button>
      )}
    </div>
  );
}
