/**
 * Landing page copy — English (source of truth) + Myanmar.
 * `LandingCopy = typeof en` means a missing/extra key in `my`
 * fails `tsc`, so the two languages can never drift silently.
 */

export type LandingLang = "en" | "my";

const en = {
  nav: {
    how: "How it works",
    features: "Features",
    dashboard: "Dashboard",
    startCreating: "Start Creating",
    startCreatingShort: "Start",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    mobileNav: "Mobile",
    signIn: "Sign In",
    signOut: "Sign Out",
    newWish: "New Wish",
    openProfile: "Open account menu",
  },
  hero: {
    badge: "Interactive wish websites, wrapped in a link",
    headlineBefore: "Create",
    headlineAccent: "surprise",
    headlineAfter: "experiences that feel like gifts",
    sub: "Wishire turns your words, photos, and memories into an animated wish website — a personal, interactive gift your loved one opens with a single link.",
    startCreating: "Start Creating",
    goToDashboard: "Go to Dashboard",
    trust: ["No sign-up to start", "No app download", "Preview before you share"],
  },
  about: {
    eyebrow: "What is Wishire",
    title: "A gift that lives in a link",
    p1: "Wishire is a platform for creating personalized, interactive wish websites for birthdays, anniversaries, and every celebration in between. Instead of a plain message, you send an experience: animated chapters, photos, memories, music, and little challenges — all wrapped into one beautiful page made just for them.",
    p2: "Built for anyone who wants to say something meaningful — and make opening it feel as special as the words inside.",
  },
  audiences: {
    eyebrow: "Who it's for",
    title: "Made for the people you care about",
    items: [
      {
        title: "For partners",
        description:
          "Anniversaries, birthdays, Valentine's Day — make the moment feel handmade, not bought.",
      },
      {
        title: "For friends",
        description:
          "Birthdays, farewells, shared memories — turn your inside jokes into a journey they can open.",
      },
      {
        title: "For family",
        description:
          "Parents, siblings, kids — celebrate from anywhere in the world as if you were there.",
      },
    ],
  },
  steps: {
    eyebrow: "How it works",
    title: "From idea to link in four steps",
    items: [
      {
        title: "Start creating",
        description:
          "Hit the button — no account needed. Your draft is ready in seconds.",
      },
      {
        title: "Tell your story",
        description:
          "Write a letter, add photos, a timeline of memories, and their favorite song.",
      },
      {
        title: "Add a surprise gate",
        description:
          "Lock the gift behind a passcode, a quiz, or a little game they have to win.",
      },
      {
        title: "Publish & share",
        description:
          "Get a unique link and QR code. They open it on any device — no app to install.",
      },
    ],
  },
  features: {
    eyebrow: "Features",
    title: "Everything a good surprise needs",
    items: [
      {
        title: "Emotional experiences",
        description:
          "Not just a card — an interactive journey with animations and surprises at every step.",
      },
      {
        title: "Unwrap moments",
        description:
          "Gift boxes, challenges, and spin wheels — every stage builds anticipation before the reveal.",
      },
      {
        title: "Shareable links",
        description:
          "Publish and share via a unique link with a QR code. Works on any device, instantly.",
      },
    ],
  },
  cta: {
    title: "Ready to make someone's day?",
    subtitle: "Start building now — your first surprise is only minutes away.",
    button: "Start Creating",
  },
  footer: {
    tagline:
      "Personalized, interactive surprise websites for the people you love.",
    product: "Product",
    account: "Account",
    how: "How it works",
    features: "Features",
    dashboard: "Dashboard",
    signIn: "Sign in",
    createAccount: "Create account",
    startCreating: "Start creating",
    rights: "All rights reserved.",
  },
};

export type LandingCopy = typeof en;

