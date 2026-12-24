"use client";

import { motion } from "framer-motion";
import { useLanguage } from "../components/LanguageContext";

const moments = [
  {
    id: "first-meeting",
    symbol: "♡",
    enTitle: "Our First Meeting",
    kmTitle: "ការជួបគ្នាលើកដំបូង",
    enDescription: "A chapter for remembering how your paths first crossed.",
    kmDescription: "ជំពូកមួយសម្រាប់ចងចាំពីការជួបគ្នាដំបូងរបស់អ្នកទាំងពីរ។",
  },
  {
    id: "first-date",
    symbol: "✧",
    enTitle: "Our First Date",
    kmTitle: "ការណាត់ជួបដំបូងរបស់យើង",
    enDescription: "The little details of a day worth keeping close.",
    kmDescription: "ព័ត៌មានលម្អិតតូចៗនៃថ្ងៃដែលគួររក្សាទុកក្នុងចិត្ត។",
  },
  {
    id: "anniversaries",
    symbol: "❀",
    enTitle: "Special Anniversaries",
    kmTitle: "ខួបអនុស្សាវរីយ៍ពិសេស",
    enDescription: "For the milestones that mean the most to you.",
    kmDescription: "សម្រាប់ពេលវេលាសំខាន់ៗដែលមានន័យបំផុតសម្រាប់អ្នកទាំងពីរ។",
  },
  {
    id: "beautiful-memories",
    symbol: "♡",
    enTitle: "Beautiful Memories",
    kmTitle: "អនុស្សាវរីយ៍ដ៏ស្រស់ស្អាត",
    enDescription: "The quiet, joyful moments that feel like home.",
    kmDescription: "ពេលវេលាស្ងប់សុខ និងរីករាយដែលមានអារម្មណ៍ដូចជាផ្ទះ។",
  },
  {
    id: "adventures",
    symbol: "✧",
    enTitle: "Our Adventures",
    kmTitle: "ដំណើរផ្សងព្រេងរបស់យើង",
    enDescription: "The places and experiences you discover side by side.",
    kmDescription: "ទីកន្លែង និងបទពិសោធន៍ដែលអ្នកទាំងពីរបានស្វែងយល់ជាមួយគ្នា។",
  },
  {
    id: "special-moments",
    symbol: "❀",
    enTitle: "Special Moments",
    kmTitle: "ពេលវេលាពិសេស",
    enDescription: "For the small gestures and moments that stay with you.",
    kmDescription: "សម្រាប់កាយវិការតូចៗ និងពេលវេលាដែលនៅជាប់ក្នុងចិត្ត។",
  },
];

export default function EventsPage() {
  const { language } = useLanguage();
  const isEnglish = language === "en";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#100d12] px-5 pb-20 pt-32 text-[#f8f5f0] sm:px-8 lg:px-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-28 h-96 w-96 rounded-full bg-rose-400/[0.09] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-amber-200/[0.06] blur-[130px]"
      />

      <div className="relative mx-auto max-w-7xl">
        <header className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-[#d8a7b1]">
            {isEnglish ? "Every Moment, Our Story" : "រាល់ពេលវេលា គឺជារឿងរ៉ាវរបស់យើង"}
          </p>
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-[#fff7f4] sm:text-6xl lg:text-7xl">
            {isEnglish ? "Our Moments" : "ពេលវេលារបស់យើង"}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#d4c5cb] sm:text-lg">
            {isEnglish
              ? "A gentle home for the moments that make your story yours."
              : "កន្លែងដ៏កក់ក្តៅសម្រាប់ពេលវេលាដែលបង្កើតជារឿងរ៉ាវរបស់អ្នកទាំងពីរ។"}
          </p>
          <div className="mx-auto mt-8 h-px w-24 bg-gradient-to-r from-transparent via-[#d8a7b1] to-transparent" />
        </header>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {moments.map((moment, index) => (
            <motion.article
              key={moment.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.06 }}
              whileHover={{ y: -5 }}
              className="group relative overflow-hidden rounded-3xl border border-[#d8a7b1]/15 bg-gradient-to-br from-rose-200/[0.09] via-[#f8f5f0]/[0.035] to-amber-100/[0.04] p-7 shadow-[0_20px_60px_rgba(0,0,0,.2)] transition-colors duration-300 hover:border-[#d8a7b1]/40 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-rose-300/[0.07] blur-2xl transition-colors duration-300 group-hover:bg-rose-300/[0.13]"
              />
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="mb-7 grid h-12 w-12 place-items-center rounded-full border border-[#d8a7b1]/25 bg-rose-200/[0.08] font-serif text-2xl text-[#e7b5bd]"
                >
                  {moment.symbol}
                </span>
                <h2 className="font-serif text-2xl font-semibold text-[#fff3f1] sm:text-3xl">
                  {isEnglish ? moment.enTitle : moment.kmTitle}
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#cbbdc3] sm:text-base">
                  {isEnglish ? moment.enDescription : moment.kmDescription}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </main>
  );
}
