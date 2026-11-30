/**
 * nickname-sync.ts
 *
 * Helpers to resolve and inject recipient and sender nicknames into copy,
 * ensuring no empty holes (e.g. "ကဲ ဒါကတော့ အတွက် ပြင်ပေးထားတဲ့") appear
 * anywhere in the creator builder or the recipient experience.
 */

export interface NicknameSourceConfig {
  recipientNickname?: string;
  senderNickname?: string;
}

export interface NicknameSourceWish {
  recipientName?: string;
  senderName?: string;
}

/**
 * Resolves recipient and sender casual nicknames with proper fallbacks.
 * Never returns empty string so recipient copy never has awkward holes.
 */
export const resolveNicknames = (
  config?: NicknameSourceConfig | null,
  wish?: NicknameSourceWish | null,
): { rn: string; sn: string } => {
  const rn =
    config?.recipientNickname?.trim() ||
    wish?.recipientName?.trim() ||
    "ချစ်ရသူ";
  const sn =
    config?.senderNickname?.trim() ||
    wish?.senderName?.trim() ||
    "ကိုကို";
  return { rn, sn };
};

/**
 * Injects nicknames into template variables ({recipientNickname}, {senderNickname})
 * AND repairs any copy where missing nicknames previously left empty gaps like
 * "ကဲ ဒါကတော့ အတွက် ပြင်ပေးထားတဲ့" or "ဒါကတော့ အတွက်".
 */
export const injectNicknamesIntoText = (
  text: string,
  recipientNickname: string,
  senderNickname: string,
): string => {
  if (!text) return text;
  const rn = recipientNickname.trim() || "ချစ်ရသူ";
  const sn = senderNickname.trim() || "ကိုကို";

  let res = text;

  // 1. Repair empty gap patterns from un-interpolated Burmese copy
  res = res.replace(/ကဲ\s*ဒါကတော့\s*အတွက်\s*ပြင်ပေးထားတဲ့/g, `ကဲ ဒါကတော့ ${rn}အတွက် ${sn}ပြင်ပေးထားတဲ့`);
  res = res.replace(/ကဲ\s*ဒါကတော့\s*အတွက်\s*ကိုကိုကြီးပြင်ပေးထားတဲ့/g, `ကဲ ဒါကတော့ ${rn}အတွက် ${sn}ပြင်ပေးထားတဲ့`);
  res = res.replace(/ကဲ\s*ဒါကတော့\s*အတွက်/g, `ကဲ ဒါကတော့ ${rn}အတွက်`);
  res = res.replace(/ဒါကတော့\s*အတွက်\s*(?:ကိုကိုကြီး|ကိုကို)?\s*ပေးမယ့်/g, `ဒါကတော့ ${rn}အတွက် ${sn}ပေးမယ့်`);
  res = res.replace(/ဒါကတော့\s*အတွက်\s*မွေးနေ့ကိတ်လေးပါ/g, `ဒါကတော့ ${rn}အတွက် မွေးနေ့ကိတ်လေးပါ`);
  res = res.replace(/ဒါကတော့\s*အတွက်/g, `ဒါကတော့ ${rn}အတွက်`);
  res = res.replace(/(?:^|\b|\s)အတွက်\s*လက်ဆောင်တွေကတော့/g, ` ${rn}အတွက် လက်ဆောင်တွေကတော့`);
  res = res.replace(/ဒါကတော့\s*နဲ့\s*တို့ရဲ့/g, `ဒါကတော့ ${sn}နဲ့ ${rn}တို့ရဲ့`);
  res = res.replace(/(?:^|\b|\s)ရဲ့\s*အမှတ်တရလေးတွေ/g, ` ${sn}ရဲ့ အမှတ်တရလေးတွေ`);
  res = res.replace(/(?:^|\b|\s)တို့ရဲ့\s*အမှတ်တရလေးတွေ/g, ` ${sn}တို့ရဲ့ အမှတ်တရလေးတွေ`);
  res = res.replace(/(?:^|\b|\s)အတွက်\s*လက်ဆောင်လေးကတော့ဒါလေးပါ/g, ` ${rn}အတွက်လက်ဆောင်လေးကတော့ဒါလေးပါ`);
  res = res.replace(/(?:^|\b|\s)အတွက်\s*လက်ဆောင်လေးကို\s*ကြည့်လို့ရပါပြီ/g, ` ${rn}အတွက်လက်ဆောင်လေးကို ကြည့်လို့ရပါပြီ`);
  res = res.replace(/(?:^|\b|\s)အတွက်\s*ချစ်သက်လက်ဆောင်/g, ` ${rn} အတွက် ချစ်သက်လက်ဆောင်`);
  res = res.replace(/(?:^|\b|\s)အတွက်\s*မွေးနေ့လက်ဆောင်/g, ` ${rn} အတွက် မွေးနေ့လက်ဆောင်`);
  res = res.replace(/(?:^|\b|\s)အတွက်\s*သီတင်းကျွတ်လက်ဆောင်/g, ` ${rn} အတွက် သီတင်းကျွတ်လက်ဆောင်`);
  res = res.replace(/(?:^|\b|\s)အတွက်\s*သင်္ကြန်လက်ဆောင်/g, ` ${rn} အတွက် သင်္ကြန်လက်ဆောင်`);

  // 2. Interpolate standard template tokens
  res = res.replace(/\{recipientNickname\}/g, rn);
  res = res.replace(/\{senderNickname\}/g, sn);
  res = res.replace(/\{recipientName\}/g, rn);
  res = res.replace(/\{senderName\}/g, sn);

  return res.trim();
};
