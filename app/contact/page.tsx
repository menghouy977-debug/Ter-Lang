"use client";

import { motion } from "framer-motion";
import { useLanguage } from "../components/LanguageContext";

export default function ContactPage() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const address = isEnglish
    ? "Ph'av Village, Ph'av Commune, Baray District, Kampong Cham"
    : "ភូមិផ្អាវ ឃុំផ្អាវ, ស្រុកបាធាយ ខេត្តកំពង់ចាម";
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "Ph'av Village, Ph'av Commune, Baray District, Kampong Cham",
  )}`;

  return (
    <main className="min-h-screen bg-[#0b0d12] px-5 pb-16 pt-32 text-[#f4f1ea] sm:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-12 text-center">
          <p className="mb-3 text-[10px] uppercase tracking-[0.34em] text-[#d8b576]">
            {isEnglish ? "A note, a hello, a memory" : "សារមួយ ការសួរសុខទុក្ខមួយ អនុស្សាវរីយ៍មួយ"}
          </p>
          <h1 className="font-serif text-5xl font-semibold md:text-7xl">
            {isEnglish ? "Say hello" : "ទាក់ទងមកយើង"}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            {isEnglish
              ? "Thank you for visiting our little corner of memories."
              : "សូមអរគុណដែលបានមកទស្សនាកន្លែងអនុស្សាវរីយ៍តូចមួយរបស់យើង។"}
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 backdrop-blur-xl"
          >
            <span className="grid h-11 w-11 place-items-center rounded-full border border-[#d8b576]/35 text-lg text-[#d8b576]">
              @
            </span>
            <h2 className="mt-6 font-serif text-2xl text-[#f0d7bc]">
              {isEnglish ? "Email" : "អ៊ីមែល"}
            </h2>
            <a
              href="mailto:tyratter0@gmail.com"
              className="mt-3 inline-block break-all text-sm text-slate-300 underline decoration-white/20 underline-offset-4 transition hover:text-[#f0d7bc]"
            >
              tyratter0@gmail.com
            </a>
          </motion.article>

          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 backdrop-blur-xl"
          >
            <span className="grid h-11 w-11 place-items-center rounded-full border border-[#d8b576]/35 text-lg text-[#d8b576]">
              ↗
            </span>
            <h2 className="mt-6 font-serif text-2xl text-[#f0d7bc]">
              {isEnglish ? "Phone" : "លេខទូរស័ព្ទ"}
            </h2>
            <a
              href="tel:+85593725577"
              className="mt-3 inline-block text-sm text-slate-300 underline decoration-white/20 underline-offset-4 transition hover:text-[#f0d7bc]"
            >
              +855 93 725 577
            </a>
          </motion.article>

          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.16 }}
            className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 backdrop-blur-xl"
          >
            <span className="grid h-11 w-11 place-items-center rounded-full border border-[#d8b576]/35 text-lg text-[#d8b576]">
              ⌖
            </span>
            <h2 className="mt-6 font-serif text-2xl text-[#f0d7bc]">
              {isEnglish ? "Address" : "អាសយដ្ឋាន"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">{address}</p>
            <a
              href={mapUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#edc5cb] transition hover:text-white"
            >
              {isEnglish ? "Open in Maps" : "បើកក្នុងផែនទី"} <span aria-hidden="true">↗</span>
            </a>
          </motion.article>
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 border-t border-white/10 pt-8 text-center">
          <span className="text-2xl text-[#d8b576]">∞</span>
          <p className="text-sm text-slate-400">
            {isEnglish
              ? "Every photograph has a place here."
              : "រូបថតនីមួយៗមានកន្លែងពិសេសនៅទីនេះ។"}
          </p>
        </div>
      </div>
    </main>
  );
}