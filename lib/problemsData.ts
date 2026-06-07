export interface ProblemEntry {
  id: string;
  emoji: string;
  title: string;
  signs: string[];
  actions: string[];
  guarantee: string;
  tools: string[];
}

export const PROBLEMS: ProblemEntry[] = [
  {
    id: "P1",
    emoji: "📦",
    title: "Yetkazib berish muddati",
    signs: ["«Yuk kelmayapti»", "«Kutdim»", "«Muddat o'tdi»", "«Noaniqlik»"],
    actions: [
      "12-15 kun kafolat berish",
      "Yuk harakatini kuzatib, mijozga SMS/Telegram",
      "Kechikish bo'lsa — sabab va yangi muddatni ayt",
      "Har 3 kunda proaktiv xabar",
    ],
    guarantee:
      "«Siz uchun aniq kafolat: yuk [SANA]gacha yetkaziladi. Kechikish bo'lsa — siz menga emas, men sizga xabar beraman.»",
    tools: ["1C tizimi", "Yuk tracking", "SMS bot"],
  },
  {
    id: "P2",
    emoji: "📡",
    title: "Yuk holati (status)",
    signs: ["«Yuk qayerda?»", "«Ko'rmayapman»", "«Status yangilanmayapti»"],
    actions: [
      "1C/WMS dan real-time status ko'rsating",
      "Tracking linkini yuboring",
      "Holat zanjirini ayting: Qabul → Yo'lda → Omborga keldi → Filialda",
      "Avtomatik SMS sozlang",
    ],
    guarantee:
      "«Hoziroq tizimda ko'ryapman — yukingiz [STATUS] bosqichida, taxminan [SANA] filialga yetadi. Tracking raqamingiz: [RAQAM]»",
    tools: ["1C, WMS", "Tracking tizimi", "Telegram bot"],
  },
  {
    id: "P3",
    emoji: "🏭",
    title: "O'zbekiston omborida qolish",
    signs: ["«Yuk kelib qoldi»", "«Filialdan topilmadi»", "«Ko'p kutdim»"],
    actions: [
      "1C va WMS da qidiring (ombor ID, joy)",
      "Ombor menejeriga to'g'ridan-to'g'ri murojaat",
      "Chegirma yoki tezlashtirish kafolati",
      "Natijani 24 soat ichida ayt",
    ],
    guarantee:
      "«Tizimda aniqladim — yukingiz [OMBOR] da joylashgan. Men hoziroq ombor guruhiga topshiraman. [SANA]gacha filialingizga yetkaziladi.»",
    tools: ["1C", "WMS tizimi", "Ombor guruh chati"],
  },
  {
    id: "P4",
    emoji: "📐",
    title: "Xitoy / gabarit yuk (sortirovka)",
    signs: ["«Narx oshib ketdi»", "«O'lcham to'g'ri emas»", "«Gabarit hisoblanmagan»"],
    actions: [
      "Oldindan o'lcham/og'irlikni aniqlab narx bering",
      "Gabarit hisob formulasini tushuntiring",
      "Alternativ: Avia (tezroq, og'irlik bo'yicha)",
      "Solishtirma jadval ko'rsating",
    ],
    guarantee:
      "«Yukingizning aniq o'lchami: [O'LCHAM]. Gabarit narxi [SUMMA]. Avia orqali [NARX2] — sizga qaysi variant qulay? Ikkalasini hisob-kitob qilib beraman.»",
    tools: ["Gabarit kalkulyator", "Narx jadvali"],
  },
  {
    id: "P5",
    emoji: "💔",
    title: "Singan holda kelish",
    signs: ["«Yuk sinib keldi»", "«Qadoqlash yomon»", "«Zarar ko'rdim»"],
    actions: [
      "Darhol uzr so'rang + tan oling",
      "FOTO olish va akt tuzishni so'rang",
      "Qo'shimcha o'ram taklif qiling (+X$ — kelishilgan narx)",
      "Sug'urta / kompensatsiya imkonini ko'ring",
      "Keyingi buyurtma uchun bepul maxsus o'ram",
    ],
    guarantee:
      "«Bu holat uchun uzr so'raymiz. Yukingiz uchun to'liq yechim taklif etamiz. Agar qo'shimcha [NARX]$ ga maxsus o'ram qo'shsak — Xitoydan sinmay kelishini kafolatlaymiz.»",
    tools: ["Foto akt", "Sug'urta", "O'ram xizmati"],
  },
  {
    id: "P6",
    emoji: "🔀",
    title: "Adashib boshqa mijozga ketish",
    signs: ["«Yukni topmadim»", "«Boshqaga ketibdi»", "«G'oyib bo'ldi»"],
    actions: [
      "DARHOL barcha omborlar/filiallarda qidirish",
      "48 soat ichida natija",
      "Topilmasa — to'liq QOPLASH",
      "Xato bo'lgan bo'lim bilan tushuntiruv",
      "Mijozga shaxsan menejer javob bersin",
    ],
    guarantee:
      "«Sizning yukingiz bizning javobgarligimizda. 48 soat ichida topib beramiz yoki to'liq qiymatini qaytaramiz. Bu — bizning qat'iy kafolatimiz.»",
    tools: ["Barcha ombor tizimi qidirish", "Kompensatsiya"],
  },
  {
    id: "P7",
    emoji: "🤝",
    title: "Va'dalar bajarilmagan",
    signs: ["«Aytilgan kunda kelmadi»", "«Menejer gapirib, bajarilmadi»"],
    actions: [
      "Avvalo tan oling — bahslashmang",
      "Nima bo'lganini aniqlab tushuntiring",
      "Yangi muddatni yozma bering",
      "Shaxsiy menejer tayinlang",
      "Keyingi buyurtma uchun BONUS",
    ],
    guarantee:
      "«Siz haqsiz — va'da berib bajarmaslik qabul qilinmas. Men sizga [SANA]gacha yozma kafolat beraman. Keyingi buyurtmangizga [BONUS] taklif qilaman.»",
    tools: ["Yozma kafolat", "Menejer CRM", "Bonus tizimi"],
  },
];

