"use client";

import { useInView, useReducedMotion } from "framer-motion";
import { useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "./LanguageContext";
import { celebrationDate } from "../../lib/celebrationDates";
import styles from "./Celebration.module.css";

function Emblem({ anniversary }: { anniversary: boolean }) {
  return (
    <svg aria-hidden="true" className={styles.emblem} viewBox="0 0 160 122" fill="none">
      <g fill="#ffdc94">
        <path d="M21 33q2 12 10 13-8 1-10 13-2-12-10-13 8-1 10-13M136 17q2 12 10 13-8 1-10 13-2-12-10-13 8-1 10-13"/>
      </g>
      {anniversary ? (
        <g className={styles.pulse} strokeWidth="4" strokeLinejoin="round">
          <path fill="#ad385e" stroke="#ffb4c8" d="M71 100C-17 53 45-9 72 34C102-6 154 52 71 100Z"/>
          <path fill="#562337" fillOpacity=".6" stroke="#ffd788" d="M101 108C29 75 68 25 95 55C111 17 166 51 101 108Z"/>
          <path stroke="#ffe6d9" strokeLinecap="round" d="M34 46q0-11 12-14"/>
        </g>
      ) : (
        <>
          {[58,80,102].map(x => (
            <g key={x} transform={`translate(${x} ${x === 80 ? 0 : 9})`}>
              <path d="M0 33V55" stroke="#ffde9c" strokeWidth="6"/>
              <path className={styles.flame} fill="#ffcc69" d="M0 29Q-11 27 1 8Q12 28 0 29"/>
            </g>
          ))}
          <rect x="34" y="54" width="92" height="47" rx="9" fill="#e5869d"/>
          <path fill="#ffe4cf" d="M34 72V59Q34 48 46 48H114Q126 48 126 59V72Q116 84 107 70Q97 55 89 72Q80 90 71 72Q63 55 53 70Q44 84 34 72"/>
          <path stroke="#ffd697" strokeWidth="5" strokeLinecap="round" d="M22 103H138M42 90H118"/>
        </>
      )}
    </svg>
  );
}

export default function Celebration({ name, anniversary, date }: {
  date?: string;
  name: string;
  anniversary: boolean;
}) {
  const { language } = useLanguage();
  const en = language === "en";
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.2 });
  const [paused, setPaused] = useState(false);
  const greeting = anniversary
    ? en ? "Happy anniversary" : "រីករាយថ្ងៃខួបស្នេហា"
    : en ? "Happy birthday" : "រីករាយថ្ងៃកំណើត";
  const colors = anniversary
    ? ["#ffa8be", "#ed638f", "#ffd697"]
    : ["#ffd483", "#ff88ae", "#91eddc", "#caa7ff", "#ffad73"];

  return (
    <div ref={ref} className={styles.stage} data-paused={paused || !visible}>
      {!reduced && <div className={styles.sky} aria-hidden="true">
        {[12, 85, 23, 77].map((x,i) => (
          <div key={x} className={styles.burst} style={{
            left: x+"%", top: [25, 32, 72, 68][i]+"%",
            color: colors[i % colors.length], "--delay": i*1.3+"s",
          } as CSSProperties}>
            {Array.from({length: 16}, (_,j) => (
              <i key={j} style={{ transform: `rotate(${j * 22.5}deg)` }} />
            ))}
          </div>
        ))}
        {Array.from({length: anniversary ? 32 : 54}, (_,i) => (
          <span key={i} className={anniversary ? styles.heart : styles.confetti} style={{
            left: (i*37%100)+"%", color: colors[i%colors.length],
            fontSize: 16 + i*7%26,
            "--speed": (anniversary ? 5 : 3.4) + (i%7)*0.4+"s",
            "--delay": -(i*0.79%6)+"s",
            "--drift": (i%2 ? -1 : 1)*(22+i%35)+"px",
          } as CSSProperties}>{anniversary ? "♥" : ""}</span>
        ))}
        {!anniversary && [5,92,14,84,7,90].map((x,i) => (
          <span key={x} className={styles.balloon} style={{
            left: x+"%", color: colors[i%colors.length], "--delay": -i*1.4+"s",
          } as CSSProperties}/>
        ))}
      </div>}
      <div className={styles.message}>
        <Emblem anniversary={anniversary}/>
        <p className={styles.greeting}>{greeting}</p>
        <p className={styles.names}>{name}</p>
        {date && <time dateTime={date} className="mt-3 inline-block rounded-full border border-amber-100/40 bg-black/20 px-6 py-2 text-lg font-medium tracking-[0.16em] text-amber-100 tabular-nums">{celebrationDate(date)}</time>}
      </div>
      {!reduced && <button type="button" className={styles.control} onClick={()=>setPaused(!paused)}>
        {paused ? (en ? "▶ Resume" : "▶ បន្ត") : (en ? "Ⅱ Pause" : "Ⅱ ផ្អាក")}
      </button>}
    </div>
  );
}
