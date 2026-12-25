const instrumentals = [
  ["mekong-moon", "ពន្លឺចន្ទលើទន្លេមេគង្គ"],
  ["jasmine-breeze", "ក្លិនផ្កាម្លិះតាមខ្យល់"],
  ["two-hearts", "បេះដូងពីរនាពេលព្រឹក"],
  ["veranda-rain", "ទឹកភ្លៀងលើរានហាល"],
  ["first-smile", "ស្នាមញញឹមដំបូង"],
  ["lotus-pond", "ក្បែរស្រះឈូក"],
  ["little-letter", "សំបុត្រតូចមួយ"],
  ["kampot-sunset", "ថ្ងៃលិចនៅកំពត"],
  ["one-umbrella", "ក្រោមឆ័ត្រតែមួយ"],
  ["our-promise", "ពាក្យសន្យារបស់យើង"],
  ["floating-lanterns", "ប្រទីបលើផ្ទៃទឹក"],
  ["dancing-together", "រាំជាមួយអូន"],
  ["beside-you", "ក្បែរអូនជាផ្ទះបង"],
  ["road-to-kep", "ផ្លូវទៅកែប"],
  ["angkor-stars", "ផ្កាយលើមេឃអង្គរ"],
];

export const tracks = [
  { title: "បំណងស្នេហ៍", artist: "Kimly & Socheata", src: "/music/bomnang-sne.mp3" },
  { title: "ស្នេហ៍បរិសុទ្ធ", artist: "CHIWAWA (Seng & Cho)", src: "/music/sne-borisot.mp3" },
  { title: "ភ្ជាប់និស្ស័យ (NISAI)", artist: "OLICA ft. KZ", src: "/music/nisai.mp3" },
  { title: "Stay with Me V2", artist: "Phiti x All3gy", src: "/music/stay-with-me.mp3" },
  { title: "ផ្កាស្នេហ៍និរន្តរ៍", artist: "ផន សុផារី", src: "/music/pka-sne-nirun.mp3" },
  ...instrumentals.map(([slug, title]) => ({
    title,
    artist: "Our Memories · ភ្លេងសុទ្ធ",
    src: `/music/${slug}.mp3`,
  })),
];