export interface MessageTemplate {
  id: string;
  emoji: string;
  title: string;
  body: string;
  channel: string;
}

export const TEMPLATES: MessageTemplate[] = [
  {
    id: "T1",
    emoji: "📦",
    title: "Yetkazib berish muddati",
    channel: "Telegram / SMS",
    body: `Assalomu aleykum, [ISMI]! 👋
Bizning VIP xizmat bo'limidan bog'lanmoqdaman.
Sizning yukingiz (buyurtma #[RAQAM]) haqida yangilik: ✅
Yuk hozir [HOLAT] bosqichida va [SANA] kuni [FILIAL]ga yetib boradi.
Birorta savolingiz bo'lsa — men doim aloqadaman! 📱`,
  },
  {
    id: "T2",
    emoji: "📡",
    title: "Yuk holati (status)",
    channel: "Telegram",
    body: `Salom, [ISMI]! 📦
Yukingiz bo'yicha ma'lumot:
🔹 Buyurtma: #[RAQAM]
🔹 Holat: [STATUS]
🔹 Taxminiy sana: [SANA]
🔹 Filial: [FILIAL]
Tracking: [LINK]
Savolingiz bo'lsa yozing! 👇`,
  },
  {
    id: "T3",
    emoji: "🏭",
    title: "Omborda qolish",
    channel: "Telegram / Qo'ng'iroq",
    body: `Assalomu aleykum, [ISMI]!
Sizning yukingiz (#[RAQAM]) O'zbekiston omborida ekanini aniqladik. Uzr so'raymiz! 🙏
Men hoziroq ombor guruhiga topshirdim.
✅ Kafolat: [SANA]gacha filialingizga yetkaziladi.
Natijani 24 soat ichida xabar beraman.`,
  },
  {
    id: "T4",
    emoji: "📐",
    title: "Gabarit yuk",
    channel: "Telegram",
    body: `Salom [ISMI]!
Yukingizning o'lchamlari bo'yicha ma'lumot:
📦 O'lchami: [UZUNLIK]×[KENGLIK]×[BALANDLIK] sm
⚖️ Haqiqiy og'irligi: [OGIRLIK] kg
📐 Gabarit og'irligi: [GABARIT] kg
💰 Narx: [SUMMA] so'm
Savolingiz bo'lsa — javob berishga tayyorman! ✅`,
  },
  {
    id: "T5",
    emoji: "💔",
    title: "Sinib kelgan yuk",
    channel: "Telegram / Qo'ng'iroq",
    body: `Assalomu aleykum, [ISMI]!
Avvalo uzr so'raymiz — bu holat qabul qilinmas edi. 🙏
Sizga taklif:
✅ Yukingizni qayta jo'natishda [NARX]$ ga maxsus mustahkam o'ram qo'shamiz.
✅ Bu holda Xitoydan sinmasdan kelishi kafolatlanadi.
Rozimisiz? Javobingizni kutaman.`,
  },
  {
    id: "T6",
    emoji: "🔀",
    title: "Boshqa mijozga ketgan",
    channel: "Qo'ng'iroq + Telegram",
    body: `Salom [ISMI]! Juda muhim muammo yuzaga keldi — va biz uni hal qilamiz! ✅
Yukingiz (#[RAQAM]) haqida: barcha ombor va filiallarda qidirish boshladik.
⏰ 48 soat ichida natija beraman.
❗ Topilmasa — to'liq qiymatini qaytaramiz.
Sizga shaxsiy javobgaram — [MENEJER ISMI]`,
  },
  {
    id: "T7",
    emoji: "🤝",
    title: "Va'da bajarilmagan",
    channel: "Qo'ng'iroq + Telegram",
    body: `Assalomu aleykum, [ISMI].
Siz haqsiz — va'dani bajarmaslik bizning xatoimiz edi. Uzr so'raymiz. 🙏
Endi qiladigan ishimiz:
✅ Yuk [SANA]gacha yetkaziladi — bu yozma kafolat.
🎁 Keyingi buyurtmangizga [BONUS] taklif qilamiz.
Men — [MENEJER ISMI] — shaxsan javobgarman.`,
  },
];

