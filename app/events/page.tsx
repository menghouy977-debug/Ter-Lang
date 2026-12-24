"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useLanguage } from "../components/LanguageContext";
import { formatStoryDate, timelineMilestones } from "../data/story";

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

      <div className="relative mx-auto max-w-5xl">
        <header className="mx-auto mb-16 max-w-3xl text-center">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-[#d8a7b1]">
            {isEnglish ? "Every Moment, Our Story" : "រាល់ពេលវេលា គឺជារឿងរ៉ាវរបស់យើង"}
          </p>
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-[#fff7f4] sm:text-6xl lg:text-7xl">
            {isEnglish ? "Our Love Story" : "រឿងរ៉ាវស្នេហារបស់យើង"}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#d4c5cb] sm:text-lg">
            {isEnglish
              ? "A timeline of the moments and milestones we hold close."
              : "ពេលវេលានៃអនុស្សាវរីយ៍ និងព្រឹត្តិការណ៍សំខាន់ៗដែលយើងរក្សាទុកក្នុងចិត្ត។"}
          </p>
        </header>

        <div className="relative mx-auto max-w-4xl">
          <div
            aria-hidden="true"
            className="absolute bottom-8 left-5 top-8 w-px bg-gradient-to-b from-[#d8a7b1]/0 via-[#d8a7b1]/50 to-[#d8a7b1]/0 sm:left-1/2"
          />
          <div className="space-y-10">
            {timelineMilestones.map((milestone, index) => {
              const formattedDate = formatStoryDate(milestone.date, language);

              return (
                <motion.article
                  key={milestone.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: index * 0.08 }}
                  className="relative grid gap-5 pl-14 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-8 sm:pl-0"
                >
                  <div className="absolute left-[13px] top-8 z-10 grid h-3 w-3 place-items-center rounded-full bg-[#edc5cb] shadow-[0_0_20px_rgba(237,197,203,.7)] sm:left-1/2 sm:-translate-x-1/2" />
                  <p className="font-serif text-lg text-[#edc5cb] sm:col-start-1 sm:text-right">
                    {formattedDate}
                  </p>
                  <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045] shadow-[0_24px_70px_rgba(0,0,0,.24)] backdrop-blur-xl sm:col-start-3">
                    <div className="relative aspect-[16/9]">
                      <Image
                        src={milestone.image}
                        alt={milestone.title[language]}
                        fill
                        sizes="(max-width: 640px) 100vw, 40vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#100d12]/65 to-transparent" />
                      <span className="absolute bottom-4 right-5 text-2xl text-[#edc5cb]">♡</span>
                    </div>
                    <div className="p-6 sm:p-7">
                      <h2 className="font-serif text-2xl font-semibold text-[#fff3f1] sm:text-3xl">
                        {milestone.title[language]}
                      </h2>
                      <p className="mt-3 text-sm leading-7 text-[#cbbdc3] sm:text-base">
                        {milestone.description[language]}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
        <p className="mx-auto mt-14 max-w-xl text-center text-sm leading-7 text-[#a99ca3]">
          {isEnglish
            ? "More chapters can be added as you choose the dates and memories you would like to keep."
            : "អ្នកអាចបន្ថែមជំពូកថ្មីៗ ដោយជ្រើសរើសកាលបរិច្ឆេទ និងអនុស្សាវរីយ៍ដែលអ្នកចង់រក្សាទុក។"}
        </p>
      </div>
    </main>
  );
}
