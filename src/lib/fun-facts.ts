import { copy } from "@/config/copy";

/**
 * Fun facts derived from the recipient's birthdate (Basics step).
 * Pure data — no hooks — so page.tsx can compute once on the server
 * and hand the result to the experience flow as props.
 *
 * Fact ids must match FACT_DESIGN keys in fancy-facts-stage.tsx.
 */

export interface FactItem {
  id: string;
  category: string;
  title: string;
  detail: string;
  en?: {
    category: string;
    title: string;
    detail: string;
  };
}

interface ZodiacInfo {
  /** 1-based inclusive month/day where this sign starts. */
  startMonth: number;
  startDay: number;
  name: string;
  dateRange: string;
  strengths: string;
  strengthsEn: string;
}

// Ranges are stored as sign start dates; a date belongs to the sign whose
// start is the latest one at or before it (wrapping across the new year).
const ZODIAC: ZodiacInfo[] = [
  {
    startMonth: 1,
    startDay: 20,
    name: "Aquarius",
    dateRange: "Jan 20–Feb 18",
    strengths: "တီထွင်ဖန်တီးတတ်ပြီး ကွဲပြားတဲ့အမြင်ရှိသူ",
    strengthsEn: "Inventive, original, and full of fresh perspectives",
  },
  {
    startMonth: 2,
    startDay: 19,
    name: "Pisces",
    dateRange: "Feb 19–Mar 20",
    strengths: "ကြင်နာပြီး ဖန်တီးနိုင်စွမ်းမြင့်မားသူ",
    strengthsEn: "Gentle-hearted, empathetic, and deeply creative",
  },
  {
    startMonth: 3,
    startDay: 21,
    name: "Aries",
    dateRange: "Mar 21–Apr 19",
    strengths: "ရဲရင့်ပြီး စိန်ခေါ်မှုတွေကို ချက်ချင်းရင်ဆိုင်တတ်သူ",
    strengthsEn: "Bold, energetic, and fearless in chasing what matters",
  },
  {
    startMonth: 4,
    startDay: 20,
    name: "Taurus",
    dateRange: "Apr 20–May 20",
    strengths: "သစ္စာတည်မြဲပြီး ခိုင်မာတဲ့ဆုံးဖြတ်ချက်ချတတ်သူ",
    strengthsEn: "Loyal, grounded, and wonderfully steadfast",
  },
  {
    startMonth: 5,
    startDay: 21,
    name: "Gemini",
    dateRange: "May 21–Jun 20",
    strengths: "ဆင်ခြင်တုံတရားမြန်ပြီး စကားပြောတတ်တဲ့အကျော်",
    strengthsEn: "Quick-witted, curious, and effortlessly expressive",
  },
  {
    startMonth: 6,
    startDay: 21,
    name: "Cancer",
    dateRange: "Jun 21–Jul 22",
    strengths: "နွေးထွေးပြီး စိတ်ခံစားမှုနက်ရှိုင်းသူ",
    strengthsEn: "Warm, nurturing, and deeply caring toward loved ones",
  },
  {
    startMonth: 7,
    startDay: 23,
    name: "Leo",
    dateRange: "Jul 23–Aug 22",
    strengths: "ချစ်စရာကောင်းပြီး သဘာဝခေါင်းဆောင်",
    strengthsEn: "Radiant, charismatic, and a natural-born leader",
  },
  {
    startMonth: 8,
    startDay: 23,
    name: "Virgo",
    dateRange: "Aug 23–Sep 22",
    strengths: "အသေးစိတ်ကိုဂရုပြုတတ်ပြီး ပြီးပြည့်စုံကိုလိုက်ရှာသူ",
    strengthsEn: "Thoughtful, attentive to detail, and quietly brilliant",
  },
  {
    startMonth: 9,
    startDay: 23,
    name: "Libra",
    dateRange: "Sep 23–Oct 22",
    strengths: "တန်ဖိုးထားတတ်ပြီး မျှတမှုကိုချစ်သူ",
    strengthsEn: "Graceful, fair-minded, and appreciative of beauty",
  },
  {
    startMonth: 10,
    startDay: 23,
    name: "Scorpio",
    dateRange: "Oct 23–Nov 21",
    strengths: "စိတ်အားထက်သန်ပြီး နက်ရှိုင်းတဲ့ခံစားချက်ရှိသူ",
    strengthsEn: "Passionate, intuitive, and fiercely devoted",
  },
  {
    startMonth: 11,
    startDay: 22,
    name: "Sagittarius",
    dateRange: "Nov 22–Dec 21",
    strengths: "လွတ်လပ်ချင်စိတ်ရှိပြီး စူးစမ်းလိုစိတ်များသူ",
    strengthsEn: "Free-spirited, optimistic, and adventurous at heart",
  },
  {
    startMonth: 12,
    startDay: 22,
    name: "Capricorn",
    dateRange: "Dec 22–Jan 19",
    strengths: "ရည်ရွယ်ချက်ကြီးပြီး ကြိုးစားတဲ့သူ",
    strengthsEn: "Ambitious, resilient, and quietly unstoppable",
  },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const BIRTHSTONES: Record<number, { stone: string; meaning: string; meaningEn: string }> = {
  1: { stone: "Garnet", meaning: "ချစ်ခြင်းတွေ့ရှိမှုနဲ့ သစ္စာတည်မြဲမှုကို ကိုယ်စားပြုတယ်", meaningEn: "Symbol of deep affection, trust, and enduring loyalty." },
  2: { stone: "Amethyst", meaning: "စိတ်ငြိမ်သက်မှုနဲ့ ဉာဏ်အလင်းပေးတယ်", meaningEn: "Brings inner peace, clarity, and gentle wisdom." },
  3: { stone: "Aquamarine", meaning: "အေးချမ်းတဲ့ပင်လယ်လို သက်တောင့်သက်သာမှုပေးတယ်", meaningEn: "Calm and soothing like a sunlit ocean breeze." },
  4: { stone: "Diamond", meaning: "အနိစ္စမရှိတဲ့ချစ်ခြင်းနဲ့ အတွင်းပိုင်းခွန်အားကို ကိုယ်စားပြုတယ်", meaningEn: "Symbol of eternal love and unbreakable inner strength." },
  5: { stone: "Emerald", meaning: "ကံကောင်းခြင်းနဲ့ ကြွယ်ဝမှုတွေကို ဆောင်ကြဥ်းပေးတယ်", meaningEn: "Invites good fortune, renewal, and quiet abundance." },
  6: { stone: "Pearl", meaning: "သန့်ရှင်းခြင်းနဲ့ ရိုးသားစင်ကြယ်မှုကို ကိုယ်စားပြုတယ်", meaningEn: "Represents purity, sincerity, and timeless grace." },
  7: { stone: "Ruby", meaning: "နှလုံးသားတွေ့ရှိမှုနဲ့ စိတ်အားထက်သန်မှုပေးတယ်", meaningEn: "Sparks heartfelt warmth, courage, and joyful passion." },
  8: { stone: "Peridot", meaning: "ပျော်ရွှင်မှုနဲ့ ချစ်စရာကောင်းမှုတွေကို ဆောင်ကြဥ်းပေးတယ်", meaningEn: "Radiates positivity, brightness, and effortless charm." },
  9: { stone: "Sapphire", meaning: "ဉာဏ်ပညာနဲ့ သစ္စာတည်မြဲမှုပေးတယ်", meaningEn: "Stands for wisdom, depth, and steadfast devotion." },
  10: { stone: "Opal", meaning: "ဖန်တီးနိုင်စွမ်းနဲ့ စွန့်လွှတ်အားထုတ်မှုကို နိုးထစေတယ်", meaningEn: "Awakens imagination, inspiration, and vibrant dreams." },
  11: { stone: "Topaz", meaning: "ခွန်အားနဲ့ အောင်မြင်မှုဘက်ကို ဦးတည်စေတယ်", meaningEn: "Channels strength, warmth, and bright success." },
  12: { stone: "Turquoise", meaning: "ကာကွယ်မှုနဲ့ ခရီးသွားခြင်းကို နှစ်သက်စေတယ်", meaningEn: "A protective talisman for happy journeys and serene days." },
};

const BIRTH_FLOWERS: Record<number, { flower: string; meaning: string; meaningEn: string }> = {
  1: { flower: "Carnation & Snowdrop", meaning: "ချစ်ခြင်းနဲ့ကျေးဇူးတင်ခြင်းရဲ့ပန်း — နွေးထွေးမှုကိုအမြဲလက်ဆင့်ကြောင်းတယ်", meaningEn: "Blossoms of love and gratitude — always passing warmth along." },
  2: { flower: "Violet", meaning: "ရိုးရှင်းပြီးနူးညံ့တဲ့အချစ်လို — တိတ်တိတ်လေးကြွယ်ဝတဲ့စိတ်ရှိသူ", meaningEn: "Like quiet, tender affection — graceful, modest, and rich in heart." },
  3: { flower: "Daffodil", meaning: "နွေဦးရာသီရဲ့ပထမဆုံးပန်း — မျှော်လင့်ခြင်းနဲ့အသစ်ပြန်လည်ထူထောင်မှုကိုကိုယ်စားပြုတယ်", meaningEn: "Spring's first bloom — a bright emblem of hope and fresh beginnings." },
  4: { flower: "Sweet Pea & Daisy", meaning: "နူးညံ့ပြီးပျော်ရွှင်ဖွယ်ကောင်းကာဘဝနဲ့ပြည့်စုံတယ် — ငါတို့မျှဝေခဲ့တဲ့အမှတ်တရတွေလိုပဲ", meaningEn: "Delicate, joyful, and full of life — just like our favorite memories together." },
  5: { flower: "Lily of the Valley", meaning: "ပြန်လည်မွေးဖွားခြင်းနဲ့ပျော်ရွှင်မှုရဲ့အဓိပ္ပာယ်", meaningEn: "Stands for sweet happiness and the gentle return of joy." },
  6: { flower: "Rose", meaning: "ချစ်ခြင်းမေတ္တာရဲ့အထားဆုံးပန်း — အထူးသဖြင့်ချစ်သူတစ်ယောက်အတွက်", meaningEn: "The classic bloom of love — timeless, warm, and deeply cherished." },
  7: { flower: "Larkspur", meaning: "ပျော်ရွှင်မှုနဲ့ငြိမ်သက်မှု — နွေးထွေးတဲ့စိတ်နှလုံးကိုကိုယ်စားပြုတယ်", meaningEn: "Reflects an open heart, lightness, and serene joy." },
  8: { flower: "Gladiolus", meaning: "စိတ်အားထက်သန်မှုနဲ့ရိုးသားစင်ကြယ်မှု — ချစ်ခြင်းကအမြဲတည်မြဲတယ်လို့ပြောတယ်", meaningEn: "Honesty, strength of character, and love that stands tall." },
  9: { flower: "Aster", meaning: "ချစ်ခြင်းနဲ့ယုံကြည်မှု — ချစ်သူတွေကြားမှာအမြဲတမ်းရှိနေတယ်", meaningEn: "A quiet promise of love, faith, and lasting affection." },
  10: { flower: "Marigold", meaning: "နေရောင်ခြည်လိုတောက်ပတဲ့ပျော်ရွှင်မှု — စိတ်ဓာတ်တက်ကြွစေတယ်", meaningEn: "Golden, sunlit warmth that lifts every spirit around you." },
  11: { flower: "Chrysanthemum", meaning: "ရိုးသားခြင်းနဲ့ပျော်ရွှင်မှု — ရိုးရှင်းပြီးနွေးထွေးတဲ့ချစ်ခြင်းကိုကိုယ်စားပြုတယ်", meaningEn: "Sincerity, friendship, and joy rooted in genuine kindness." },
  12: { flower: "Narcissus & Holly", meaning: "ကံကောင်းခြင်းနဲ့ပျော်ရွှင်မှု — အေးချမ်းတဲ့ရာသီမှာရှိတဲ့နွေးထွေးမှု", meaningEn: "Good fortune and cozy cheer sparkling through the winter season." },
};

const WEEKDAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

const WEEKDAY_DETAILS: Record<string, { my: string; en: string }> = {
  Sunday: {
    my: "တနင်္ဂနွေနေ့ — နွေးထွေးပြီးသဘာဝခေါင်းဆောင်တစ်ယောက်",
    en: "Sunday child — warm-hearted, radiant, and a natural leader.",
  },
  Monday: {
    my: "တနင်္လာနေ့ — စဉ်းစားတွေးခေါ်တတ်ပြီး မိသားစုကိုအလွန်တန်ဖိုးထားသူ",
    en: "Monday child — thoughtful, intuitive, and deeply devoted to loved ones.",
  },
  Tuesday: {
    my: "အင်္ဂါနေ့ — ရဲရင့်ပြီးစိန်ခေါ်မှုတွေကိုကြိုက်နှစ်သက်သူ",
    en: "Tuesday child — spirited, brave, and energized by new challenges.",
  },
  Wednesday: {
    my: "ဗုဒ္ဓဟူးနေ့ — ဆင်ခြင်တုံတရားမြန်ပြီးပြောဆိုရတာကြိုက်သူ",
    en: "Wednesday child — quick-minded, curious, and wonderful in conversation.",
  },
  Thursday: {
    my: "ကြာသပတေးနေ့ — ကြီးမားတဲ့ရည်ရွယ်ချက်ရှိပြီးတိုးတက်ချင်စိတ်ရှိသူ",
    en: "Thursday child — big-dreaming, optimistic, and always growing.",
  },
  Friday: {
    my: "သောကြာနေ့ — လူမှုဆက်ဆံရေးကောင်းပြီးပျော်ရွှင်စရာကောင်းသူ",
    en: "Friday child — charming, sociable, and effortless at brightening any room.",
  },
  Saturday: {
    my: "စနေနေ့ — လွတ်လပ်ချင်စိတ်ရှိပြီးစွန့်စားရတာကြိုက်သူ",
    en: "Saturday child — independent, adventurous, and grounded in quiet wisdom.",
  },
};

const ELEMENTS = ["fire", "earth", "air", "water"] as const;
type Element = (typeof ELEMENTS)[number];

const ZODIAC_ELEMENT: Record<string, Element> = {
  Aries: "fire", Leo: "fire", Sagittarius: "fire",
  Taurus: "earth", Virgo: "earth", Capricorn: "earth",
  Gemini: "air", Libra: "air", Aquarius: "air",
  Cancer: "water", Scorpio: "water", Pisces: "water",
};

const LUCKY_COLORS: Record<Element, { title: string; detail: string; detailEn: string }> = {
  fire: {
    title: "Coral Red & Orange",
    detail: "မီးရောင်တွေလို စွမ်းအားနဲ့အကြောင်းအရာအသစ်တွေစတင်ဖို့အားပေးတယ်",
    detailEn: "Fiery hues that fuel energy, warmth, and bold new adventures.",
  },
  earth: {
    title: "Forest Green & Brown",
    detail: "မြေကြီးရောင်တွေလိုတည်ငြိမ်မှုနဲ့ကြွယ်ဝမှုတွေကိုဆောင်ကြဥ်းတယ်",
    detailEn: "Earthy tones that bring calm balance, harmony, and steady growth.",
  },
  air: {
    title: "Sky Blue & Teal",
    detail: "လေတိုက်ခတ်မှုလိုလွတ်လပ်မှုနဲ့ဉာဏ်အလင်းပေးတယ်",
    detailEn: "Breezy shades evoking freedom, clarity, and fresh inspiration.",
  },
  water: {
    title: "Lavender & Indigo",
    detail: "ရေရောင်တွေလိုနက်ရှိုင်းတဲ့စိတ်ခံစားမှုနဲ့အိမ်မက်တွေကိုနိုးထစေတယ်",
    detailEn: "Dreamy shades that awaken deep intuition, peace, and quiet magic.",
  },
};

/**
 * Sign whose start date is the latest one at or before (month, day).
 * ZODIAC is ordered ascending by start date, so the last match wins.
 * Capricorn (Dec 22) wraps into January — handled by the guard.
 */
const findZodiac = (month: number, day: number): ZodiacInfo => {
  if (month === 1 && day < 20) {
    return ZODIAC[ZODIAC.length - 1]; // Capricorn: Dec 22 → Jan 19
  }
  let best: ZodiacInfo = ZODIAC[0];
  for (const sign of ZODIAC) {
    const started =
      month > sign.startMonth ||
      (month === sign.startMonth && day >= sign.startDay);
    if (started) best = sign;
  }
  return best;
};

/**
 * Compute the fun-facts cards for a birthdate (YYYY-MM-DD from <input type="date">).
 * Returns [] when the birthdate is missing/invalid — callers hide the
 * facts screen entirely in that case.
 */
export const computeFunFacts = (birthdate?: string): FactItem[] => {
  if (!birthdate) return [];
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthdate);
  if (!m) return [];
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return [];

  const zodiac = findZodiac(month, day);
  const stone = BIRTHSTONES[month];
  const flower = BIRTH_FLOWERS[month];
  const weekday = WEEKDAYS[new Date(birthdate + "T12:00:00").getDay()];
  const lucky = LUCKY_COLORS[ZODIAC_ELEMENT[zodiac.name]];

  const facts: FactItem[] = [
    {
      id: "zodiac",
      category: "ရာသီခွင်",
      title: `${zodiac.name} — ${zodiac.dateRange}`,
      detail: `ရာသီခွင်ရဲ့အားသာချက် — ${zodiac.strengths}`,
      en: {
        category: "Zodiac",
        title: `${zodiac.name} — ${zodiac.dateRange}`,
        detail: `Cosmic strengths — ${zodiac.strengthsEn}`,
      },
    },
    {
      id: "birthstone",
      category: "Birth Stone",
      title: `${stone.stone} — ${MONTHS[month - 1]}'s gem`,
      detail: stone.meaning,
      en: {
        category: "Birth Stone",
        title: `${stone.stone} — ${MONTHS[month - 1]}'s gem`,
        detail: stone.meaningEn,
      },
    },
    {
      id: "birthFlower",
      category: "Birth Flower",
      title: flower.flower,
      detail: flower.meaning,
      en: {
        category: "Birth Flower",
        title: flower.flower,
        detail: flower.meaningEn,
      },
    },
    {
      id: "funFact",
      category: "Fun Fact",
      title: `Born on a ${weekday}`,
      detail: WEEKDAY_DETAILS[weekday].my,
      en: {
        category: "Fun Fact",
        title: `Born on a ${weekday}`,
        detail: WEEKDAY_DETAILS[weekday].en,
      },
    },
    {
      id: "luckyColor",
      category: "Lucky Color",
      title: lucky.title,
      detail: lucky.detail,
      en: {
        category: "Lucky Color",
        title: lucky.title,
        detail: lucky.detailEn,
      },
    },
  ];

  // Evergreen wish prompt — reuse the authored copy instead of duplicating it.
  const birthdayWish = copy.facts.sample.find((f) => f.id === "birthdayWish");
  if (birthdayWish) facts.push(birthdayWish);

  return facts;
};
