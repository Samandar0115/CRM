/* ==========================================================
   LogiFlow CRM — Mock data
   Hujjat tilida: O'zbekcha
========================================================== */

const CRM = {
  user: { name: "Abdullayev Samandar", role: "Bosh administrator", initials: "AS" },

  departments: [
    { id: "logistics",  name: "Logistika",   members: 38, openTasks: 24, satisfaction: 88, grad: 1,
      icon: "⊛", glyph: "L", color: "#6b5bff", desc: "Yuk tashish, marshrutlar, transport" },
    { id: "callcenter", name: "Call markaz", members: 42, openTasks: 31, satisfaction: 92, grad: 3,
      icon: "⊕", glyph: "C", color: "#ff7a59", desc: "Mijozlar bilan ishlash, qo'ng'iroqlar" },
    { id: "it",         name: "IT bo'limi",  members: 11, openTasks: 9,  satisfaction: 95, grad: 2,
      icon: "⊡", glyph: "I", color: "#2ee6a8", desc: "Tizim, dasturlar, infratuzilma" },
    { id: "finance",    name: "Moliya",      members: 9,  openTasks: 7,  satisfaction: 90, grad: 6,
      icon: "⊜", glyph: "M", color: "#a855f7", desc: "Hisob-kitob, to'lovlar, bujet" }
  ],

  kpis: [
    { id: "calls",      title: "Bugungi qo'ng'iroqlar", value: "1 248", delta: "+12.4%", deltaUp: true,
      meta: "Kechagiga nisbatan", grad: 1, icon: "☎", spark: [3,5,4,6,7,5,8,9,7,11,12,14] },
    { id: "shipments",  title: "Faol yuk jo'natmalari",  value: "364",   delta: "+5.1%",  deltaUp: true,
      meta: "Bu hafta", grad: 3, icon: "⊛", spark: [4,6,5,7,8,9,8,10,11,10,12,13] },
    { id: "revenue",    title: "24 soatlik aylanma",     value: "1.27 mlrd",   delta: "+8.2%",  deltaUp: true,
      meta: "so'm", grad: 6, icon: "₿", spark: [8,7,9,10,9,11,12,13,11,12,14,15] },
    { id: "sla",        title: "O'rtacha javob vaqti",   value: "4 daq 12 son", delta: "-18s",  deltaUp: true,
      meta: "SLA: 5 daqiqa", grad: 2, icon: "⏱", spark: [9,8,9,7,8,6,7,6,5,6,5,4] }
  ],

  ticketStatuses: [
    { id: "new",     name: "Yangi",       color: "violet" },
    { id: "work",    name: "Bajarilmoqda", color: "amber" },
    { id: "review",  name: "Tekshiruvda",  color: "rose" },
    { id: "done",    name: "Yakunlangan",  color: "mint" }
  ],

  tickets: [
    { id: "T-2841", title: "Mijoz yukini noto'g'ri manzilga jo'natdi", desc: "Buyurtma #44219 Samarqand o'rniga Buxoroga ketgan.",
      from: "callcenter", to: "logistics", priority: "urgent", status: "new", assignees: ["RT","AA"], grad: 3 },
    { id: "T-2840", title: "CRM da hisobot eksport ishlamayapti", desc: "PDF eksportda 500 xato qaytarmoqda.",
      from: "finance", to: "it", priority: "high", status: "work", assignees: ["JK"], grad: 4 },
    { id: "T-2839", title: "To'lov tekshiruvini tezlashtirish", desc: "Yuk yetkazib berilgan, lekin to'lov 3 kun kechikmoqda.",
      from: "logistics", to: "finance", priority: "medium", status: "review", assignees: ["MS","BO"], grad: 6 },
    { id: "T-2838", title: "Yangi operator uchun login berish", desc: "Saidova Nigora — call markazga yangi xodim.",
      from: "callcenter", to: "it", priority: "low", status: "done", assignees: ["JK"], grad: 2 },
    { id: "T-2837", title: "Toshkent-Andijon yo'nalishida kechikish", desc: "3 ta yuk kechikmoqda, mijozlarni xabardor qilish kerak.",
      from: "logistics", to: "callcenter", priority: "high", status: "new", assignees: ["RT"], grad: 3 },
    { id: "T-2836", title: "Hisob-fakturalarni qayta tekshirish",   desc: "May oyi yopilishi uchun 12 ta hujjat",
      from: "finance", to: "logistics", priority: "medium", status: "work", assignees: ["BO","MS"], grad: 1 },
    { id: "T-2835", title: "Server xotirasi 92% to'lgan",   desc: "Backup tizimi uchun joy yo'q.",
      from: "it", to: "finance", priority: "high", status: "work", assignees: ["JK"], grad: 4 },
    { id: "T-2834", title: "Mijoz bonusini qo'shish",   desc: "Doimiy mijoz — 5% chegirma berish",
      from: "callcenter", to: "finance", priority: "low", status: "review", assignees: ["MS"], grad: 6 },
    { id: "T-2833", title: "Yuk transporti texnik ko'rikdan o'tdi", desc: "01 A 234 BB raqamli truck — to'liq xizmatda",
      from: "logistics", to: "finance", priority: "low", status: "done", assignees: ["BO"], grad: 2 },
    { id: "T-2832", title: "Yangi qo'ng'iroq skripti", desc: "Mijozlarga yangi taklif aytish uchun skript tayyorlash",
      from: "callcenter", to: "it", priority: "medium", status: "done", assignees: ["JK","RT"], grad: 1 }
  ],

  shipments: [
    { id: "L-44219", route: "Toshkent → Samarqand", driver: "Karimov B.", truck: "01 A 234 BB", weight: "12.4 t", status: "Yo'lda", eta: "2 soat 14 daq", progress: 64 },
    { id: "L-44218", route: "Toshkent → Buxoro",    driver: "Rashidov A.", truck: "01 B 712 CD", weight: "8.7 t",  status: "Yo'lda", eta: "5 soat 02 daq", progress: 22 },
    { id: "L-44217", route: "Andijon → Toshkent",   driver: "Saidov M.",   truck: "60 A 901 EF", weight: "16.1 t", status: "Yetkazildi", eta: "—", progress: 100 },
    { id: "L-44216", route: "Toshkent → Xiva",      driver: "Olimov J.",   truck: "01 C 559 GH", weight: "6.3 t",  status: "Yuklanmoqda", eta: "—", progress: 8 },
    { id: "L-44215", route: "Farg'ona → Toshkent",  driver: "Yusupov D.",  truck: "40 A 188 KK", weight: "9.0 t",  status: "Yo'lda", eta: "1 soat 40 daq", progress: 78 },
    { id: "L-44214", route: "Toshkent → Namangan",  driver: "Hasanov O.",  truck: "01 D 220 LM", weight: "11.5 t", status: "Yetkazildi", eta: "—", progress: 100 }
  ],

  calls: [
    { id: "C-9821", agent: "Mirzayeva S.", client: "+998 90 123 45 67", topic: "Yuk holatini bilish",      duration: "3:24", rating: 5, status: "Yakunlandi" },
    { id: "C-9820", agent: "Toshpulatov R.", client: "+998 99 765 43 21", topic: "Yangi buyurtma berish",  duration: "7:12", rating: 5, status: "Yakunlandi" },
    { id: "C-9819", agent: "Karimova D.",  client: "+998 91 555 77 88", topic: "Shikoyat — kechikish",     duration: "9:48", rating: 3, status: "Murojaatga uzatildi" },
    { id: "C-9818", agent: "Yo'ldoshev I.", client: "+998 97 222 33 44", topic: "To'lov bo'yicha savol",  duration: "4:05", rating: 4, status: "Yakunlandi" },
    { id: "C-9817", agent: "Mirzayeva S.", client: "+998 90 800 11 22", topic: "Mijoz qaytishi",          duration: "5:33", rating: 5, status: "Yakunlandi" }
  ],

  itServices: [
    { name: "Asosiy CRM server",      uptime: 99.98, status: "online", load: 42 },
    { name: "Telefoniya tizimi",      uptime: 99.95, status: "online", load: 67 },
    { name: "Backup xizmati",         uptime: 98.10, status: "warn",   load: 92 },
    { name: "VPN to'lqini",           uptime: 99.80, status: "online", load: 31 },
    { name: "Mobil ilova API",        uptime: 99.99, status: "online", load: 28 },
    { name: "Hisobot generatori",     uptime: 97.40, status: "warn",   load: 81 }
  ],

  finance: {
    income:  [82, 91, 78, 96, 88, 102, 110, 99, 115, 122, 118, 134],
    expense: [54, 60, 58, 62, 61, 65,  72,  68, 75,  78,  74,  82 ],
    invoices: [
      { id: "INV-7841", client: "Asaxa Foods LLC",     amount: "84 200 000", status: "To'langan", due: "12.05.2026" },
      { id: "INV-7840", client: "MakroLogist Group",   amount: "126 800 000", status: "Kutilmoqda", due: "20.05.2026" },
      { id: "INV-7839", client: "Sharq Yo'llari",      amount: "42 300 000",  status: "Kechikkan",  due: "08.05.2026" },
      { id: "INV-7838", client: "Texnopark Solutions", amount: "61 500 000",  status: "To'langan", due: "10.05.2026" },
      { id: "INV-7837", client: "Bekobod Industries",  amount: "98 700 000",  status: "Kutilmoqda", due: "25.05.2026" }
    ]
  },

  employees: [
    { name: "Mirzayeva Sevara",   dep: "callcenter", role: "Operator",      perf: 94, online: true,  init: "MS" },
    { name: "Toshpulatov Rustam", dep: "callcenter", role: "Senior Operator",perf: 88, online: true, init: "TR" },
    { name: "Karimov Bekzod",     dep: "logistics",  role: "Haydovchi",     perf: 91, online: true,  init: "KB" },
    { name: "Yusupov Doniyor",    dep: "logistics",  role: "Logist",        perf: 86, online: false, init: "YD" },
    { name: "Jalolov Komil",      dep: "it",         role: "DevOps",        perf: 96, online: true,  init: "JK" },
    { name: "Aliyeva Aziza",      dep: "it",         role: "Frontend",      perf: 89, online: false, init: "AA" },
    { name: "Bobomurodov Otabek", dep: "finance",    role: "Buxgalter",     perf: 92, online: true,  init: "BO" },
    { name: "Saidova Nigora",     dep: "callcenter", role: "Operator",      perf: 78, online: true,  init: "SN" },
    { name: "Rashidov Akmal",     dep: "logistics",  role: "Haydovchi",     perf: 84, online: false, init: "RA" },
    { name: "Mustafayeva Sayyora",dep: "finance",    role: "Bosh buxgalter",perf: 95, online: true,  init: "MS" },
    { name: "Olimov Jasur",       dep: "logistics",  role: "Haydovchi",     perf: 81, online: true,  init: "OJ" },
    { name: "Hasanov Otabek",     dep: "logistics",  role: "Haydovchi",     perf: 87, online: false, init: "HO" }
  ],

  activity: [
    { type: "ticket", grad: 1, who: "Mirzayeva S.", what: "yangi murojaat yaratdi — T-2841", time: "2 daq oldin" },
    { type: "call",   grad: 3, who: "Toshpulatov R.", what: "qo'ng'iroqni yakunladi (5 ★)", time: "6 daq oldin" },
    { type: "ship",   grad: 2, who: "Karimov B.", what: "L-44217 yukini topshirdi", time: "18 daq oldin" },
    { type: "fin",    grad: 6, who: "Bobomurodov O.", what: "INV-7841 to'lovini qabul qildi", time: "32 daq oldin" },
    { type: "it",     grad: 4, who: "Jalolov K.", what: "Backup tizimida joy bo'shatdi", time: "1 soat oldin" },
    { type: "ticket", grad: 1, who: "Saidova N.", what: "T-2834 ni Moliyaga uzatdi", time: "1 soat oldin" }
  ]
};

// Helpers
function gradVar(n){ return `var(--grad-${n})`; }
function depById(id){ return CRM.departments.find(d => d.id === id) || { name: id, color: '#999', grad: 1 }; }
function prio(p){
  const map = {
    low:    { label: "Past",        cls: "chip-pos" },
    medium: { label: "O'rta",       cls: "chip-info" },
    high:   { label: "Yuqori",      cls: "chip-warn" },
    urgent: { label: "Shoshilinch", cls: "chip-neg" }
  };
  return map[p] || map.medium;
}
function statusById(id){ return CRM.ticketStatuses.find(s => s.id === id) || CRM.ticketStatuses[0]; }
