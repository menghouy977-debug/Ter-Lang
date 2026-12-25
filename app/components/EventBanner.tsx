import { useRef } from "react";
import { useInView } from "framer-motion";
import { occasions, type GalleryEvent } from "../../lib/albums/events";
import { useLanguage } from "./LanguageContext";
import styles from "./EventBanner.module.css";
export default function EventBanner({ event }: { event: GalleryEvent }) {
  const { language } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.2 });
  const theme = occasions.find(([id]) => id === event.id);
  const color = theme?.[6] ?? "#793859";
  return (
    <div
      ref={ref}
      data-visible={visible}
      className={styles.banner}
      style={{
        backgroundImage:
          "radial-gradient(ellipse at top left, " +
          color +
          ", transparent 80%),linear-gradient(110deg,#1e1523,#231524)",
      }}
    >
      <span aria-hidden="true" className={styles.emblem}>
        {event.emoji}
      </span>
      <h3>{event[language]}</h3>
      <div className={styles.art} aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <span
            key={i}
            style={{
              left: ((i * 37) % 91) + "%",
              top: ((i * 53) % 75) + "%",
              animationDelay: -(i * 0.43) + "s",
            }}
          >
            {i % 3 === 0
              ? (theme?.[4] ?? "✨")
              : i % 3 === 1
                ? "✦"
                : (theme?.[5] ?? "♡")}
          </span>
        ))}
      </div>
    </div>
  );
}