const my: LandingCopy = {
  nav: {
    how: "ဘယ်လိုအလုပ်လုပ်လဲ",
    features: "လုပ်ဆောင်ချက်များ",
    dashboard: "ဒက်ရှ်ဘုတ်",
    startCreating: "ဖန်တီးစတ်မယ်",
    startCreatingShort: "စတ်မယ်",
    openMenu: "မီနူးဖွင့်ရန်",
    closeMenu: "မီနူးပိတ်ရန်",
    switchToLight: "အသွင်အပြင်အလင်းပြောင်းရန်",
    switchToDark: "အသွင်အပြင်အမှောင်ပြောင်းရန်",
    mobileNav: "မိုဘိုင်းမီနူး",
    signIn: "ဝင်ရောက်ရန်",
    signOut: "ထွက်ရန်",
    newWish: "ဆုမွန်သစ်",
    openProfile: "အကောင့်မီနူး",
  },
  hero: {
    badge: "လင့်ခ်တစ်ခုထဲမှာ အပြန်အလှန်ဆုတောင်းစာ ဝက်ဘ်ဆိုဒ်များ",
    headlineBefore: "ဖန်တီးပါ",
    headlineAccent: "အံ့သြဖွယ်",
    headlineAfter: "လက်ဆောင်တွေလို ခံစားရတဲ့အတွေ့အကြုံများ",
    sub: "Wishire ကသင့်စကားလုံးတွေ၊ ဓာတ်ပုံတွေနဲ့အမှတ်တရတွေကို လှုပ်ရှားနေတဲ့ဆုတောင်းစာဝက်ဘ်ဆိုဒ်တစ်ခုအဖြစ် ပြောင်းလဲပေးပါတယ် — သင့်ချစ်ရတဲ့သူ တစ်ချက်နဲ့ဖွင့်လိုက်ရုံနဲ့ရရှိမယ့် ကိုယ်ပိုင်၊ အပြန်အလှန်ဆုတောင်းစာလက်ဆောင်ပါ။",
    startCreating: "ဖန်တီးစတ်မယ်",
    goToDashboard: "ဒက်ရှ်ဘုတ်သို့",
    trust: [
      "အကောင့်မလိုဘဲစတ်နိုင်တယ်",
      "App ဒေါင်းလုဒ်လုပ်စရာမလိုဘူး",
      "မျှဝေခြင်းမတိုင်မီကြိုတင်ကြည့်နိုင်တယ်",
    ],
  },
  about: {
    eyebrow: "Wishire ဆိုတာဘာလဲ",
    title: "လင့်ခ်တစ်ခုထဲမှာနေထိုင်တဲ့လက်ဆောင်",
    p1: "Wishire ကမွေးနေ့၊ နှစ်ပတ်လည်နဲ့အခြားအထူးအခိုက်အတိုင်းအတာတိုင်းအတွက် ကိုယ်တိုင်ဖန်တီးထားတဲ့အပြန်အလှန်ဆုတောင်းစာဝက်ဘ်ဆိုဒ်တွေဖန်တီးနိုင်တဲ့ပလက်ဖောင်းပါ။ ရိုးရိုးရှင်းရှင်းစာတစ်ကြောင်းအစား၊ သင်ကအတွေ့အကြုံတစ်ခုကိုပို့ဆောင်းပါတယ် — လှုပ်ရှားနေတဲ့အခန်းတွေ၊ ဓာတ်ပုံတွေ၊ အမှတ်တရတွေ၊ သီချင်းနဲ့အနည်းငယ်သောစိန်ခေါ်မှုတွေ — သူတို့အတွက်ပဲဖန်တီးထားတဲ့လှပတဲ့စာမျက်နှာတစ်ခုထဲအားလုံးထည့်သွင်းထားပါတယ်။",
    p2: "အဓိပ္ပာယ်ရှိတဲ့အရာတစ်ခုပြောချင်တဲ့သူတိုင်းအတွက်တည်ဆောက်ထားပြီး — အထဲကစကားလုံးတွေလောက်ကိုဖွင့်လိုက်ရတာ အထူးခံစားရအောင်လုပ်ဆောင်ပေးပါတယ်။",
  },
  audiences: {
    eyebrow: "ဘယ်သူတွေအတွက်လဲ",
    title: "သင်ဂရုစိုက်တဲ့သူတွေအတွက်ဖန်တီးထားတယ်",
    items: [
      {
        title: "နှစ်ဦးနှစ်ဖက်အတွက်",
        description:
          "နှစ်ပတ်လည်နေ့၊မွေးနေ့၊ချစ်သူများနေ့ — ဝယ်ယူထားတာလိုမဟုတ်ဘဲလက်ဖြင့်ပြုလုပ်ထားသလိုခံစားရအောင်လုပ်ပါ။",
      },
      {
        title: "သူငယ်ချင်းတွေအတွက်",
        description:
          "မွေးနေ့၊ခွဲခွာရတဲ့နေ့၊ဝေမျှဖူးတဲ့အမှတ်တရတွေ — အတွင်းစကားတွေကိုသူတို့ဖွင့်ကြည့်ရမယ့်ခရီးတစ်ခုအဖြစ်ပြောင်းလဲပါ။",
      },
      {
        title: "မိသားစုအတွက်",
        description:
          "အဖေ၊အမေ၊ညီအစ်ကိုမောင်နှမ၊ကလေးတွေ — ကမ္ဘာ့ဘယ်နေရာကနေမဆိုရှိနေသလိုခံစားရအောင်အထူးအခိုက်အတိုင်းအတာတွေကိုကျင်းပပါ။",
      },
    ],
  },
  steps: {
    eyebrow: "ဘယ်လိုအလုပ်လုပ်လဲ",
    title: "အကြံကနေလင့်ခ်အထိအဆင့်လေးခုနဲ့",
    items: [
      {
        title: "ဖန်တီးစတ်မယ်",
        description:
          "ခလုတ်ကိုနှိပ်ပါ — အကောင့်မလိုပါဘူး။သင့်ဒရောက်ဖ်ကစက္ကန့်အနည်းငယ်အတွင်းအဆင်သင့်ဖြစ်နေပါတယ်။",
      },
      {
        title: "သင့်ဇာတ်လမ်းကိုရေးပါ",
        description:
          "စာတစ်စောင်ရေးပါ၊ဓာတ်ပုံတွေထည့်ပါ၊အမှတ်တရတွေရဲ့အချိန်လိုက်ဇယားနဲ့သူ့အကြိုက်ဆုံးသီချင်းကိုထည့်ပါ။",
      },
      {
        title: "ဝှက်ထားတဲ့တံခါးတစ်ခုထည့်ပါ",
        description:
          "လျှို့ဝှက်ကုဒ်၊မေးခွန်းတစ်ခု၊ဒါမှမဟုတ်နိုင်အောင်ကစားရမယ့်ဂိမ်းလေးတစ်ခုနဲ့လက်ဆောင်ကိုပိတ်ထားပါ။",
      },
      {
        title: "ဖြန့်ချီပြီးမျှဝေပါ",
        description:
          "တစ်ခုတည်းသောလင့်ခ်နဲ့QRကုဒ်ရရှိမယ်။သူတို့ကမည်သည့်စက်နဲ့မဆိုဖွင့်နိုင်တယ် — ဒေါင်းလုဒ်လုပ်စရာအက်ပ်မလိုဘူး။",
      },
    ],
  },
  features: {
    eyebrow: "လုပ်ဆောင်ချက်များ",
    title: "ကောင်းမွန်တဲ့အံ့သြဖွယ်လက်ဆောင်တစ်ခုမှာလိုအပ်တာအားလုံး",
    items: [
      {
        title: "စိတ်လှုပ်ရှားဖွယ်အတွေ့အကြုံများ",
        description:
          "ကတ်တစ်ခုထက်ပိုပြီး — လှုပ်ရှားမှုတွေနဲ့အဆင့်တိုင်းမှာစောင့်ကြိုနေတဲ့အံ့သြဖွယ်အသစ်တွေနဲ့တက်ကြွတဲ့ခရီးတစ်ခုပါ။",
      },
      {
        title: "လက်ဆောင်ဖွင့်ခြင်းများ",
        description:
          "လက်ဆောင်ဘူးတွေ၊စိန်ခေါ်မှုတွေ၊လှည့်ကွက်ဘီယာတွေ — ဖော်ထုတ်ခြင်းမတိုင်မီစောင့်မျှော်မှုကိုအဆင့်တိုင်းတိုးမြှင့်ပေးတယ်။",
      },
      {
        title: "မျှဝေနိုင်တဲ့လင့်ခ်များ",
        description:
          "QRကုဒ်ပါတဲ့တစ်ခုတည်းသောလင့်ခ်နဲ့ဖြန့်ချီပါ။မည်သည့်စက်နဲ့မဆိုချက်ချင်းအလုပ်လုပ်တယ်။",
      },
    ],
  },
  cta: {
    title: "တစ်စုံတစ်ယောက်ရဲ့နေ့ကိုပျော်ရွှင်စေဖို့အဆင်သင့်ဖြစ်ပြီလား။",
    subtitle:
      "အခုပဲဖန်တီးစတ်ပါ — သင့်ပထမဆုံးအံ့သြဖွယ်ကမိနစ်အနည်းငယ်အကွာမှာပဲ။",
    button: "ဖန်တီးစတ်မယ်",
  },
  footer: {
    tagline:
      "သင့်ချစ်ရတဲ့သူတွေအတွက်ကိုယ်တိုင်ဖန်တီးထားတဲ့အပြန်အလှန်ဆုတောင်းစာဝက်ဘ်ဆိုဒ်များ",
    product: "ကုန်ပစ္စည်း",
    account: "အကောင့်",
    how: "ဘယ်လိုအလုပ်လုပ်လဲ",
    features: "လုပ်ဆောင်ချက်များ",
    dashboard: "ဒက်ရှ်ဘုတ်",
    signIn: "ဝင်ရောက်ရန်",
    createAccount: "အကောင့်ဖွင့်ရန်",
    startCreating: "ဖန်တီးစတ်မယ်",
    rights: "မူခွင့်အားလုံးထိန်းသိမ်းထားသည်။",
  },
};

export const landingCopy: Record<LandingLang, LandingCopy> = { en, my };

export const landingLangs: readonly LandingLang[] = ["en", "my"];

/** Short codes shown on the language button. */
export const langLabels: Record<LandingLang, string> = {
  en: "EN",
  my: "မြန်မာ",
};

/** Full names shown inside the dropdown menu. */
export const langNames: Record<LandingLang, string> = {
  en: "English",
  my: "မြန်မာ",
};
