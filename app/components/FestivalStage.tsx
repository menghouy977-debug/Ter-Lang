import { useEffect, useState } from "react";
import { useStory } from "./StoryProvider";
import { useIntensity } from "./Intensity";
import type { CSSProperties } from "react";
import type { DisplayThemeId } from "../../config/festivalThemes";
import styles from "./FestivalStage.module.css";

const palettes: Record<DisplayThemeId, [string, string, string]> = {
  "chinese-new-year": ["#ffb542", "#b50921", "✿"],
  "khmer-new-year": ["#ffae33", "#008585", "✿"],
  "pchum-ben": ["#ffa76e", "#ab305f", "✧"],
  "visak-bochea": ["#f6bf69", "#bd5e27", "✦"],
  "meak-bochea": ["#c9bcff", "#774a99", "✧"],
  "water-festival": ["#63e6ff", "#1857af", "◦"],
  "royal-ploughing-ceremony": ["#f4c259", "#487644", "❧"],
  "valentines-day": ["#ff83ac", "#b01853", "♥"],
  halloween: ["#ff9329", "#562777", "✦"],
  christmas: ["#95dfcb", "#ab1737", "❄"],
  "international-new-year": ["#ffce72", "#7455ce", "✧"],
  engagement: ["#a3eaff", "#3574a2", "✦"],
  wedding: ["#ffcdc0", "#b45e6a", "❀"],
};
const series = (count: number) => Array.from({ length: count }, (_, i) => i);
const gold = "url(#stageGold)",
  enamel = "url(#stageEnamel)";
