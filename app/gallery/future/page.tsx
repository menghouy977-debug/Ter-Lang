"use client";

import Link from "next/link";
import { useLanguage } from "../../components/LanguageContext";

export default function FutureGallery() {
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
        {isEnglish ? "🌟 Future Together Gallery" : "🌟 វិចិត្រសាលអនាគតរួមគ្នា"}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <img
          src="/future/future1.jpg"
          alt="Future 1"
          className="w-full h-auto max-h-[500px] object-contain rounded-xl"
        />

        <img
          src="/future/future2.jpg"
          alt="Future 2"
          className="w-full h-auto max-h-[500px] object-contain rounded-xl"
        />

        <img
          src="/future/future3.jpg"
          alt="Future 3"
          className="w-full h-auto max-h-[500px] object-contain rounded-xl"
        />

        <img
          src="/future/future4.jpg"
          alt="Future 4"
          className="w-full h-auto max-h-[500px] object-contain rounded-xl"
        />
      </div>
    </main>
  );
}