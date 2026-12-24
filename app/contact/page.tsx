"use client";

import { useLanguage } from "../components/LanguageContext";

export default function ContactPage() {
  const { language } = useLanguage();
  const isEnglish = language === "en";

  return (
    <main className="min-h-screen bg-[#0b0d12] px-5 pb-16 pt-32 text-[#f4f1ea] sm:px-10">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-bold text-center mb-8">
          {isEnglish ? "📞 Contact" : "📞 ទំនាក់ទំនង"}
        </h1>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-2xl">
          <div className="space-y-6 text-lg">

            <div>
              <h2 className="font-bold text-blue-400">
                {isEnglish ? "📧 Email" : "📧 អ៊ីមែល"}
              </h2>
              <p>tyratter0@gmail.com</p>
            </div>

            <div>
              <h2 className="font-bold text-blue-400">
                {isEnglish ? "📱 Phone" : "📱 លេខទូរស័ព្ទ"}
              </h2>
              <p>+855 93 725 577</p>
            </div>

            <div>
              <h2 className="font-bold text-blue-400">
                {isEnglish ? "📍 Address" : "📍 អាសយដ្ឋាន"}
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