export interface ScriptStage {
  id: number;
  title: string;
  dialog: string;
  tactics: string[];
  goal: string;
  emoji: string;
}

export const SCRIPT_STAGES: ScriptStage[] = [
  {
    id: 1,
    title: "Salomlashish",
    emoji: "🤝",
    dialog:
      "«Assalomu aleykum, [MIJOZ ISMI]! Men iPost kompaniyasining VIP mijozlarga xizmat ko'rsatish bo'limidan menejer [MENEJER ISMI]. Siz bilan 2-3 daqiqa gaplashsam bo'ladimi?»",
    tactics: [
      "Ovoz ohangini iliq va professional ushlab turing",
      "Ismi bo'lmasa: «Hurmatli mijoz»",
      "«Bo'sh vaqtingiz bormi?» — biroz yumshoq ohangda",
    ],
    goal: "Ishonch va qulay muhit yaratish",
  },
  {
    id: 2,
    title: "Ehtiyojni aniqlash",
    emoji: "👂",
    dialog:
      "«[MIJOZ ISMI], biz sizning so'nggi buyurtmalaringizni ko'rib chiqdik va oxirgi murojaatingizda ba'zi noqulayliklar yuzaga kelganini ko'rdik. Xizmatimiz haqida qanday taassurot qoldirgan edi?»",
    tactics: [
      "Ochiq savol bering — «ha/yo'q» emas",
      "Mijoz gapirsin — 70% tinglash, 30% gapirish",
      "Telefon yaqin ushlab jim turing",
    ],
    goal: "Muammoni erkin aytishga undash",
  },
  {
    id: 3,
    title: "Filtrlash / Muammoni aniqlash",
    emoji: "🔍",
    dialog:
      "«Tushundim. Qaysi buyurtmangizda aniq muammo yuzaga kelgan edi? Buyurtma raqamingiz yoki taxminiy sanani aytib bersangiz, men hoziroq tizimdan ko'rib chiqaman.»\n\n[Agar jim tursa]: «Ko'plab mijozlarimiz yetkazib berish muddati yoki yuk holati bo'yicha savollari bo'lganini aytishadi — sizda ham shunday bo'ldimi?»",
    tactics: [
      "Buyurtma raqamini so'rang",
      "Umumiy muammolarni sanab, mijozni «ha» deyishga undang",
      "1C/WMS tizimini ochib tayyor turing",
    ],
    goal: "Aniq muammo turini aniqlash",
  },
  {
    id: 4,
    title: "Taqdimot",
    emoji: "💎",
    dialog:
      "«Biz uchun bu juda muhim. Ayting-chi, bilasizmi — iPost hozir O'zbekiston bo'ylab 900+ filial orqali BEPUL yetkazib beradi? Bundan tashqari, 1 kg atigi 6$ va oylik limit yo'q. Yaqinda avia kargo ham yo'lga qo'yiladi.»",
    tactics: [
      "Faqat unga mos 2-3 afzallikni tanlang",
      "Raqobatchi bilan taqqoslamang — o'zingizni ko'rsating",
      "Avia kargo — yangilik, qiziqish uyg'otadi",
    ],
    goal: "Qaytishga sabab va qiymat ko'rsatish",
  },
  {
    id: 5,
    title: "E'tirozni tinglash",
    emoji: "🛡️",
    dialog:
      "«Sizni to'liq tushunaman, [MIJOZ ISMI]. Bu jiddiy muammo edi va biz buni inkor etmaymiz. Menga aytib bering — nima bo'lganida siz bizdan qoniqgan bo'lar edingiz?»",
    tactics: [
      "HECH QACHON bahslashmang",
      "«Lekin» o'rniga «Va shu bilan birga» deng",
      "Mijoz his-tuyg'usini tan oling",
      "Jim turib yozing",
    ],
    goal: "Qarshilikni zararsizlantirish",
  },
  {
    id: 6,
    title: "E'tiroz bilan ishlash + taklif",
    emoji: "⚙️",
    dialog:
      "«Mana nima qilishimiz mumkin: [MUAMMOGA QARAB YECHIM]. Men shaxsan siz uchun bu yukni nazorat qilaman va har qadamda xabar beraman. Qayta ishonch hosil qilish uchun bu buyurtmangizga maxsus e'tibor beramiz.»",
    tactics: [
      "Har muammo uchun alohida javob (Muammolar varag'ida)",
      "«Men shaxsan» — shaxsiy kafolat",
      "Imkoniyat bo'lsa — kichik bonus/kompensatsiya",
      "Muddatni aniq ayting",
    ],
    goal: "Yechim taklif + ishonchni tiklash",
  },
  {
    id: 7,
    title: "Keyingi qadam / Sotuv",
    emoji: "✅",
    dialog:
      "«Ajoyib! Unda mana nima qilamiz: siz hozir Payme orqali buyurtma berasiz, men esa yukingizni boshidan oxirigacha kuzataman. Birinchi buyurtmangiz uchun sizga [BONUS/IMTIYOZ] taklif etamiz. Rozi bo'lasizmi?»\n\n[Agar tayyor emas]: «Mayli, men 2 kun ichida qayta bog'lanaman. Birorta savolingiz bo'lsa bu raqamga yozing.»",
    tactics: [
      "Aniq harakat so'rang: «Rozi bo'lasizmi?»",
      "Jim turing — kim birinchi gapirsa, u yutqazadi",
      "Taklifni yozma yuboring (Telegram)",
      "Rad etsa — 2-3 kun ichida qayta aloqa",
    ],
    goal: "Buyurtma olish yoki qaytish uchun zamin",
  },
];

