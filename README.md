# iPost VIP CRM

VIP mijozlarga xizmat ko'rsatish tizimi — kompaniyadan ketgan yoki norozi mijozlarni qaytarish, ularga professional xizmat ko'rsatish va har bir mijoz haqida to'liq ma'lumot olib borish uchun mo'ljallangan ichki CRM.

## Asosiy imkoniyatlar

- 👥 **Mijozlar bazasi** — to'liq profil: aloqa, viloyat, manzil, holati, biriktirilgan operator, qayta qo'ng'iroq sanasi, buyurtma boshlash sanasi.
- 🎯 **Operatorlar tizimi** — 1 boshqaruvchi + 4 operator (boshlang'ich), istalgancha qo'shish/o'chirish.
- 📋 **Holat (status) jarayoni** — Yangi → Bog'landim → Qayta qo'ng'iroq → Buyurtma boshladi → Doimiy mijoz (yoki Rad etdi).
- 📞 **Aloqa tarixi (timeline)** — har bir qo'ng'iroq, SMS, Telegram va izoh xronologik tartibda. Xodim, skript bosqichi, natija, batafsil izoh.
- 📦 **Xizmat detallari** — qaysi ilovalarni o'rgatish kerak (Telegram bot, Payme, iPost web/mobile, tracking kanal), qaysi filialdan oladi, yetkazib berish usuli (ombor / RS / filial / kuryer), tarif rejasi.
- 💎 **VIP konteksti** — avvalgi raqobatchi, muammo turi (7 ta turdan tanlanadi), taklif qilingan bonus.
- 📞 **Qo'ng'iroq skripti** — 7 bosqichli professional dialog + filtr mexanizmi (8 texnika).
- ⚠️ **Muammolar bazasi** — 7 asosiy muammo turi, mijoz signallari, harakat rejasi, kafolat matni.
- 📝 **Tayyor shablonlar** — Telegram/SMS uchun nusxa olinadigan matnlar.
- 💎 **Raqobatchilar bilan taqqoslama** — narx, filiallar, dostavka, limit va h.k.
- ⭐ **VIP kafolat kartasi** — har bir muammoga aniq kafolat va muddat.
- 💾 **Ma'lumot eksport/import** — JSON sifatida zaxira nusxa olish va tiklash.

## Texnologiyalar

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** — toza, minimalistik dizayn
- **localStorage** — barcha ma'lumotlar brauzerda saqlanadi (server kerakmas)

## Ishga tushirish

```bash
npm install
npm run dev
```

So'ng `http://localhost:3000` ga kiring.

## Vercelga deploy qilish

1. Repo ni GitHub ga push qiling.
2. [vercel.com](https://vercel.com) ga kiring, **New Project** → repo ni tanlang.
3. Hech qanday env o'zgaruvchi shart emas. Vercel avtomatik Next.js ni aniqlaydi va build qiladi.
4. Tugagach, ko'rsatilgan URL ga kiring va ishlatishni boshlang.

## Ma'lumot saqlanishi haqida

Ma'lumotlar **brauzerning localStorage** xotirasida saqlanadi:

- ✅ Brauzer/kompyuter o'chirilsa ham qoladi
- ✅ Server kerak emas, hech qanday to'lov yo'q
- ⚠️ Boshqa brauzer/kompyuterdan kirsangiz, alohida ma'lumotlar bo'ladi
- 💡 Bir nechta xodim birga ishlash uchun: **Sozlamalar → JSON eksport** orqali zaxira nusxa olib, boshqa kompyuterga import qiling

Agar kelajakda 4 ta operator bir vaqtda real-time ulashilgan ma'lumotlar bilan ishlashi kerak bo'lsa, **Vercel KV** yoki **Supabase** ga ulanish uchun `lib/storage.ts` ni almashtirish kifoya.

## Tuzilma

```
.
├── app/
│   ├── page.tsx                 # Boshqaruv paneli
│   ├── mijozlar/
│   │   ├── page.tsx             # Ro'yxat + filtr
│   │   ├── yangi/page.tsx       # Yangi mijoz
│   │   └── [id]/page.tsx        # Mijoz tafsiloti + timeline
│   ├── xodimlar/page.tsx
│   ├── skript/page.tsx
│   ├── muammolar/page.tsx
│   ├── shablonlar/page.tsx
│   ├── raqobat/page.tsx
│   ├── kafolat/page.tsx
│   └── sozlamalar/page.tsx
├── components/                  # UI komponentlar
├── lib/
│   ├── types.ts                 # TypeScript tiplari
│   ├── storage.ts               # localStorage + React hooks
│   ├── constants.ts             # Holat, viloyat, tarif va h.k.
│   ├── seed.ts                  # Boshlang'ich 5 xodim
│   ├── scriptData.ts            # Skript va filtr ma'lumotlari
│   └── problemsData.ts          # Muammolar, shablonlar, kafolatlar
└── package.json
```
