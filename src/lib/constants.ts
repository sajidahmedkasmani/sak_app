export const PRAYERS = [
  { key: "fajr", label: "Fajr", arabic: "الفجر" },
  { key: "dhuhr", label: "Dhuhr", arabic: "الظهر" },
  { key: "asr", label: "Asr", arabic: "العصر" },
  { key: "maghrib", label: "Maghrib", arabic: "المغرب" },
  { key: "isha", label: "Isha", arabic: "العشاء" },
] as const;

export type PrayerKey = (typeof PRAYERS)[number]["key"];
export type PrayerState = Record<PrayerKey, boolean>;

export const EXPENSE_CATEGORIES = ["Business", "Personal", "Studies"] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const TOPIC_STATUSES = ["Pending", "Revised", "Mastered"] as const;
export type TopicStatus = (typeof TOPIC_STATUSES)[number];

export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY ?? "Rs";

export const VERSES = [
  { ar: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا", en: "Indeed, with hardship comes ease.", ref: "Surah Ash-Sharh 94:5" },
  { ar: "فَاذْكُرُونِي أَذْكُرْكُمْ", en: "So remember Me; I will remember you.", ref: "Surah Al-Baqarah 2:152" },
  { ar: "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا", en: "Allah does not burden a soul beyond its capacity.", ref: "Surah Al-Baqarah 2:286" },
  { ar: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", en: "Verily, in the remembrance of Allah do hearts find rest.", ref: "Surah Ar-Ra'd 13:28" },
  { ar: "وَقُل رَّبِّ زِدْنِي عِلْمًا", en: "And say: My Lord, increase me in knowledge.", ref: "Surah Ta-Ha 20:114" },
  { ar: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ", en: "And whoever relies upon Allah — He is sufficient for him.", ref: "Surah At-Talaq 65:3" },
  { ar: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ", en: "Indeed, Allah is with the patient.", ref: "Surah Al-Baqarah 2:153" },
  { ar: "لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ", en: "Do not despair of the mercy of Allah.", ref: "Surah Az-Zumar 39:53" },
  { ar: "وَلَا تَهِنُوا وَلَا تَحْزَنُوا", en: "Do not weaken and do not grieve.", ref: "Surah Aal-Imran 3:139" },
  { ar: "لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ", en: "If you are grateful, I will surely increase you.", ref: "Surah Ibrahim 14:7" },
] as const;
