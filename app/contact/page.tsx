"use client";

import { useLanguage } from "../components/LanguageContext";

export default function ContactPage() {
  const { language } = useLanguage();
  const isEnglish = language === "en";

  return (
    <main className="min-h-screen bg-[#0b0d12] px-5 pb-16 pt-32 text-[#f4f1ea] sm:px-10">
      <div className="max-w-4xl mx-auto">
        <h1 className="mb-8 text-center font-serif text-4xl font-semibold md:text-6xl">
          {isEnglish ? "Say Hello" : "ទាក់ទងមកយើង"}
        </h1>

        <div className="rounded-3xl border border-[#d8a7b1]/15 bg-gradient-to-br from-rose-200/[0.08] via-white/[0.035] to-amber-100/[0.04] p-7 shadow-2xl shadow-rose-950/20 backdrop-blur-md sm:p-10">
          <div className="space-y-6 text-lg">

            <div>
              <h2 className="font-semibold text-[#e7b5bd]">
                {isEnglish ? "Email" : "អ៊ីមែល"}
              </h2>
              <p>tyratter0@gmail.com</p>
            </div>

            <div>
              <h2 className="font-semibold text-[#e7b5bd]">
                {isEnglish ? "Phone" : "លេខទូរស័ព្ទ"}
              </h2>
              <p>+855 93 725 577</p>
            </div>

            <div>
              <h2 className="font-semibold text-[#e7b5bd]">
                {isEnglish ? "Address" : "អាសយដ្ឋាន"}
              </h2>
              <p>
                {isEnglish
                  ? "Ph'av Village, Ph'av Commune, Baray District, Kampong Cham"
                  : "ភូមិផ្អាវ ឃុំផ្អាវ, ស្រុកបាធាយ ខេត្តកំពង់ចាម"}
              </p>
            </div>

          </div>
        </div>

        <div className="text-center mt-10">
          <p className="text-gray-400">
            ❤️ {isEnglish
              ? "Thank you for visiting our memories"
              : "សូមអរគុណដែលបានចូលទស្សនា អនុស្សាវរីយ៍របស់យើង"}
          </p>
        </div>
      </div>
    </main>
  );
}