export interface GuaranteeEntry {
  id: string;
  emoji: string;
  problem: string;
  text: string;
  execution: string[];
  deadline: string;
}

export const GUARANTEES: GuaranteeEntry[] = [
  {
    id: "G1",
    emoji: "📦",
    problem: "Yetkazib berish",
    text: "12-15 kunda aniq yetkazish kafolatlanadi. Kechikish bo'lsa — proaktiv xabar beramiz.",
    execution: ["SMS/Telegram yuborish", "Har 3 kunda yangilik", "Kechiksa sabab + yangi muddat"],
    deadline: "12-15 ish kuni",
  },
  {
    id: "G2",
    emoji: "📡",
    problem: "Yuk holati",
    text: "Real-time tracking. Istalgan vaqt holat ko'rinadi. 1C/WMS tizimida aniq ma'lumot.",
    execution: ["Tracking link berish", "SMS bildirishnoma", "Menejer javob ≤1 soat"],
    deadline: "Real-time",
  },
  {
    id: "G3",
    emoji: "🏭",
    problem: "Omborda qolish",
    text: "Omborda qolgan yuk 24 soat ichida aniqlanadi va keyingi filialga jo'natiladi.",
    execution: ["1C/WMS qidirish", "Ombor guruh topshiriq", "24 soat ichida xabar"],
    deadline: "24 soat",
  },
  {
    id: "G4",
    emoji: "📐",
    problem: "Gabarit yuk",
    text: "Gabarit hisob oldindan aniqlanadi. Kutilmagan narx bo'lmaydi.",
    execution: ["Jo'natishdan oldin narx", "Hisob formulasi tushuntirish", "Avia alternativ taklif"],
    deadline: "Jo'natishdan oldin",
  },
  {
    id: "G5",
    emoji: "💔",
    problem: "Sinib kelish",
    text: "+X$ maxsus o'ram bilan kelishilgan holda sinmasdan yetkazish kafolatlanadi.",
    execution: ["Foto akt olish", "Maxsus o'ram taklif", "Keyingi buyurtma bepul o'ram"],
    deadline: "Darhol yechim",
  },
  {
    id: "G6",
    emoji: "🔀",
    problem: "Adashib ketish",
    text: "48 soat ichida topib beramiz yoki to'liq qiymatini qaytaramiz.",
    execution: ["Barcha omborlarda qidirish", "48 soat muddat", "Kompensatsiya to'liq"],
    deadline: "48 soat",
  },
  {
    id: "G7",
    emoji: "🤝",
    problem: "Va'da buzish",
    text: "Yangi yozma muddatni beramiz + keyingi buyurtmaga bonus taklif qilamiz.",
    execution: ["Yozma kafolat", "Bonus taklif", "Shaxsiy menejer"],
    deadline: "Darhol qayta va'da",
  },
];

