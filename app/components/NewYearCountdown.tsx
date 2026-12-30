"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { newYearMoment, type NewYearMoment } from "../../lib/newYearCountdown";
import { useLanguage } from "./LanguageContext";
import { useStory } from "./StoryProvider";
import styles from "./NewYearCountdown.module.css";

export default function NewYearCountdown() {
  const { language } = useLanguage();
  const { features } = useStory();
  const [moment, setMoment] = useState<NewYearMoment | null>(null);
  useEffect(() => {
    let timer: number | undefined;
    const tick = () => {
      window.clearTimeout(timer);
      timer = undefined;
      const now = Date.now();
      const next = newYearMoment(now);
      setMoment(next);
      // A mounted countdown alone updates; no page-wide timer or background polling.
      if (!document.hidden && next?.phase === "countdown")
        timer = window.setTimeout(tick, Math.max(10, 1000 - now % 1000));
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pageshow", tick);
    };
  }, []);
  if (!moment) return null;
  return <NewYearCard moment={moment} en={language === "en"} message={language === "en" ? features.newYearGreetingEn : features.newYearGreetingKm}/>;
}

export function NewYearCard({ moment, en, message, preview = false }: { moment: NewYearMoment; en: boolean; message?: string; preview?: boolean }) {
  const headingId = useId();
  const counting = moment.phase === "countdown";
  const digits = new Intl.NumberFormat(en ? "en" : "km", { minimumIntegerDigits:2, useGrouping:false });
  return (
    <section className={preview ? styles.preview : styles.section} aria-labelledby={headingId} data-new-year-phase={preview ? undefined : moment.phase} data-new-year={preview ? undefined : moment.year} data-new-year-preview={preview ? moment.phase : undefined}>
      <div className={styles.card}>
        <div className={styles.decoration} aria-hidden="true">
          <i/><i/><i/><i/><i/><i/>
          <div className={styles.orbit}/>
          <div className={styles.shimmer}/>
        </div>
        <div className={styles.copy}>
          <p className={styles.kicker}><span aria-hidden="true">✦</span> {counting ? (en ? "New Year’s Eve · Cambodia time" : "រាត្រីឆ្លងឆ្នាំ · ម៉ោងកម្ពុជា") : (en ? "The first day of a new year" : "ថ្ងៃដំបូងនៃឆ្នាំថ្មី")}</p>
          <h2 id={headingId}>{counting ? (en ? "A new year awaits" : "រង់ចាំឆ្នាំថ្មី") : (en ? "A new chapter begins" : "ជំពូកថ្មីចាប់ផ្តើម")}</h2>
          <p className={styles.description} data-new-year-message>{counting ? (en ? "One more year of memories, and a whole new year to make them." : "ឆ្នាំមួយទៀតនៃអនុស្សាវរីយ៍ និងឆ្នាំថ្មីសម្រាប់បង្កើតអនុស្សាវរីយ៍បន្ថែម។") : (message?.trim() || (en ? "Here’s to another year of moments worth remembering." : "សូមឱ្យឆ្នាំថ្មីពោរពេញដោយអនុស្សាវរីយ៍ដែលគួរចងចាំ។"))}</p>
          {!preview && <Link href="/gallery" className={styles.link}>{en ? "Revisit our memories" : "រំលឹកអនុស្សាវរីយ៍"} <span aria-hidden="true">↗</span></Link>}
        </div>
        <div className={styles.clock}>
          <p className={styles.year}>{moment.year}</p>
          {counting ? <div className={styles.digits} role="timer" aria-label={en ? "Time until New Year in Cambodia" : "ពេលវេលានៅសល់ដល់ឆ្នាំថ្មីនៅកម្ពុជា"}>
            {([["hours",moment.hours,en?"Hours":"ម៉ោង"],["minutes",moment.minutes,en?"Minutes":"នាទី"],["seconds",moment.seconds,en?"Seconds":"វិនាទី"]] as const).map(([key,value,label])=><div key={key} className={styles.number}><strong data-countdown-unit={key}>{digits.format(value)}</strong><span>{label}</span></div>)}
          </div> : <div className={styles.wish}><span aria-hidden="true">✦</span> {en ? "Happy New Year!" : "សួស្តីឆ្នាំថ្មី!"} <span aria-hidden="true">✦</span></div>}
        </div>
      </div>
    </section>
  );
}