function Bloom({ count = 8 }) {
  return (
    <g>
      {series(count).map((i) => (
        <path
          key={i}
          transform={`rotate(${(360 * i) / count})`}
          d="M0 0 Q-18 -17 0 -34 Q18 -17 0 0"
          fill={enamel}
        />
      ))}
      <circle r="8" fill={gold} />
    </g>
  );
}
function Pendant({ theme }: { theme: DisplayThemeId }) {
  switch (theme) {
    case "chinese-new-year":
      return (
        <g>
          <path d="M0 30V44M-5 60L0 44 5 60" stroke={gold} strokeWidth="4" />
          <ellipse rx="37" ry="32" fill="#b30922" />
          <g className={styles.pulse}>
            <ellipse rx="30" ry="30" fill={enamel} />
            <ellipse rx="17" ry="30" fill="#df1728" />
            <path d="M0 -15 14 0 0 15 -14 0Z" fill={gold} />
            <path d="M0 -7 6 0 0 7 -6 0Z" fill="#a5091b" />
          </g>
          {[-34, 27].map((y) => (
            <rect
              key={y}
              x="-16"
              y={y}
              width="32"
              height="7"
              rx="2"
              fill={gold}
            />
          ))}
        </g>
      );
    case "engagement":
      return (
        <>
          <circle cy="9" r="27" stroke={gold} strokeWidth="7" fill="none" />
          <g className={styles.pulse} stroke="white" fill={enamel}>
            <path d="M-32 -27 -19 -41H19L32 -27 0 2Z" />
            <path
              d="M-32 -27H32M-19 -41 -12 -27 0 -41 12 -27 19 -41M-12 -27 0 2 12 -27"
              fill="none"
            />
            <path
              fill="white"
              d="M18 -58 21 -42 35 -39 21 -36 18 -21 15 -36 1 -39 15 -42Z"
            />
          </g>
        </>
      );
    case "wedding":
      return (
        <>
          {[-1, 1].map((d) => (
            <g
              key={d}
              className={styles.join}
              style={{ "--dx": d * 13 + "px" } as CSSProperties}
            >
              <circle
                cx={d * 13}
                r="21"
                stroke={gold}
                strokeWidth="6"
                fill="none"
              />
            </g>
          ))}
          {[-1, 0, 1].map((i) => (
            <g
              key={i}
              transform={`translate(${i * 17} ${26 - i * i * 6}) scale(.32)`}
            >
              <Bloom count={5} />
            </g>
          ))}
        </>
      );
    case "khmer-new-year":
      return (
        <>
          <path d="M-24 5V46L-12 36 0 53 12 36 24 46V5" fill={enamel} />
          <g className={styles.turn}>
            <Bloom />
            <path d="M0 -21 9 0 0 21 -9 0Z" fill={gold} />
          </g>
        </>
      );
    case "pchum-ben":
      return (
        <>
          <path d="M-8 21V-7H8V21" fill={gold} />
          <path
            className={styles.pulse}
            d="M0 -11Q-17 -16 2 -42Q1 -31 7 -24Q11 -15 0 -11"
            fill="#fff6a2"
          />
          {[-2, -1, 0, 1, 2].map((i) => (
            <path
              key={i}
              transform={`rotate(${i * 34} 0 28)`}
              d="M0 28 Q-18 12 0 -5 Q18 12 0 28"
              fill={enamel}
            />
          ))}
        </>
      );
    case "visak-bochea":
      return (
        <g className={styles.turn}>
          <circle r="30" fill="none" strokeWidth="5" />
          {series(8).map((i) => (
            <path
              key={i}
              transform={`rotate(${45 * i})`}
              d="M0 0 -3 -32 0 -41 3 -32Z"
              fill={gold}
            />
          ))}
          <circle r="10" fill={enamel} />
        </g>
      );
    case "meak-bochea":
      return (
        <>
          <circle r="35" fill={enamel} />
          <path d="M8 -29A30 30 0 1 0 29 6Q-9 20 8 -29" fill="#fff2cc" />
          <g transform="translate(14 -10) scale(.29)">
            <Bloom />
          </g>
        </>
      );
    case "water-festival":
      return (
        <>
          <path d="M0 -43Q52 19 0 33Q-52 19 0 -43" fill={enamel} />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              className={styles.wave}
              style={{ animationDelay: -i * 0.6 + "s" }}
              transform={`translate(0 ${i * 9})`}
              d="M-38 4q9 -10 19 0t19 0t19 0t19 0"
              fill="none"
              strokeWidth="3"
            />
          ))}
        </>
      );
    case "royal-ploughing-ceremony":
      return (
        <g>
          {[-1, 0, 1].map((d) => (
            <g key={d} transform={`rotate(${d * 31} 0 35)`}>
              <path d="M0 35V-30" />
              {series(6).map((i) => (
                <ellipse
                  key={i}
                  cx="5"
                  cy="0"
                  rx="5"
                  ry="12"
                  fill={gold}
                  transform={`translate(0 ${i * 9 - 31}) rotate(${i % 2 ? 42 : -42}) scale(${i % 2 ? 1 : -1} 1)`}
                />
              ))}
            </g>
          ))}
        </g>
      );
    case "valentines-day":
      return (
        <path
          className={styles.pulse}
          fill={enamel}
          d="M0 34 C-80 -21 -17 -52 0 -19 C17 -52 80 -21 0 34"
        />
      );
    case "halloween":
      return (
        <>
          <path
            fill={enamel}
            d="M0 -23C-56 -49 -48 45 0 29C48 45 56 -49 0 -23"
          />
          <path
            className={styles.pulse}
            fill="#ffeb83"
            d="M-25 -14 -8 -6 -21 -3Z M25 -14 8 -6 21 -3Z M-23 5 -6 10 0 5 5 10 23 5 Q0 31 -23 5"
          />
        </>
      );
    case "christmas":
      return (
        <>
          <circle r="33" fill={enamel} />
          <rect x="-10" y="-40" width="20" height="10" fill={gold} />
          <g className={styles.turn}>
            {series(6).map((i) => (
              <path
                key={i}
                transform={`rotate(${60 * i})`}
                d="M0 0V-26M-7 -20 0 -13 7 -20"
                strokeWidth="2"
                fill="none"
              />
            ))}
          </g>
        </>
      );
    case "international-new-year":
      return (
        <g className={styles.burst}>
          {series(20).map((i) => (
            <path
              key={i}
              transform={`rotate(${18 * i})`}
              d={i % 2 ? "M0 -9V-28" : "M0 -14V-42M0 -47V-51"}
              stroke={i % 2 ? gold : "var(--fest)"}
              strokeWidth="3"
              strokeLinecap="round"
            />
          ))}
        </g>
      );
  }
}