export interface CompetitorRow {
  metric: string;
  ipost: string;
  chinapost: string;
  a: string;
  b: string;
  c: string;
  highlight?: boolean;
}

export const COMPETITOR_TABLE: CompetitorRow[] = [
  { metric: "💲 Narx (1 kg)", ipost: "6$ — eng arzon", chinapost: "8-12$", a: "7-9$", b: "7-10$", c: "8-11$", highlight: true },
  { metric: "🚚 Dostavka", ipost: "BEPUL (900+ filial)", chinapost: "To'lovli", a: "Ba'zi shahar", b: "Cheklangan", c: "To'lovli", highlight: true },
  { metric: "🏪 Filiallar soni", ipost: "900+", chinapost: "50-100", a: "200-300", b: "150-200", c: "100-150", highlight: true },
  { metric: "📱 To'lov tizimi", ipost: "Payme — qulay", chinapost: "Naqd/karta", a: "Karta", b: "Naqd/karta", c: "Karta" },
  { metric: "♾️ Oylik limit", ipost: "Yo'q — cheksiz", chinapost: "Bor", a: "Bor", b: "Bor", c: "Ba'zan", highlight: true },
  { metric: "✈️ Avia kargo", ipost: "Ha (yangi!)", chinapost: "Yo'q", a: "Ba'zi payt", b: "Yo'q", c: "Yo'q" },
  { metric: "⚖️ Minimal og'irlik", ipost: "100 gramm", chinapost: "500 gr", a: "500 gr", b: "1 kg", c: "1 kg", highlight: true },
  { metric: "📡 Yuk tracking", ipost: "Real-time", chinapost: "Cheklangan", a: "Bor", b: "Bor", c: "Cheklangan" },
  { metric: "🤝 VIP xizmat", ipost: "Shaxsiy menejer", chinapost: "Yo'q", a: "Yo'q", b: "Qisman", c: "Yo'q", highlight: true },
  { metric: "🏭 Ombor tizimi", ipost: "1C + WMS", chinapost: "Oddiy", a: "1C", b: "WMS", c: "Oddiy" },
  { metric: "📦 Qadoqlash", ipost: "Maxsus o'ram + kafolat", chinapost: "Standart", a: "Standart", b: "Qo'shimcha", c: "Standart" },
  { metric: "🌐 Qamrov", ipost: "Butun O'zbekiston", chinapost: "Toshkent asosan", a: "Viloyatlar kam", b: "Asosiy shahar", c: "Asosiy shahar" },
];

export const SALES_ARGUMENTS: string[] = [
  "Biz 1 kgni atigi 6$ ga tashiymiz — bu bozordagi eng qulay narx",
  "900+ filial — O'zbekistonning istalgan burchagiga BEPUL yetkazamiz",
  "100 grammdan qabul qilamiz — kichik buyurtmalar ham muammo emas",
  "Oylik limit yo'q — xohlagancha buyurtma bering",
  "Payme orqali to'lov — qo'l telefon yetarli, bank kerak emas",
  "VIP bo'limida shaxsiy menejeringiz bor — istalgan savolga javob",
];
