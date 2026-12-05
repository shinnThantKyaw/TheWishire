/**
 * Landing page copy — English (source of truth) + Myanmar.
 * `LandingCopy = typeof en` means a missing/extra key in `my`
 * fails `tsc`, so the two languages can never drift silently.
 */

export type LandingLang = "en" | "my";

const en = {
  nav: {
    about: "What is Wishire?",
    how: "How it works",
    features: "Features",
    dashboard: "Dashboard",
    startCreating: "Start Creating",
    startCreatingShort: "Start",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    mobileNav: "Mobile menu",
    signIn: "Sign In",
    signOut: "Sign Out",
    newWish: "New Wish",
    openProfile: "Account menu",
  },
  hero: {
    badge: "Warm & beautiful, creative & modern, wonderfully simple",
    headlineBefore: "Create digital gift websites on Wishire and share",
    headlineAccent: "your heartfelt love and warmth",
    headlineAfter: "with the ones you cherish",
    sub: "Wishire transforms your words, heartfelt wishes, keepsake photos, and cherished moments into a modern, creative digital gift website.",
    startCreating: "Start Creating",
    goToDashboard: "Go to Dashboard",
    trust: [
      "Try it without signing up",
      "No app download needed",
      "Preview and edit before sharing",
    ],
  },
  about: {
    eyebrow: "What is Wishire?",
    title: "Where beautiful, warm, love-filled memories are born",
    p1: "Wishire is a platform where you create your own digital gift websites — unforgettable surprises for the people you love. On birthdays, anniversaries, or Valentine's Day, we often share wishes and messages with them. But what if, instead of a plain message, you could send something captivating and beautifully crafted? Wishire brings your heartfelt words, wishes, cherished photos, memorable milestones, poems, and favorite songs together into one stunning digital gift website.",
    p2: "Like the serene, enchanting Shire from The Lord of the Rings, Wishire is a warm haven where love and beautiful memories are born and embraced.",
  },
  audiences: {
    eyebrow: "Who is Wishire for?",
    title: "Made for you and the people you love",
    items: [
      {
        title: "For partners",
        description:
          "Create a beautiful, heartwarming keepsake between the two of you for birthdays, anniversaries, or Valentine's Day.",
      },
      {
        title: "For friends",
        description:
          "Relive shared memories, jokes, and funny mishaps together on your friends' birthdays — or tease them in a fun, brand-new way! :3",
      },
      {
        title: "For family",
        description:
          "Send warm, affectionate love across the miles to family and siblings — celebrate from anywhere in the world.",
      },
    ],
  },
  steps: {
    eyebrow: "How Wishire Works",
    title: "Four Simple Steps",
    items: [
      {
        title: "Start creating",
        description:
          "Get started in seconds — no account or sign-up needed. One click and your draft is ready.",
      },
      {
        title: "Add your details & memories",
        description:
          "Enter names, nicknames, heartfelt messages, keepsake photos, timeline moments, poems, and their favorite song.",
      },
      {
        title: "Set up the surprise gift",
        description:
          "Add photos of the surprise gift, then lock it behind a playful gate — a passcode, a quiz, or a mini-game they have to win.",
      },
      {
        title: "Publish & share",
        description:
          "Publish to get your unique link and QR code, then share it — they can open and enjoy it on any device.",
      },
    ],
  },
  features: {
    eyebrow: "What features are included?",
    title: "Everything a perfect surprise gift needs",
    items: [
      {
        title: "Easy to create",
        description:
          "Anyone can create one in minutes — just start building, no sign-up or account needed.",
      },
      {
        title: "Feel the warmth of true love",
        description:
          "Far more than an ordinary wish — feel the beauty and warmth of genuine love in an interactive, animated surprise website.",
      },
      {
        title: "Thrilling anticipation",
        description:
          "In the Gift chapter, they'll face playful challenges, mini-games, and a spin wheel for bonus rewards before the surprise is revealed.",
      },
      {
        title: "Easy to share",
        description:
          "Share it with a unique link and QR code — it opens seamlessly on any device, anywhere.",
      },
    ],
  },
  cta: {
    title: "Ready to share your love with the people you care about?",
    subtitle:
      "Give it a try now — create your very first surprise gift website in just minutes.",
    button: "Start Creating",
  },
  footer: {
    tagline:
      "Where beautiful, warm, and love-filled memories are born.",
    product: "Product",
    account: "Account",
    about: "What is Wishire?",
    how: "How it works?",
    features: "What features are included?",
    dashboard: "Dashboard",
    signIn: "Sign in",
    createAccount: "Create account",
    startCreating: "Start creating",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    rights: "All rights reserved.",
  },
  vpnNotice: {
    badge: "VPN Required",
    banner:
      "Please turn on a VPN before clicking Start Creating or Sign In — authentication requires a VPN connection in some regions.",
    short: "VPN required to start creating or sign in",
    authCard:
      "Please make sure your VPN is connected before signing in or creating an account.",
    dismiss: "Dismiss VPN notice",
    loadingLabel: "Loading…",
  },
};