export default function FestivalStage({
  theme,
  title,
  preview,
}: {
  theme: DisplayThemeId;
  title?: string;
  preview?: {effect?:string; color: string; level: string; fullPage?:boolean };
}) {
  const story = useStory();
  const custom = useIntensity();const effect=preview?.effect??story.decor.effect;
  const [base, shade, flake] = palettes[theme];
  const color = preview ? preview.color || base : story.decor.color || base;
  const [low, setLow] = useState(false);
  const level = preview?.level || custom || (low ? "light" : story.decor.level);
  const [entrance, setEntrance] = useState(false);
  useEffect(() => {
    if (preview) return;
    const key = "welcome-fest-" + theme;
    let timer = 0;
    const observer = new MutationObserver(start);
    function start() {
      setLow(
        navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4,
      );
      if (document.querySelector(".welcome-overlay,.photo-lightbox")) return;
      observer.disconnect();
      try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
      } catch {
        return;
      }
      setEntrance(true);
      timer = window.setTimeout(() => setEntrance(false), 2300);
    }
    const delay = window.setTimeout(() => {
      observer.observe(document.body, { childList: true, subtree: true });
      start();
    }, 650);
    return () => {
      observer.disconnect();
      clearTimeout(delay);
      clearTimeout(timer);
    };
  }, [preview, theme]);
  const rising = [
    "water-festival",
    "pchum-ben",
    "valentines-day",
    "international-new-year",
  ].includes(theme);
  return (
    <div
      data-stage-art={theme}
      data-level={level}
      data-sample={preview && !preview.fullPage ? "true" : undefined}
      aria-hidden="true"
      className={styles.stage}
      style={{ "--fest": color, "--shade": shade } as CSSProperties}
    >
      {entrance && (
        <div className={styles.arrival}>
          <span>✦</span>
          {title}
        </div>
      )}
      <svg width="0" height="0">
        <defs>
          <linearGradient id="stageGold" x2="1" y2=".4">
            <stop stopColor="#b57630" />
            <stop offset=".35" stopColor="#fff6bf" />
            <stop offset=".62" stopColor="#db9747" />
            <stop offset="1" stopColor="#ffefac" />
          </linearGradient>
          <radialGradient id="stageEnamel" cx=".3" cy=".24" r=".8">
            <stop stopColor="white" />
            <stop offset=".28" stopColor={color} />
            <stop offset="1" stopColor={shade} />
          </radialGradient>
        </defs>
      </svg>
      {[false, true].map((right) => (
        <div
          key={String(right)}
          className={styles.side}
          style={{ transform: right ? "scaleX(-1)" : undefined }}
        >
          <svg
            className={styles.crown}
            viewBox="0 0 260 270"
            stroke="#ffdf97"
            strokeWidth="1.2"
            fill={gold}
          >
            {[55, 92].map((y) => (
              <path key={y} d={`M-5 ${y} Q115 ${y} 209 -10`} fill="none" />
            ))}
            {series(10).map((i) => (
              <circle
                key={i}
                cx={i * 20}
                cy={91 - i * i}
                r={i % 2 ? 3 : 5}
                fill={i % 2 ? gold : enamel}
              />
            ))}
            {[48, 121, 172].map((x, i) => (
              <g key={x} transform={`translate(${x} 0)`}>
                <g
                  className={styles.swing}
                  style={{ animationDelay: -(i + (right ? 2 : 0)) + "s" }}
                >
                  <path
                    d={`M0 0V${[185, 114, 65][i]}`}
                    strokeDasharray="2 2"
                    strokeWidth="2"
                  />
                  <g transform={`translate(0 ${[185, 114, 65][i]})`}>
                    {i === 0 ? (
                      <Pendant theme={theme} />
                    ) : (
                      <path
                        fill={i === 1 ? enamel : gold}
                        d="M0 -25Q2 -3 13 0Q2 3 0 25Q-2 3 -13 0Q-2 -3 0 -25"
                      />
                    )}
                  </g>
                </g>
              </g>
            ))}
          </svg>
          <svg
            className={styles.spray}
            viewBox="0 0 200 270"
            stroke={gold}
            strokeWidth="1.4"
          >
            <path d="M-10 270Q8 115 36 33M-10 270Q70 205 178 220" fill="none" />
            {series(12).map((i) => (
              <g
                key={i}
                transform={
                  i < 7
                    ? `translate(${34 - i * 5} ${48 + i * 29}) rotate(${i % 2 ? 45 : -29})`
                    : `translate(${(i - 6) * 29} ${247 - (i - 6) * 6}) rotate(${i % 2 ? 43 : 112})`
                }
              >
                <path
                  d="M0 0 Q-22 -25 0 -46 Q16 -22 0 0 M0 0V-38"
                  fill={i % 3 ? enamel : gold}
                />
              </g>
            ))}
            {[
              [25, 181, 0.78],
              [84, 223, 0.6],
              [27, 92, 0.4],
            ].map(([x, y, k]) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
                <g className={styles.turn}>
                  <Bloom count={theme === "wedding" ? 5 : 9} />
                </g>
              </g>
            ))}
          </svg>
        </div>
      ))}
      {effect!=='still'&&series(level === "light" ? 6 : level === "full" ? 42 : 22).map((i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 101) + "%",
            animationDuration: 11 + (i % 9) + "s",
            animationDelay: -i * 2.37 + "s",
            animationDirection: rising ? "reverse" : "normal",
            fontSize: 9 + (i % 5) * 2,
          }}
        >
          {effect==="hearts"?"♡":effect==="petals"?"✿":effect==="sparkle"?"✧":i % 3 ? flake : "✦"}
        </i>
      ))}
    </div>
  );
}
