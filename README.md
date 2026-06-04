# LogiFlow CRM

Logistika call markazi uchun to‘liq CRM tizimi. 4 bo‘lim (Logistika, Call markaz, IT, Moliya), ~100 hodim uchun mo‘ljallangan, 2–3 yillik foydalanish davriga rejalashtirilgan.

## Asosiy imkoniyatlar

- **Boshqaruv paneli** — real-vaqt KPI, dinamika grafiklari, faollik tasmasi.
- **Murojaatlar markazi (Kanban)** — bo‘limlararo muammolarni o‘tkazish: Call markaz → Logistika → IT → Moliya. Holatlar: Yangi → Bajarilmoqda → Tekshiruvda → Yakunlangan.
- **Logistika** — yo‘nalishlar xaritasi, yuk jo‘natmalari, transport va haydovchilar reytingi.
- **Call markaz** — operatorlar holati, qo‘ng‘iroqlar jurnali, soatlik dinamika, baholar.
- **IT bo‘limi** — tizim xizmatlari monitoring, uptime, mutaxassislar.
- **Moliya** — daromad/xarajat dinamikasi, to‘lov tarkibi, hisob-fakturalar.
- **B2B Key Accounts** — menejerga biriktirilgan VIP mijozlar portfeli. Mijozdan kelayotgan "qo‘ng‘iroq qiling" so‘rovlari navbati, har bir mijozning oylik yuk hajmi dinamikasi, segment (Platinum / Gold / Silver), maxsus ehtiyojlari va ideal narx shkalasi. Portfel o‘sishiga qarab menejer bonusi avtomatik hisoblanadi.
- **Hodimlar** — bo‘limlar kesimida, samaradorlik ko‘rsatkichlari bilan.
- **Hisobotlar va sozlamalar** — PDF/Excel eksport, integratsiyalar, tema almashtirish.

## B2B Key Account moduli

`assets/js/data.js` ichida B2B uchun quyidagi "jadvallar" tayyorlangan:

- `b2bClients` — VIP mijozlar (kompaniya, segment, maxsus ehtiyojlar, ideal narx, oldingi/joriy oy hajmi va aylanmasi).
- `callRequests` — mijoz "Menejerga qo‘ng‘iroq qiling" tugmasini bosganda navbatga tushadigan so‘rovlar (`pending` / `resolved`).
- `b2bManager` — menejer profili va KPI formulasi (bazaviy bonus, har 1% o‘sish uchun qo‘shimcha bonus, oylik maqsad).
- `b2bSegments` — segment bo‘yicha ranglar va bonus koeffitsiyentlari.

Yordamchi funksiyalar: `b2bGrowthPct`, `b2bPortfolioGrowth`, `b2bRevenueTotals`, `b2bManagerBonus`, `b2bPendingRequests`, `b2bClientById`.

Sahifa: chap tomonda — qo‘ng‘iroq so‘rovlari navbati ("☎ Qo‘ng‘iroq" tugmasi so‘rovni `resolved` ga o‘tkazadi). O‘ng tomonda — tanlangan mijozning profili, ehtiyojlari, ideal narxi va 12 oylik hajm dinamikasi grafigi. Pastda — avtomatik KPI hisoblovchi (bazaviy bonus + portfel o‘sish foiziga proporsional bonus) va eng tez o‘sayotgan top 6 mijoz.

## Stil va effektlar

- Minimalistik dizayn, lekin boy effektlar bilan
- **3D animatsiyalar**: yuklash kubi, kartochkalar hover’da tilt (parallaks)
- **Glassmorphism**: shaffof sidebar, topbar, modal, kartochkalar
- **Marquee** tasmasi (yuqorida real-vaqt holat satrlari)
- Ranglar kombinatsiyasi (binafsha + pushti + marjon + amber + mint + teal)
- Hover effektlari: tugmalarda shimmer, ikonkalarda burilish, kanban kartochkalarida ko‘tarilish
- Yorug‘ va qorong‘i mavzular

## Texnologiyalar

Toza HTML + CSS + Vanilla JS. Hech qanday build kerakmas, brauzerda `index.html` ni ochish kifoya.

## Ishga tushirish

```bash
# Oddiy statik server orqali
python3 -m http.server 8000
# yoki
npx serve .
```

So‘ng `http://localhost:8000` ga kiring.

## Tuzilma

```
.
├── index.html
├── assets/
│   ├── css/style.css
│   └── js/
│       ├── data.js     # mock ma'lumotlar
│       ├── pages.js    # sahifalarni render qilish
│       └── app.js      # marshrutlash va o'zaro ta'sir
```

## Klaviatura

- `Ctrl + K` — qidiruvga fokus
- `Esc` — modal oynani yopish

## Demo hisob

Bosh administrator sifatida har bir bo‘limga to‘liq kirish bor.