export type LandingCopy = typeof en;

const my: LandingCopy = {
  nav: {
    about: "Wishire ဆိုတာဘာလဲ?",
    how: "ဘယ်လိုအလုပ်လုပ်လဲ?",
    features: "ဘာ feature တွေပါလဲ?",
    dashboard: "ဒက်ရှ်ဘုတ်",
    startCreating: "စတင်ဖန်တီးမယ်",
    startCreatingShort: "စတင်မယ်",
    openMenu: "မီနူးဖွင့်ရန်",
    closeMenu: "မီနူးပိတ်ရန်",
    switchToLight: "အသွင်အပြင်အလင်းပြောင်းရန်",
    switchToDark: "အသွင်အပြင်အမှောင်ပြောင်းရန်",
    mobileNav: "မိုဘိုင်းမီနူး",
    signIn: "Sign In ဝင်ရန်",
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
    title: "လှပနွေးထွေးပြီး ချစ်ခြင်းမေတ္တာလွှမ်းခြုံတဲ့ အမှတ်တရများ မွေးဖွားရာ",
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
          "unique ဖြစ်တဲ့ link လေး၊ ဒါမှမဟုတ် QR code လေးကို ပိုပြီး လွယ်ကူစွာ မျှဝေလိုက်ပါ။ ဘယ် device ကမဆို အလွယ်တကူ ဝင်ကြည့်လို့ရပါတယ်။",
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
      "လှပနွေးထွေးပြီး ချစ်ခြင်းမေတ္တာလွှမ်းခြုံတဲ့ အမှတ်တရများ မွေးဖွားရာ",
    product: "Product",
    account: "Account",
    about: "Wishire ဆိုတာဘာလဲ?",
    how: "ဘယ်လိုအလုပ်လုပ်လဲ?",
    features: "ဘာ feature တွေပါလဲ?",
    dashboard: "Dashboard",
    signIn: "Sign in",
    createAccount: "Create account",
    startCreating: "စတင်ဖန်တီးမယ်",
    privacy: "ကိုယ်ရေးအချက်အလက်မူဝါဒ",
    terms: "ဝန်ဆောင်မှုစည်းကမ်းချက်များ",
    rights: "မူခွင့်အားလုံးထိန်းသိမ်းထားသည်။",
  },
  vpnNotice: {
    badge: "vpn လေးချိတ်ထားပေးပါ",
    banner:
      "Wish တစ်ခုစတင်မဖန်တီးခင်မှာဖြစ်စေ, Sign In မလုပ်ခင်မှာဖြစ်စေ Vpn လေးချိတ်ထားဖို့လိုပါမယ်ခင်ဗျာ။",
    short: "စတင်ဖန်တီးရန်နှင့် Sign In ဝင်ရန် VPN ဖွင့်ထားဖို့ လိုအပ်ပါသည်",
    authCard:
      "ဝင်ရောက်ရန် သို့မဟုတ် အကောင့်ဖွင့်ရန် VPN ဖွင့်ထားကြောင်း သေချာစစ်ဆေးပေးပါ။",
    dismiss: "VPN အသိပေးချက် ပိတ်ရန်",
    loadingLabel: "ဖွင့်နေသည်…",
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
