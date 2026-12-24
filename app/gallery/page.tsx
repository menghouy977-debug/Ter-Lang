"use client";

import Link from "next/link";
import { useLanguage } from "../components/LanguageContext";

export default function GalleryPage() {
  const { language } = useLanguage();
  const isEnglish = language === "en";

  const galleries = [
    {
      href: "/gallery/trip",
      emoji: "🌴",
      title: isEnglish ? "Trips" : "ដំណើរកម្សាន្ត",
      image: "/images/trip.jpg",
    },
    {
      href: "/gallery/graduation",
      emoji: "🎓",
      title: isEnglish ? "Graduation" : "បញ្ចប់ការសិក្សា",
      image: "/images1/graduation.jpg",
    },
    {
      href: "/gallery/future",
      emoji: "🌟",
      title: isEnglish ? "Our Future" : "អនាគតរួមគ្នា",
      image: "/images2/future.jpg",
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-950 px-6 py-16 text-white md:px-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-10 text-center text-4xl font-bold md:text-6xl">
          {isEnglish ? "Our Gallery" : "វិចិត្រសាលរបស់យើង"}
        </h1>

        <div className="grid gap-6 md:grid-cols-3">
          {galleries.map((gallery) => (
            <Link
              key={gallery.href}
              href={gallery.href}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/10 shadow-2xl transition hover:-translate-y-2 hover:bg-white/15"
            >
              <img
                src={gallery.image}
                alt={gallery.title}
                className="h-72 w-full object-cover md:h-96"
              />
              <h2 className="p-5 text-center text-2xl font-bold">
                {gallery.emoji} {gallery.title}
              </h2>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