export interface FilterStage {
  id: string;
  technique: string;
  example: string;
  result: string;
}

export const FILTER_STAGES: FilterStage[] = [
  {
    id: "F1",
    technique: "Ochiq savol — umumiy holat haqida so'rash",
    example:
      "«Oxirgi buyurtmangiz haqida qanday fikrdasiz?» / «Xizmatimizdan qaysi qismi yoqdi/yoqmadi?»",
    result: "Mijoz o'zi aytadi — tinglang",
  },
  {
    id: "F2",
    technique: "Taxmin qilish (Assumption) — keng muammolarni sanab undash",
    example:
      "«Ko'plab mijozlarimiz yetkazib berish muddati yoki status haqida so'rashadi — sizda ham shunaqa bo'ldimi?»",
    result: "Mijoz «ha» deydi yoki o'zi to'g'rilaydi",
  },
  {
    id: "F3",
    technique: "Muammoni tanlatish — ro'yxat berish orqali aniqlashtirish",
    example:
      "«Quyidagilardan qaysi biri bo'ldi: 1) Kech keldi, 2) Topilmadi, 3) Sinib keldi, 4) Status ko'rinmadi?»",
    result: "Aniq muammo turi aniqlanadi",
  },
  {
    id: "F4",
    technique: "Qiymati bo'yicha savol — zarar/yo'qotishni aniqlashtirish",
    example:
      "«Bu muammo biznesingizga qanday ta'sir ko'rsatdi? Mijozingizga o'z vaqtida yetkazmadingizmi?»",
    result: "Muammo og'irligini anglash",
  },
  {
    id: "F5",
    technique: "Ideal holat savoli — yechim izlashga yo'naltirish",
    example:
      "«Agar biz bu muammoni hal qilsak — siz yana bizdan buyurtma berasizmi?»",
    result: "Qaytishga tayyorlikni sezish",
  },
  {
    id: "F6",
    technique: "Shaxsiy kafolat — men shaxsan javobgaram",
    example:
      "«Men siz uchun shaxsan javobgar bo'laman. Har bir yukingizni o'zim kuzataman.»",
    result: "Ishonch tiklanadi",
  },
  {
    id: "F7",
    technique: "Social proof — boshqalar ham qaytganini ko'rsating",
    example:
      "«Siz kabi ko'plab mijozlar avval noroziliklar bilan ketgan, lekin qaytgach — endi doimiy mijozlarimiz.»",
    result: "Ijtimoiy tasdiqlash orqali qaror",
  },
  {
    id: "F8",
    technique: "Jim turish texnikasi — so'ragandan keyin jim turing",
    example:
      "«Sizga qanday yordam berishim mumkin?» — VA JIM TURING. Kim birinchi gapirsa u yo'l ko'rsatadi.",
    result: "Mijoz o'zi aytishga majbur bo'ladi",
  },
];
