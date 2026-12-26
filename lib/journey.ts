export const topics = [
  ["When we first met", "ពេលយើងជួបគ្នាដំបូង"],
  ["Our first date", "ការណាត់ជួបដំបូង"],
  ["Favorite memories", "អនុស្សាវរីយ៍សំណព្វ"],
  ["Our adventures", "ដំណើរផ្សងព្រេង"],
  ["Engagement", "ពិធីភ្ជាប់ពាក្យ"],
  ["Wedding", "អាពាហ៍ពិពាហ៍"],
  ["Our future", "អនាគតរបស់យើង"],
];
export type Chapter = {
  en: string;
  km: string;
  textEn: string;
  textKm: string;
  date: string;
  photo: string;
  visible: boolean;
};
const lines = [
  [
    "Of all the people in the world, I’m glad it was you.",
    "ក្នុងចំណោមមនុស្សជាច្រើនលើលោក ខ្ញុំរីករាយដែលបានជួបអ្នក។",
  ],
  [
    "If I could live that day again, I’d want a little more time with you.",
    "បើអាចត្រឡប់ទៅថ្ងៃនោះវិញ ខ្ញុំចង់មានពេលនៅជាមួយអ្នកយូរបន្តិចទៀត។",
  ],
  [
    "I keep coming back to the little moments that made us laugh.",
    "ខ្ញុំតែងនឹកដល់គ្រាតូចៗដែលធ្វើឱ្យយើងសើចជាមួយគ្នា។",
  ],
  [
    "My favorite part of any trip is having you beside me.",
    "អ្វីដែលខ្ញុំស្រឡាញ់បំផុតក្នុងគ្រប់ដំណើរ គឺមានអ្នកនៅក្បែរ។",
  ],
  [
    "A promise I want to keep in the small things I do every day.",
    "ពាក្យសន្យាដែលខ្ញុំចង់រក្សាតាមរយៈទង្វើតូចៗរាល់ថ្ងៃ។",
  ],
  [
    "When I picture forever, I see your hand in mine.",
    "ពេលខ្ញុំស្រមៃពីអនាគត ខ្ញុំឃើញយើងកាន់ដៃគ្នា។",
  ],
  [
    "Save a little room here for all the mornings we haven’t seen yet.",
    "ទុកកន្លែងតូចមួយនៅទីនេះ សម្រាប់ព្រឹកថ្មីៗដែលយើងនឹងជួបជាមួយគ្នា។",
  ],
];
export const defaults = {
  chapters: topics.map(
    ([en, km], i): Chapter => ({
      en,
      km,
      textEn: lines[i][0],
      textKm: lines[i][1],
      date: "",
      photo: "",
      visible: true,
    }),
  ),
  background: true,
  maintenance: false,
  surprise: false,
  messageEn: "",
  messageKm: "",
  noticeEn: "",
  noticeKm: "",
};
export type Journey = typeof defaults;

export function forVisitors(v: Journey) {
  return {
    ...v,
    chapters: v.chapters.filter((c) => c.visible),
    messageEn: v.surprise ? v.messageEn : "",
    messageKm: v.surprise ? v.messageKm : "",
    noticeEn: v.maintenance ? v.noticeEn : "",
    noticeKm: v.maintenance ? v.noticeKm : "",
  };
}
