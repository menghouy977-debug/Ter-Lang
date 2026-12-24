import { aboutUsConfig } from "../../config/aboutUs";

export const RELATIONSHIP_START_DATE = aboutUsConfig.relationshipStartDate;
export const FEATURED_COUPLE_PHOTO = aboutUsConfig.featuredPhoto;

const monthNames = {
  en: [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ],
  km: [
    "មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា",
    "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ",
  ],
};

export function formatStoryDate(date: string, language: "en" | "km") {
  const [year, month, day] = date.split("-").map(Number);
  return `${day} ${monthNames[language][month - 1]} ${year}`;
}

export const timelineMilestones = aboutUsConfig.importantDates.map((milestone) => ({
  ...milestone,
  image: milestone.image ?? FEATURED_COUPLE_PHOTO,
}));

export const loveLetter = {
  image: FEATURED_COUPLE_PHOTO,
  greeting: {
    en: "My dearest,",
    km: "ទៅមនុស្សដែលខ្ញុំស្រឡាញ់",
  },
  body: {
    en: "Thank you for every shared smile, every quiet moment, and every beautiful chapter of our story. May we continue to create memories we will cherish forever.",
    km: "សូមអរគុណសម្រាប់ស្នាមញញឹម រាល់ពេលវេលាដ៏ស្ងប់សុខ និងជំពូកដ៏ស្រស់ស្អាតនៃរឿងរ៉ាវរបស់យើង។ សូមឲ្យពួកយើងបន្តបង្កើតអនុស្សាវរីយ៍ដែលនឹងនៅជាមួយយើងជានិច្ច។",
  },
  signoff: {
    en: "Forever, with love.",
    km: "ជាមួយក្តីស្រឡាញ់ជានិច្ច។",
  },
};
