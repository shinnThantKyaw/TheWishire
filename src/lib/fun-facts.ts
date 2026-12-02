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
}

interface ZodiacInfo {
  /** 1-based inclusive month/day where this sign starts. */
  startMonth: number;
  startDay: number;
  name: string;
  dateRange: string;
  strengths: string;
}

// Ranges are stored as sign start dates; a date belongs to the sign whose
// start is the latest one at or before it (wrapping across the new year).
const ZODIAC: ZodiacInfo[] = [
  { startMonth: 1, startDay: 20, name: "Aquarius", dateRange: "Jan 20–Feb 18", strengths: "တီထွင်ဖန်တီးတတ်ပြီး ကွဲပြားတဲ့အမြင်ရှိသူ" },
  { startMonth: 2, startDay: 19, name: "Pisces", dateRange: "Feb 19–Mar 20", strengths: "ကြင်နာပြီး ဖန်တီးနိုင်စွမ်းမြင့်မားသူ" },
  { startMonth: 3, startDay: 21, name: "Aries", dateRange: "Mar 21–Apr 19", strengths: "ရဲရင့်ပြီး စိန်ခေါ်မှုတွေကို ချက်ချင်းရင်ဆိုင်တတ်သူ" },
  { startMonth: 4, startDay: 20, name: "Taurus", dateRange: "Apr 20–May 20", strengths: "သစ္စာတည်မြဲပြီး ခိုင်မာတဲ့ဆုံးဖြတ်ချက်ချတတ်သူ" },
  { startMonth: 5, startDay: 21, name: "Gemini", dateRange: "May 21–Jun 20", strengths: "ဆင်ခြင်တုံတရားမြန်ပြီး စကားပြောတတ်တဲ့အကျော်" },
  { startMonth: 6, startDay: 21, name: "Cancer", dateRange: "Jun 21–Jul 22", strengths: "နွေးထွေးပြီး စိတ်ခံစားမှုနက်ရှိုင်းသူ" },
  { startMonth: 7, startDay: 23, name: "Leo", dateRange: "Jul 23–Aug 22", strengths: "ချစ်စရာကောင်းပြီး သဘာဝကျတဲ့ခေါင်းဆောင်" },
  { startMonth: 8, startDay: 23, name: "Virgo", dateRange: "Aug 23–Sep 22", strengths: "အသေးစိတ်ကိုဂရုပြုတတ်ပြီး ပြီးပြည့်စုံကိုလိုက်ရှာသူ" },
  { startMonth: 9, startDay: 23, name: "Libra", dateRange: "Sep 23–Oct 22", strengths: "တန်ဖိုးထားတတ်ပြီး မျှတမှုကိုချစ်သူ" },
  { startMonth: 10, startDay: 23, name: "Scorpio", dateRange: "Oct 23–Nov 21", strengths: "စိတ်အားထက်သန်ပြီး နက်ရှိုင်းတဲ့ခံစားချက်ရှိသူ" },
  { startMonth: 11, startDay: 22, name: "Sagittarius", dateRange: "Nov 22–Dec 21", strengths: "လွတ်လပ်ချင်စိတ်ရှိပြီး စူးစမ်းလိုစိတ်များသူ" },
  { startMonth: 12, startDay: 22, name: "Capricorn", dateRange: "Dec 22–Jan 19", strengths: "ရည်ရွယ်ချက်ကြီးပြီး ကြိုးစားတဲ့သူ" },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const BIRTHSTONES: Record<number, { stone: string; meaning: string }> = {
  1: { stone: "Garnet", meaning: "ချစ်ခြင်းတွေ့ရှိမှုနဲ့ သစ္စာတည်မြဲမှုကို ကိုယ်စားပြုတယ်" },
  2: { stone: "Amethyst", meaning: "စိတ်ငြိမ်သက်မှုနဲ့ ဉာဏ်အလင်းပေးတယ်" },
  3: { stone: "Aquamarine", meaning: "အေးချမ်းတဲ့ပင်လယ်လို သက်တောင့်သက်သာမှုပေးတယ်" },
  4: { stone: "Diamond", meaning: "အနိစ္စမရှိတဲ့ချစ်ခြင်းနဲ့ အတွင်းပိုင်းခွန်အားကို ကိုယ်စားပြုတယ်" },
  5: { stone: "Emerald", meaning: "ကံကောင်းခြင်းနဲ့ ကြွယ်ဝမှုတွေကို ဆောင်ကြဥ်းပေးတယ်" },
  6: { stone: "Pearl", meaning: "သန့်ရှင်းခြင်းနဲ့ ရိုးသားစင်ကြယ်မှုကို ကိုယ်စားပြုတယ်" },
  7: { stone: "Ruby", meaning: "နှလုံးသားတွေ့ရှိမှုနဲ့ စိတ်အားထက်သန်မှုပေးတယ်" },
  8: { stone: "Peridot", meaning: "ပျော်ရွှင်မှုနဲ့ ချစ်စရာကောင်းမှုတွေကို ဆောင်ကြဥ်းပေးတယ်" },
  9: { stone: "Sapphire", meaning: "ဉာဏ်ပညာနဲ့ သစ္စာတည်မြဲမှုပေးတယ်" },
  10: { stone: "Opal", meaning: "ဖန်တီးနိုင်စွမ်းနဲ့ စွန့်လွှတ်အားထုတ်မှုကို နိုးထစေတယ်" },
  11: { stone: "Topaz", meaning: "ခွန်အားနဲ့ အောင်မြင်မှုဘက်ကို ဦးတည်စေတယ်" },
  12: { stone: "Turquoise", meaning: "ကာကွယ်မှုနဲ့ ခရီးသွားခြင်းကို နှစ်သက်စေတယ်" },
};

const BIRTH_FLOWERS: Record<number, { flower: string; meaning: string }> = {
  1: { flower: "Carnation & Snowdrop", meaning: "ချစ်ခြင်းနဲ့ကျေးဇူးတင်ခြင်းရဲ့ပန်း — နွေးထွေးမှုကိုအမြဲလက်ဆင့်ကြောင်းတယ်" },
  2: { flower: "Violet", meaning: "ရိုးရှင်းပြီးနူးညံ့တဲ့အချစ်လို — တိတ်တိတ်လေးကြွယ်ဝတဲ့စိတ်ရှိသူ" },
  3: { flower: "Daffodil", meaning: "နွေဦးရာသီရဲ့ပထမဆုံးပန်း — မျှော်လင့်ခြင်းနဲ့အသစ်ပြန်လည်ထူထောင်မှုကိုကိုယ်စားပြုတယ်" },
  4: { flower: "Sweet Pea & Daisy", meaning: "နူးညံ့ပြီးပျော်ရွှင်ဖွယ်ကောင်းကာဘဝနဲ့ပြည့်စုံတယ် — ငါတို့မျှဝေခဲ့တဲ့အမှတ်တရတွေလိုပဲ" },
  5: { flower: "Lily of the Valley", meaning: "ပြန်လည်မွေးဖွားခြင်းနဲ့ပျော်ရွှင်မှုရဲ့အဓိပ္ပာယ်" },
  6: { flower: "Rose", meaning: "ချစ်ခြင်းမေတ္တာရဲ့အထားဆုံးပန်း — အထူးသဖြင့်ချစ်သူတစ်ယောက်အတွက်" },
  7: { flower: "Larkspur", meaning: "ပျော်ရွှင်မှုနဲ့ငြိမ်သက်မှု — နွေးထွေးတဲ့စိတ်နှလုံးကိုကိုယ်စားပြုတယ်" },
  8: { flower: "Gladiolus", meaning: "စိတ်အားထက်သန်မှုနဲ့ရိုးသားစင်ကြယ်မှု — ချစ်ခြင်းကအမြဲတည်မြဲတယ်လို့ပြောတယ်" },
  9: { flower: "Aster", meaning: "ချစ်ခြင်းနဲ့ယုံကြည်မှု — ချစ်သူတွေကြားမှာအမြဲတမ်းရှိနေတယ်" },
  10: { flower: "Marigold", meaning: "နေရောင်ခြည်လိုတောက်ပတဲ့ပျော်ရွှင်မှု — စိတ်ဓာတ်တက်ကြွစေတယ်" },
  11: { flower: "Chrysanthemum", meaning: "ရိုးသားခြင်းနဲ့ပျော်ရွှင်မှု — ရိုးရှင်းပြီးနွေးထွေးတဲ့ချစ်ခြင်းကိုကိုယ်စားပြုတယ်" },
  12: { flower: "Narcissus & Holly", meaning: "ကံကောင်းခြင်းနဲ့ပျော်ရွှင်မှု — အေးချမ်းတဲ့ရာသီမှာရှိတဲ့နွေးထွေးမှု" },
};

const WEEKDAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

const WEEKDAY_DETAILS: Record<string, string> = {
  Sunday: "တနင်္ဂနွေနေ့ — နွေးထွေးပြီးသဘာဝကျတဲ့ခေါင်းဆောင်တစ်ယောက်",
  Monday: "တနင်္လာနေ့ — စဉ်းစားတွေးခေါ်တတ်ပြီး မိသားစုကိုအလွန်တန်ဖိုးထားသူ",
  Tuesday: "အင်္ဂါနေ့ — ရဲရင့်ပြီးစိန်ခေါ်မှုတွေကိုကြိုက်နှစ်သက်သူ",
  Wednesday: "ဗုဒ္ဓဟူးနေ့ — ဆင်ခြင်တုံတရားမြန်ပြီးပြောဆိုရတာကြိုက်သူ",
  Thursday: "ကြာသပတေးနေ့ — ကြီးမားတဲ့ရည်ရွယ်ချက်ရှိပြီးတိုးတက်ချင်စိတ်ရှိသူ",
  Friday: "သောကြာနေ့ — လူမှုဆက်ဆံရေးကောင်းပြီးပျော်ရွှင်စရာကောင်းသူ",
  Saturday: "စနေနေ့ — လွတ်လပ်ချင်စိတ်ရှိပြီးစွန့်စားရတာကြိုက်သူ",
};

const ELEMENTS = ["fire", "earth", "air", "water"] as const;
type Element = (typeof ELEMENTS)[number];

const ZODIAC_ELEMENT: Record<string, Element> = {
  Aries: "fire", Leo: "fire", Sagittarius: "fire",
  Taurus: "earth", Virgo: "earth", Capricorn: "earth",
  Gemini: "air", Libra: "air", Aquarius: "air",
  Cancer: "water", Scorpio: "water", Pisces: "water",
};

const LUCKY_COLORS: Record<Element, { title: string; detail: string }> = {
  fire: {
    title: "Coral Red & Orange",
    detail: "မီးရောင်တွေလို စွမ်းအားနဲ့အကြောင်းအရာအသစ်တွေစတင်ဖို့အားပေးတယ်",
  },
  earth: {
    title: "Forest Green & Brown",
    detail: "မြေကြီးရောင်တွေလိုတည်ငြိမ်မှုနဲ့ကြွယ်ဝမှုတွေကိုဆောင်ကြဥ်းတယ်",
  },
  air: {
    title: "Sky Blue & Teal",
    detail: "လေတိုက်ခတ်မှုလိုလွတ်လပ်မှုနဲ့ဉာဏ်အလင်းပေးတယ်",
  },
  water: {
    title: "Lavender & Indigo",
    detail: "ရေရောင်တွေလိုနက်ရှိုင်းတဲ့စိတ်ခံစားမှုနဲ့အိမ်မက်တွေကိုနိုးထစေတယ်",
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
    },
    {
      id: "birthstone",
      category: "Birthstone",
      title: `${stone.stone} — ${MONTHS[month - 1]}'s gem`,
      detail: stone.meaning,
    },
    {
      id: "birthFlower",
      category: "Birth Flower",
      title: flower.flower,
      detail: flower.meaning,
    },
    {
      id: "funFact",
      category: "Fun Fact",
      title: `Born on a ${weekday}`,
      detail: WEEKDAY_DETAILS[weekday],
    },
    {
      id: "luckyColor",
      category: "Lucky Color",
      title: lucky.title,
      detail: lucky.detail,
    },
  ];

  // Evergreen wish prompt — reuse the authored copy instead of duplicating it.
  const birthdayWish = copy.facts.sample.find((f) => f.id === "birthdayWish");
  if (birthdayWish) facts.push(birthdayWish);

  return facts;
};
