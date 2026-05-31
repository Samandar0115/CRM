# LogiFlow CRM

Logistika call markazi uchun to‘liq CRM tizimi. 4 bo‘lim (Logistika, Call markaz, IT, Moliya), ~100 hodim uchun mo‘ljallangan, 2–3 yillik foydalanish davriga rejalashtirilgan.

## Asosiy imkoniyatlar

- **Boshqaruv paneli** — real-vaqt KPI, dinamika grafiklari, faollik tasmasi.
- **Murojaatlar markazi (Kanban)** — bo‘limlararo muammolarni o‘tkazish: Call markaz → Logistika → IT → Moliya. Holatlar: Yangi → Bajarilmoqda → Tekshiruvda → Yakunlangan.
- **Logistika** — yo‘nalishlar xaritasi, yuk jo‘natmalari, transport va haydovchilar reytingi.
- **Call markaz** — operatorlar holati, qo‘ng‘iroqlar jurnali, soatlik dinamika, baholar.
- **IT bo‘limi** — tizim xizmatlari monitoring, uptime, mutaxassislar.
- **Moliya** — daromad/xarajat dinamikasi, to‘lov tarkibi, hisob-fakturalar.
- **Hodimlar** — bo‘limlar kesimida, samaradorlik ko‘rsatkichlari bilan.
- **Hisobotlar va sozlamalar** — PDF/Excel eksport, integratsiyalar, tema almashtirish.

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
