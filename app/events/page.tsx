"use client";

import { useLanguage } from "../components/LanguageContext";

export default function EventsPage() {
  const { language } = useLanguage();
  const isEnglish = language === "en";
  const events = [
    isEnglish ? "Sports Day" : "ថ្ងៃកីឡា",
    isEnglish ? "Graduation Ceremony" : "ពិធីបញ្ចប់ការសិក្សា",
    isEnglish ? "Water Festival" : "ព្រះរាជពិធីបុណ្យអុំទូក",
    isEnglish ? "Science Fair" : "ពិព័រណ៍វិទ្យាសាស្ត្រ",
    isEnglish ? "Teacher Activities" : "សកម្មភាពគ្រូ",
    isEnglish ? "Student Activities" : "សកម្មភាពសិស្ស",
  ];

  return (
    <main className="min-h-screen bg-black text-white p-10">
      <h1 className="text-5xl font-bold mb-10">
        {isEnglish ? "School Events" : "ព្រឹត្តិការណ៍សាលារៀន"}
      </h1>

      <div className="grid md:grid-cols-3 gap-6">
        {events.map((event) => (
          <div
            key={event}
            className="bg-gray-900 p-6 rounded-xl hover:bg-gray-800"
          >
            <h2 className="text-2xl font-bold">{event}</h2>
            <p className="text-gray-400 mt-2">
              {isEnglish
                ? "View photos from this event."
                : "មើលរូបភាពពីព្រឹត្តិការណ៍នេះ។"}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}