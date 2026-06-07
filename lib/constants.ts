import type {
  CustomerStatus,
  DeliveryMethod,
  AppToTeach,
  InteractionType,
} from "./types";

export const STATUS_LABELS: Record<CustomerStatus, string> = {
  yangi: "Yangi",
  qongiroq_kutilmoqda: "Qo'ng'iroq kutilmoqda",
  boglandim: "Bog'landim",
  qayta_qongiroq: "Qayta qo'ng'iroq",
  buyurtma_boshladi: "Buyurtma boshladi",
  doimiy_mijoz: "Doimiy mijoz",
  rad_etdi: "Rad etdi",
  muddati_otib_ketdi: "Muddati o'tib ketdi",
};

export const STATUS_COLORS: Record<CustomerStatus, string> = {
  yangi: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
  qongiroq_kutilmoqda: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  boglandim: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
  qayta_qongiroq: "bg-violet-50 text-violet-700 ring-1 ring-violet-200",
  buyurtma_boshladi: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  doimiy_mijoz: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300",
  rad_etdi: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  muddati_otib_ketdi: "bg-orange-50 text-orange-700 ring-1 ring-orange-200",
};

export const ALL_STATUSES: CustomerStatus[] = [
  "yangi",
  "qongiroq_kutilmoqda",
  "boglandim",
  "qayta_qongiroq",
  "buyurtma_boshladi",
  "doimiy_mijoz",
  "rad_etdi",
  "muddati_otib_ketdi",
];

export const DELIVERY_LABELS: Record<DeliveryMethod, string> = {
  ombor: "Ombordan oladi",
  rs: "RS dan oladi",
  filial: "Filialdan oladi",
  kuryer: "Kuryer yetkazadi",
};

export const ALL_DELIVERY_METHODS: DeliveryMethod[] = [
  "ombor",
  "rs",
  "filial",
  "kuryer",
];

export const APP_LABELS: Record<AppToTeach, string> = {
  telegram_bot: "Telegram bot",
  payme_ilovasi: "Payme ilovasi",
  ipost_web: "iPost web sayti",
  ipost_mobile: "iPost mobil ilova",
  tracking_kanal: "Tracking kanali",
};

export const ALL_APPS: AppToTeach[] = [
  "telegram_bot",
  "payme_ilovasi",
  "ipost_web",
  "ipost_mobile",
  "tracking_kanal",
];

export const INTERACTION_LABELS: Record<InteractionType, string> = {
  qongiroq: "Qo'ng'iroq",
  sms: "SMS",
  telegram: "Telegram",
  uchrashuv: "Uchrashuv",
  izoh: "Izoh",
  buyurtma: "Buyurtma",
};

export const ALL_INTERACTION_TYPES: InteractionType[] = [
  "qongiroq",
  "sms",
  "telegram",
  "uchrashuv",
  "izoh",
  "buyurtma",
];

export const TARIFFS = [
  "Standart (1 kg = 6$)",
  "VIP standart",
  "VIP premium",
  "Korxona tarifi",
  "Avia kargo",
  "Boshqa",
];

export const REGIONS = [
  "Toshkent shahri",
  "Toshkent viloyati",
  "Andijon",
  "Buxoro",
  "Farg'ona",
  "Jizzax",
  "Xorazm",
  "Namangan",
  "Navoiy",
  "Qashqadaryo",
  "Qoraqalpog'iston",
  "Samarqand",
  "Sirdaryo",
  "Surxondaryo",
];

export const COMPETITORS = [
  "ChinaPost",
  "Raqobatchi A",
  "Raqobatchi B",
  "Raqobatchi C",
  "Boshqa",
];

export const PROBLEM_TYPES = [
  "Yetkazib berish muddati",
  "Yuk holati (status)",
  "Omborda qolish",
  "Gabarit yuk / narx",
  "Sinib kelish",
  "Adashib boshqa mijozga ketish",
  "Va'dalar bajarilmagan",
  "Boshqa",
];
