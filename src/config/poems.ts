/**
 * Curated poems shown as selectable presets in the Story / Poem creator step.
 * Authors are credited on each card and preserved in the wish's PoemSelection.
 */
export interface PoemPreset {
  id: string;
  title: string;
  author: string;
  text: string;
}

export const POEM_PRESETS: PoemPreset[] = [
  {
    id: "elite-arabian-lamb",
    title: "",
    author: "အီလစ်",
    text: "အာရေးဘီးယန်းသိုးဖြူလေးတွေလိုပေါ့...\nဟောဒီကမ္ဘာမှာ\nမင်းရှိနေရင် တော်ပါပြီ",
  },
  {
    id: "lat-lun-wai-oo-shell",
    title: "",
    author: "လတ်လွန်းဝေဦး",
    text: "ခုတော့\nမင်းမပါရင်\nအခွံလို့ ငါ့ကိုယ်ငါ\nငါထင်နေခဲ့တော့တာ",
  },
  {
    id: "elite-flower-between-bones",
    title: "",
    author: "အီလစ်",
    text: "နှုတ်ကပတ်တော်အတိုင်း\nအရိုးအဆစ်ကြားက\nပွင့်လာတဲ့ပန်းလေးကို\nကိုကိုတော့ ပစ်မထားခဲ့နိုင်ပါ",
  },
];
