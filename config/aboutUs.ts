export interface LocalizedText {
  en: string;
  km: string;
}

export interface AboutUsDate {
  id: string;
  date: string;
  title: LocalizedText;
  description: LocalizedText;
  image?: string;
}

export interface FavoriteMemory {
  href: string;
  title: LocalizedText;
  description: LocalizedText;
  image: string;
}

export interface AboutUsConfiguration {
  displayNames: {
    en: { first: string; second: string };
    km: { first: string; second: string };
  };
  websiteDescription: LocalizedText;
  relationshipStory: LocalizedText[];
  purpose: LocalizedText;
  relationshipStartDate: string;
  featuredPhoto: string;
  importantDates: AboutUsDate[];
  favoriteMemories: FavoriteMemory[];
  contact: {
    email: string;
    phone: string;
    address: string;
    googleMapsUrl: string;
    googleMapsEmbedUrl: string;
  };
}

// Edit these names and localized descriptions to update the shared story copy.
const relationshipStartDate = "2025-07-14";

// Add only verified relationship dates and memories from the existing collection.
const contactAddress = "Ph'av Village, Ph'av Commune, Baray District, Kampong Cham, Cambodia";
const contactAddressQuery = encodeURIComponent(contactAddress);

export const aboutUsConfig: AboutUsConfiguration = {
  displayNames: {
    en: { first: "Ty Ratter", second: "Chem Soklang" },
    km: { first: "ទី រ៉ាត់ទ័រ", second: "ជីម សុខឡាង" },
  },
  websiteDescription: {
    en: "A little world for the photographs, milestones, and moments we keep.",
    km: "ពិភពតូចមួយសម្រាប់រូបថត ព្រឹត្តិការណ៍ និងពេលវេលាដែលយើងរក្សាទុក។",
  },
  relationshipStory: [
    {
      en: "Every photograph holds a story and a memory that cannot be forgotten. Every smile, every moment beside one another, and every day we shared is part of a beautiful story I will keep in my heart forever.",
      km: "រូបថតនីមួយៗ មានរឿងរ៉ាវ និងអនុស្សាវរីយ៍ ដែលមិនអាចបំភ្លេចបាន។ រាល់ស្នាមញញឹម រាល់ពេលវេលាដែលយើងបាននៅក្បែរគ្នា និងរាល់ថ្ងៃដែលយើងធ្លាប់មានគ្នា សុទ្ធតែជាផ្នែកមួយនៃរឿងរ៉ាវដ៏ស្រស់ស្អាត ដែលខ្ញុំនឹងរក្សាទុកក្នុងបេះដូងជានិច្ច។",
    },
    {
      en: "Even as time passes, those memories remain meaningful. Sometimes a single photograph brings back the person I love, the smile that lights up my day, and moments I wish could happen again.",
      km: "ទោះបីពេលវេលាបានកន្លងផុតទៅក៏ដោយ អនុស្សាវរីយ៍ទាំងនោះនៅតែមានន័យសម្រាប់ខ្ញុំ។ ពេលខ្លះ រូបថតមួយសន្លឹកអាចនាំឱ្យខ្ញុំ នឹកឃើញដល់មនុស្សដែលខ្ញុំស្រឡាញ់ ស្នាមញញឹមរបស់អូន និងពេលវេលា ដែលខ្ញុំប្រាថ្នាថាអាចត្រឡប់ទៅវិញបាន។",
    },
  ],
  purpose: {
    en: "This website is more than a collection of photographs. It is a little home for our memories, the feelings tied to them, and the person who holds a special place in my heart.",
    km: "គេហទំព័រនេះមិនមែនគ្រាន់តែជាបណ្ដុំរូបថតនោះទេ។ វាជាកន្លែងតូចមួយសម្រាប់អនុស្សាវរីយ៍ អារម្មណ៍ដែលភ្ជាប់ជាមួយពួកវា និងមនុស្សដែលមានកន្លែងពិសេសក្នុងបេះដូងរបស់ខ្ញុំ។",
  },
  relationshipStartDate,
  featuredPhoto: "/future/future3.jpg",
  importantDates: [
    {
      id: "our-beginning",
      date: relationshipStartDate,
      title: {
        en: "The beginning of us",
        km: "ការចាប់ផ្តើមរឿងរ៉ាវរបស់យើង",
      },
      description: {
        en: "The day our shared story began.",
        km: "ថ្ងៃដែលរឿងរ៉ាវរបស់យើងបានចាប់ផ្តើម។",
      },
    },
  ],
  favoriteMemories: [
    {
      href: "/gallery/trip",
      title: { en: "Together Abroad", km: "ដំណើរកម្សាន្ត" },
      description: { en: "Stories & shared moments", km: "រឿងរ៉ាវ និងវេលាពិសេស" },
      image: "/images/trip.jpg",
    },
    {
      href: "/gallery/graduation",
      title: { en: "Graduation", km: "បញ្ចប់ការសិក្សា" },
      description: { en: "Achievement & remembrance", km: "ភាពជោគជ័យ និងការចងចាំ" },
      image: "/images1/graduation.jpg",
    },
    {
      href: "/gallery/future",
      title: { en: "Our Future", km: "អនាគតរួមគ្នា" },
      description: { en: "Dreams & aspirations", km: "ក្តីសុបិន និងគោលដៅ" },
      image: "/images2/future.jpg",
    },
  ],
  // Update these values to change the contact cards and map destination.
  contact: {
    email: "tyratter0@gmail.com",
    phone: "+855 93 725 577",
    address: contactAddress,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${contactAddressQuery}`,
    googleMapsEmbedUrl: `https://maps.google.com/maps?q=${contactAddressQuery}&output=embed`,
  },
};
