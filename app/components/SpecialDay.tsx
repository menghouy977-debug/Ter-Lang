"use client";
import { RELATIONSHIP_START_DATE } from "../data/story";
import { useStory } from "./StoryProvider";
import { useLanguage } from "./LanguageContext";
import styles from "./SpecialDay.module.css";
export default function SpecialDay({
  date,
  theme,
}: {
  date: string;
  theme?: string | null;
}) {
  const { first, second, birthdays, decor } = useStory();
  const en = useLanguage().language === "en";
  const names = [first, second].filter(
    (_, i) => birthdays[i] === date.slice(5),
  );
  const anniversary =
    date > RELATIONSHIP_START_DATE &&
    date.slice(5) === RELATIONSHIP_START_DATE.slice(5);
  const days =
    (Date.parse(date) - Date.parse(RELATIONSHIP_START_DATE)) / 86400000;
  const milestone = [100, 500, 1000, 2000, 3000, 4000, 5000].includes(days);
  const birthday = names.length > 0;
  const wedding = theme === "wedding",
    ring = theme === "engagement";
  if (!birthday && !anniversary && !milestone && !wedding && !ring) return null;
  const title = birthday
    ? (en ? "Happy birthday, " : "រីករាយថ្ងៃកំណើត ") + names.join(" & ")
    : milestone
      ? days + (en ? " days together" : " ថ្ងៃជាមួយគ្នា")
      : anniversary
        ? en
          ? "Happy anniversary"
          : "រីករាយថ្ងៃខួបស្នេហា"
        : wedding
          ? en
            ? "Our wedding"
            : "អាពាហ៍ពិពាហ៍យើង"
          : en
            ? "Our engagement"
            : "ពិធីភ្ជាប់ពាក្យយើង";
  return (
    <div
      className={styles.scene}
      style={{
        color:
          decor.color || (wedding ? "#fff6dd" : ring ? "#ffdb87" : "#ffabc1"),
      }}
    >
      <div className={styles.greeting}>
        {title}
        <small>{date.split("-").reverse().join(" · ")}</small>
      </div>
      {!theme && decor.effect !== "still" &&
        Array.from(
          {
            length:
              decor.level === "light" ? 4 : decor.level === "full" ? 16 : 9,
          },
          (_, i) => (
            <svg
              key={i}
              aria-hidden
              viewBox="0 0 60 100"
              className={styles.charm}
              style={{
                left: (i % 2 ? 89 : 0) + ((i * 7) % 10) + "%",
                animationDelay: -i * 3.8 + "s",
                animationDuration: 10 + (i % 6) + "s",
                animationDirection: wedding ? "reverse" : "normal",
              }}
            >
              {birthday ? (
                <g>
                  <path
                    d="M30 52Q12 68 29 77T28 100"
                    fill="none"
                    stroke="#ffdeab"
                  />
                  <ellipse
                    cx="30"
                    cy="29"
                    rx="21"
                    ry="26"
                    fill={
                      i % 3 === 0
                        ? "#e8b85e"
                        : i % 3 === 1
                          ? "#ba8bd0"
                          : "currentColor"
                    }
                  />
                  <path
                    d="M16 24Q17 14 25 11"
                    stroke="white"
                    strokeLinecap="round"
                    strokeWidth="4"
                    fill="none"
                  />
                </g>
              ) : wedding ? (
                <path fill="currentColor" d="M30 52Q-7 40 14 12Q40 3 44 30Z" />
              ) : ring ? (
                <g fill="none" stroke="currentColor" strokeWidth="3">
                  <circle cx="29" cy="47" r="17" />
                  <path d="M29 30L15 15L22 8H36L43 15ZM15 15H43M22 8L29 30L36 8" />
                </g>
              ) : (
                <path
                  fill="currentColor"
                  d="M30 55C-22 20 21 0 30 23C39 0 82 20 30 55"
                />
              )}
            </svg>
          ),
        )}
    </div>
  );
}
