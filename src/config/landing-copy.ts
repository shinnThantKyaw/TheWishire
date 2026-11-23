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
        title: "Easy to create",
        description:
          "Anyone can build one in minutes — no sign-up, no account, just click and start.",
      },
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
    about: "What is Wishire?",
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
    startCreating: "စတင်ဖန်တီးမယ်",
    startCreatingShort: "စတ်မယ်",
    openMenu: "မီနူးဖွင့်ရန်",
    closeMenu: "မီနူးပိတ်ရန်",
    switchToLight: "အသွင်အပြင်အလင်းပြောင်းရန်",
    switchToDark: "အသွင်အပြင်အမှောင်ပြောင်းရန်",
    mobileNav: "မိုဘိုင်းမီနူး",
    signIn: "ဝင်ရောက်ရန်",
    signOut: "ထွက်ရန်",
    newWish: "Wish အသစ်ဖန်တီးမယ်",
    openProfile: "အကောင့်မီနူး",
  },
  hero: {
    badge: "လှပနွေးထွေးတယ်၊ ခေတ်မီဆန်းသစ်တယ်၊ လွယ်ကူရိုးရှင်းတယ်",
    headlineBefore: "Wishire မှာ Digital Gift Website လေးတွေဖန်တီးပြီး",
    headlineAccent: "သင်ရဲ့ ချစ်ခြင်းမေတ္တာနဲ့နွေးထွေးမှုကို",
    headlineAfter: "ချစ်ရသူတွေဆီမျှဝေလိုက်ပါ",
    sub: "သင့်ရဲ့ စကားလုံးတွေ၊ ဆုတောင်းစကားတွေ၊ အမှတ်တရဓာတ်ပုံတွေ၊ အမှတ်တရဖြစ်ရပ်တွေကို  ခေတ်မီဆန်းသစ်တဲ့ Digital Gift Website လေးတစ်ခုအဖြစ် Wishire က ပြောင်းလဲပေးပါလိမ့်မယ်",
    startCreating: "စပြီးဖန်တီးကြည့်မယ်",
    goToDashboard: "Dashboard ကိုသွားမယ်",
    trust: [
      "Sign Up မလုပ်သေးဘဲ စတင်စမ်းသပ်ကြည့်လို့ရတယ်",
      "App download လုပ်စရာမလိုဘူး",
      "သူများဆီကိုမပို့ခင် preview ကြည့်လို့ရတယ်၊ ပြန်ပြင်လို့ရတယ်",
    ],
  },
  about: {
    eyebrow: "Wishire ဆိုတာဘာလဲ",
    title: "လှပနွေးထွေးသော ချစ်ခြင်းမေတ္တာလွှမ်းခြုံတဲ့ အမှတ်တရများ မွေးဖွားရာ",
    p1: "Wishire ဟာ သင်တို့ ချစ်ရသူတွေဆီကို အမှတ်တရလက်ဆောင်တစ်ခုအနေနဲ့ ပေးပို့လို့ရမယ့် Digital Gift Website လေးတွေကို ကိုယ်တိုင်ဖန်တီးလို့ရမယ့် Platform တစ်ခုဖြစ်ပါတယ်ခင်ဗျာ။ ကိုယ်ချစ်ရသူတွေရဲ့ မွေးနေ့မှာ၊ ဒါမှမဟုတ် Anniversary နေ့တွေမှာ၊ ဒါမှမဟုတ် Valentine's Day လို နေ့ရက်တွေမှာ ချစ်ရသူတွေကို အမှတ်တရစကားလေးတွေ၊ ဆုတောင်းစကားလေးတွေပြောတာမျိုးလုပ်ဖူးကြမှာပါ။ အဲ့ဒီနေရာမှာ ရိုးရိုး plain message အနေနဲ့ ပို့မယ့်အစား စိတ်ဝင်စားစရာကောင်းတဲ့၊ ဆန်းသစ်လှပတဲ့ Digital Gift Website လေးတစ်ခုအနေနဲ့ ပို့လို့ရမယ်ဆိုရင်ရော? သင်ရဲ့ ဆုတောင်းစကားတွေ၊ သင်ပြောချင်တဲ့ စကားလုံးတွေ၊ အမှတ်တရ ဓာတ်ပုံတွေ၊ အမှတ်တရအဖြစ်အပျက်တွေ၊ သင်တို့နှစ်ယောက်အတွက် အဓိပ္ပာယ်တစ်စုံတစ်ရာရှိတဲ့ သီချင်းလေးတွေကဗျာလေးတွေ စတာ‌တွေအားလုံးကို Digital Gift Website လေးတစ်ခုအဖြစ် Wishire က လှလှပပတည်ဆောက်ပေးသွားမှာဖြစ်ပါတယ်။",
    p2: "The Lord Of The Rings Movie ထဲက ချစ်စရာကောင်းပြီးလှပတဲ့  Shire ဒေသလိုပဲ ကျွန်တော်တို့ရဲ့ Wishire ဟာလည်း ချစ်ခြင်းမေတ္တာနဲ့ လှပနွေးထွေးမှုတွေ မွေးဖွား ခြုံလွှမ်းနေမယ့် နေရာတစ်ခုပဲဖြစ်ပါတယ် ခင်ဗျာ။",
  },
  audiences: {
    eyebrow: "Wishire ဟာဘယ်သူတွေအတွက်လဲ?",
    title: "သင်ရယ် သင်ချစ်ရတဲ့သူတွေရယ် အတွက်ပါ",
    items: [
      {
        title: "လက်တွဲဖော်တွေ",
        description:
          "ချစ်ရသူရဲ့ မွေးနေ့ အတွက်၊ Anniversary နေ့တွေအတွက် ဒါမှမဟုတ်  Valentine's Day လိုနေ့ရက်တွေ အတွက် သင်တို့နှစ်ဦးကြားမှာ လှပနွေးထွေးတဲ့ အမှတ်တရလေး တစ်ခုဖန်တီးလိုက်ပါ။",
      },
      {
        title: "သူငယ်ချင်း အပေါင်းအသင်းတွေ",
        description:
          "ကိုယ့်ဘော်ဒါတွေအပေါင်းအသင်းတွေရဲ့ မွေးနေ့မှာ နှစ်ယောက်ကြားက အမှတ်တရ အဖြစ်အပျက်တွေ၊ ဟာသတွေ၊ အလွဲအချော်တွေကို အမှတ်တရအဖြစ် ပြန်လည်ခံစားလိုက်ကြပါ။ ဒါမှမဟုတ် သူငယ်ချင်းမွေးနေ့မှာ ခါတိုင်းနဲ့ ပုံစံအသစ်တစ်ခုနဲ့ ဆေးထိုးလိုက်ပါ :3",
      },
      {
        title: "မိသားစုတွေ",
        description:
          "အဝေးတစ်နေရာမှာရောက်နေတဲ့ ကိုယ့်ရဲ့ မိသားစုဝင်တွေ ညီကိုမောင်နှမတွေဆီကို နွေးထွေးလှပတဲ့ ချစ်ခြင်းမေတ္တာလေး ပေးပို့လိုက်ပါ",
      },
    ],
  },
  steps: {
    eyebrow: "ဘယ်လိုအလုပ်လုပ်လဲ",
    title: "Wishire က ဘယ်လိုအလုပ်လုပ်လဲ",
    items: [
      {
        title: "စပြီး ဖန်တီးကြည့်မယ်",
        description:
          "account လုပ်စရာ မလို sign up လုပ်စရာမလိုဘဲ အလွယ်တကူစတင်လို့ရပါတယ်။ခလုပ်လေးတစ်ချက်နှိပ်လိုက်ရုံနဲ့ သင့်အတွက် မူကြမ်း(draft)တစ်ခု အဆင်သင့်ဖြစ်နေပါလိမ့်မယ်။",
      },
      {
        title: "အချက်အလက်လေးတွေထည့်မယ်",
        description:
          "သင်တို့ရဲ့ နာမည်တွေ၊ nickname လေးတွေ၊ သင်ပြောချင်တဲ့ စကားလုံးတွေ၊ ဆုတောင်းတွေ၊ အမှတ်တရဓာတ်ပုံတွေ၊ အမှတ်တရအဖြစ်အပျက်တွေ၊ ကဗျာလေးတွေ သီချင်းလေးတွေ ထည့်မယ်",
      },
      {
        title: "Surprise Gift အတွက်ပြင်ဆင်မယ်",
        description:
          "သူတို့ကိုပေးမယ့် Surprise Gift ရဲ့ ပုံလေးထည့်မယ်။ အဲ့တာကို မကြည့်ခင် ဖြတ်ကျော်ရမယ့် မေးခွန်းလေး‌တွေ passcode လေးတွေရွေးမယ်",
      },
      {
        title: "publish လုပ်ပြီး share မယ်",
        description:
          "Publish လုပ်ပြီး link လေးရယ် QR code လေးရယ် ယူလိုက်မယ်။ ပြီးရင်သူတို့ကို ပေးလိုက်မယ်။ ဘယ် device ကမဆို အလွယ်တကူ ဝင်ကြည့်လို့ရမယ်။",
      },
    ],
  },
  features: {
    eyebrow: "ဘယ်လို feature တွေပါလဲ?",
    title: "Surprise Gift တစ်ခုမှာရှိသင့်တာတွေအကုန်ပါပါတယ်",
    items: [
      {
        title: "အလွယ်တကူဖန်တီးလို့ရတယ်",
        description:
          "ဘယ်သူမဆို လွယ်ကူရိုးရှင်းစွာနဲ့ မြန်မြန်ဆန်ဆန်ဖန်တီးလို့ရမယ်။  sign up လုပ်တာ account ဖွင့်တာတွေ မလုပ်ဘဲလည်း ဖန်တီးလို့ရတယ်။",
      },
      {
        title: "ချစ်ခြင်းမေတ္တာရဲ့လှပနွေး‌ထွေးမှုကိုခံစားရမယ်",
        description:
          "သာမန်ဆုတောင်းစကား တစ်ခု၊ လက်‌ဆောင်တစ်ခုထက်မကဘဲ ဆန်းသစ်ထူးခြားတဲ့ အတွေ့အကြုံအသစ်တစ်ခုအနေနဲ့ ချစ်ခြင်းမေတ္တာရဲ့လှပနွေး‌ထွေးမှုကို  Wishire ရဲ့ Surprise Gift Website လေးတွေမှာ အပြည့်အဝခံစားရပါမယ်",
      },
      {
        title: "စိတ်လှုပ်ရှားရင်ခုန်မှုတွေလည်းခံစားရမယ်",
        description:
          "Gift chapter မှာ, လက်ခံရရှိမယ့် Superise Gift ကိုကြည့်ဖို့အတွက် challenge တွေဖြတ်ကျော်ရမယ်။ ဂိမ်းတွေေဆော့ရမယ်။ Spin Wheel လေးတွေလည်းလှည့်ပြီး ကံစမ်းလို့ရမယ်။ ",
      },
      {
        title: "လွယ်ကူစွာမျှဝေလို့ရမယ်",
        description:
          "QRကုဒ်ပါတဲ့တစ်ခုတည်းသောလင့်ခ်နဲ့ဖြန့်ချီပါ။မည်သည့်စက်နဲ့မဆိုချက်ချင်းအလုပ်လုပ်တယ်။",
      },
    ],
  },
  cta: {
    title: "ကဲ သင့်ရဲ့ ချစ်ခြင်းမေတ္တာကို ချစ်ရသူတွေဆီမျှဝေဖို့ အဆင်သင့်ဖြစ်ပြီလား?",
    subtitle:
      "ခုပဲ စပြီးစမ်းလိုက်ပါ။ သင့်ရဲ့ပထမဆုံး Surprise Gift Website လေးကို မိနစ်ပိုင်းအတွင်း ဖန်တီးကြည့်လိုက်ပါ။",
    button: "စတင်ဖန်တီးမယ်",
  },
  footer: {
    tagline:
      "လှပနွေးထွေးသော ချစ်ခြင်းမေတ္တာလွှမ်းခြုံတဲ့ အမှတ်တရများ မွေးဖွားရာ",
    product: "Product",
    account: "Account",
    about: "Wishire ဆိုတာဘာလဲ?",
    how: "ဘယ်လိုအလုပ်လုပ်လဲ?",
    features: "ဘာ feature တွေပါလဲ?",
    dashboard: "Dashboard",
    signIn: "Sign in",
    createAccount: "Create account",
    startCreating: "စတင်ဖန်တီးမယ်",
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
