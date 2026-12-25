"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "./LanguageContext";

export default function Celebration({ name, anniversary }: {
  name: string;
  anniversary: boolean;
}) {
  const { language } = useLanguage();
  const reduced = useReducedMotion();
  const en = language === "en";
  const greeting = anniversary
    ? en ? "Happy anniversary" : "រីករាយថ្ងៃខួបស្នេហា"
    : en ? "Happy birthday" : "រីករាយថ្ងៃកំណើត";

  return (
    <motion.div
      initial="rest"
      whileInView="celebrate"
      viewport={{ once: true, amount: 0.25 }}
      className="relative isolate w-full overflow-hidden rounded-3xl border border-[#eec48d]/40 bg-linear-to-br from-[#522838] via-[#321b2b] to-[#19131f] px-5 py-9 text-center text-[#ffefe6]"
    >
      {!reduced && Array.from({ length: 32 }, (_, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute -z-10"
          style={{
            left: (i * 37) % 100 + "%",
            top: anniversary ? "100%" : "-10%",
            color: ["#e9aeac", "#ffe4a8", "#db8dba", "#9edfd6"][i % (anniversary ? 2 : 4)],
            fontSize: 12 + (i * 7) % 15,
          }}
          variants={{
            rest: { opacity: 0 },
            celebrate: {
              x: [0, i % 2 ? 28 : -28, 0],
              y: anniversary ? [0, -320] : [0, 320],
              opacity: [0, 0.9, 0.45, 0],
              rotate: [0, (i % 2 ? 1 : -1) * (anniversary ? 35 : 540)],
              transition: { duration: 2.6 + (i % 5) * 0.15, delay: (i % 11) * 0.15 },
            },
          }}
        >
          {anniversary ? "♥" : i % 3 ? "▰" : "✦"}
        </motion.span>
      ))}
      <div aria-hidden="true" className="mb-3 text-3xl text-[#f5c996]">{anniversary ? "♡" : "🎂"}</div>
      <p className="text-sm font-medium text-[#ffe0be]">{greeting}</p>
      <p className="mt-2 break-words font-serif text-4xl leading-relaxed">{name}</p>
    </motion.div>
  );
}
