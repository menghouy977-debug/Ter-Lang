"use client";

import { useFestivalTheme } from "./FestivalThemeContext";

const decorations = {
  "khmer-new-year": ["✿", "❀", "✿"],
  "pchum-ben": ["🪷", "✿", "🪷"],
  "visak-bochea": ["☸", "🪷", "✧"],
  "water-festival": ["〰", "✦", "〰"],
  "valentines-day": ["♡", "♥", "♡"],
  halloween: ["🦇", "🎃", "🦇"],
  christmas: ["✧", "❄", "✦"],
  "international-new-year": ["✦", "✧", "✴"],
} as const;

export default function FestivalDecorations() {
  const { activeTheme } = useFestivalTheme();
  if (!activeTheme) return null;

  return (
    <div
      aria-hidden="true"
      className={`festival-atmosphere festival-atmosphere--${activeTheme}`}
    >
      {decorations[activeTheme].map((symbol, index) => (
        <span className={`festival-symbol festival-symbol-${index + 1}`} key={`${symbol}-${index}`}>
          {symbol}
        </span>
      ))}
      {activeTheme === "christmas" &&
        Array.from({ length: 6 }, (_, index) => (
          <span
            className={`festival-snowflake festival-snowflake-${index + 1}`}
            key={`snow-${index}`}
          >
            ·
          </span>
        ))}
    </div>
  );
}
