"use client";

import Link from "next/link";
import { useLanguage } from "../../components/LanguageContext";

export default function GraduationGallery() {
  const { language } = useLanguage();
  const isEnglish = language === "en";

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-950 text-white p-6 md:p-10">
      <Link
        href="/"
        className="inline-block bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700"
      >
        ← {isEnglish ? "Back Home" : "ត្រឡប់ទៅទំព័រដើម"}
      </Link>

      <h1 className="text-3xl md:text-5xl font-bold mt-8 mb-8">
        {isEnglish ? "🎓 Graduation Gallery" : "🎓 វិចិត្រសាលបញ្ចប់ការសិក្សា"}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <img
          src="/graduation/graduation1.jpg"
          alt="Graduation 1"
          className="w-full h-auto max-h-[500px] object-contain rounded-xl shadow-lg"
        />

        <img
          src="/graduation/graduation2.jpg"
          alt="Graduation 2"
          className="w-full h-auto max-h-[500px] object-contain rounded-xl shadow-lg"
        />

        <img
          src="/graduation/graduation3.jpg"
          alt="Graduation 3"
          className="w-full h-auto max-h-[500px] object-contain rounded-xl shadow-lg"
        />

        <img
          src="/graduation/graduation4.jpg"
          alt="Graduation 4"
          className="w-full h-auto max-h-[500px] object-contain rounded-xl shadow-lg"
        />
      </div>
    </main>
  );
}