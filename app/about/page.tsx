"use client";
import {useStory} from "../components/StoryProvider";

import { motion } from "framer-motion";
import { useLanguage } from "../components/LanguageContext";
import { aboutUsConfig } from "../../config/aboutUs";

export default function AboutPage() {
  const { language } = useLanguage();
  const story = useStory();
  const isEnglish = language === "en";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0b0d12] px-5 pb-16 pt-32 text-[#f4f1ea] sm:px-10">

      {/* Background glow */}
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-rose-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-pink-500/10 blur-[140px]" />

      <div className="relative mx-auto max-w-4xl">

        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-14 text-center"
        >
          <div className="mb-6 text-4xl">♡</div>

          <p className="mb-4 text-xs uppercase tracking-[0.5em] text-rose-300">
            {isEnglish ? "OUR STORY • OUR MEMORIES" : "រឿងរ៉ាវរបស់យើង • អនុស្សាវរីយ៍"}
          </p>

          <h1 className="mb-5 text-4xl font-bold tracking-wide sm:text-6xl">
            {isEnglish ? "About " : "អំពី "}
            <span className="bg-gradient-to-r from-rose-200 via-pink-300 to-amber-200 bg-clip-text text-transparent">
            {isEnglish ? "Our Memories" : "អនុស្សាវរីយ៍របស់យើង"}
            </span>
          </h1>

          <p className="text-sm tracking-widest text-gray-400 sm:text-base">
            {isEnglish
              ? "Our memories, forever kept close to our hearts"
              : "អនុស្សាវរីយ៍របស់យើង ដែលនឹងនៅក្នុងបេះដូងជានិច្ច"}
          </p>

          <div className="mx-auto mt-8 h-px w-28 bg-gradient-to-r from-transparent via-rose-300 to-transparent" />
        </motion.header>

        {/* Memory card */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65 }}
          className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 shadow-2xl shadow-rose-950/20 backdrop-blur-xl sm:p-12"
        >

          <div className="mb-8 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-rose-300/40" />
            <span className="text-rose-300">♡</span>
            <span className="h-px w-10 bg-rose-300/40" />
          </div>

          <div className="space-y-8 text-base leading-9 text-gray-300 sm:text-lg sm:leading-10">

            {story.story.split(/\n{2,}/).map((paragraph, index) => (
            <motion.p
              key={paragraph}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
            >
              {paragraph}
            </motion.p>
            ))}

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.16 }}
            >
              {aboutUsConfig.purpose[language]}
            </motion.p>

          </div>

          {/* Final love message */}
          <motion.div
            whileInView={{ opacity: 1, y: 0 }}
            initial={{ opacity: 0, y: 16 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-12 rounded-2xl border border-rose-300/15 bg-gradient-to-br from-rose-400/[0.08] to-transparent px-5 py-9 text-center sm:px-8"
          >

            <div className="mb-5 text-3xl text-rose-300">
              ♥
            </div>

            <p className="text-xl font-semibold leading-10 text-rose-100 sm:text-2xl sm:leading-[3rem]">
              {isEnglish
                ? "We will always be close to one another"
                : "យើងនឹងនៅក្បែរគ្នាជានិច្ច"}
              <br />
              {isEnglish
                ? "No matter where life takes us"
                : "មិនថាយើងទៅដល់ទីណាក៏ដោយ"}
              <br />
              {isEnglish
                ? "My heart will always remember you"
                : "បេះដូងខ្ញុំនៅតែនឹករលឹកអូន"}
              <br />
              {isEnglish
                ? "And I will cherish you always"
                : "ហើយខ្ញុំនឹងចងចាំអូនតែម្នាក់គត់។"}
            </p>

            <p className="mt-6 text-sm italic tracking-wider text-gray-400">
              Forever in my heart, my love.
            </p>
          </motion.div>

          <div className="mt-10 text-center">
            <p className="text-xs tracking-[0.35em] text-gray-500">
              MADE WITH LOVE
            </p>
            <p className="mt-3 text-2xl text-rose-300/80">∞ ♡</p>
          </div>

        </motion.section>

        {/* Footer */}
        <footer className="mt-10 text-center">
          <p className="text-sm text-gray-500">
            {isEnglish
              ? "Photographs may fade with time, but memories remain meaningful."
              : "រូបថតអាចរសាត់តាមពេលវេលា តែអនុស្សាវរីយ៍នៅតែមានន័យ។"}
          </p>
          <p className="mt-3 text-xs text-gray-600">
            <span className="font-medium text-[#f8f5f0]">Our Memories</span>
            <span className="mx-2 text-rose-300/60">·</span>
            <span className="text-rose-200/80">
              {isEnglish
                ? "Every Moment, Our Story"
                : "រាល់ពេលវេលា គឺជារឿងរ៉ាវរបស់យើង"}
            </span>
          </p>
        </footer>

      </div>
    </main>
  );
}