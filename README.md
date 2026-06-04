# LogiFlow CRM

Logistika va B2B Key Account Management uchun to‘liq CRM. **3 ta sahifa** + **Telegram bot** + **Supabase baza**, hammasi **Netlify**'da bitta domen ostida.

## Sayt strukturasi

| URL | Kim uchun | Fayl |
|---|---|---|
| `/` | **Mijoz** kabineti — o‘z yuklarini ko‘radi, menejerga qo‘ng‘iroq buyurtma qiladi | `index.html` |
| `/operator` | **Operator / menejer** paneli — joriy CRM (KPI, kanban, B2B portfel) | `operator.html` |
| `/admin` | **Admin** paneli — barcha sozlamalar, menejerlar, bot, mijozlar | `admin.html` |
| `/api/*` | Netlify Functions (Telegram webhook, qo‘ng‘iroq so‘rovlari, yuklar) | `netlify/functions/` |

Mijoz va operator o‘rtasidagi xabar almashish **Telegram bot** orqali boradi: mijoz "Menejerga qo‘ng‘iroq qiling" tugmasini bosadi → backend Supabase'ga yozadi → bot menejerga "Yangi so‘rov" xabarini yuboradi → menejer "Bajardim" tugmasini bosadi → so‘rov yopiladi.

---

## 🚀 Netlify'ga deploy qilish (5 daqiqa)

### 1) Saytni Netlify'ga yuklash

1. Repozitoriyni GitHub'ga push qiling
2. [Netlify Dashboard](https://app.netlify.com) → **Add new site → Import an existing project**
3. GitHub repozitoriyni tanlang
4. Build sozlamalari: **avtomatik aniqlanadi** (`netlify.toml` mavjud)
5. **Deploy** bosing

### 2) Supabase bazasini sozlash

1. [Supabase](https://supabase.com) → **New project**
2. SQL Editor'ga `db/schema.sql` ichidagi kodni nusxalab, **Run** bosing
3. **Project Settings → API**:
   - `Project URL` ni nusxa oling
   - `anon public` kalitni nusxa oling (brauzer uchun)
   - `service_role` kalitni nusxa oling (server uchun — sirli!)

### 3) Netlify environment variables qo‘shish

Netlify saytingiz sahifasida: **Site settings → Build &amp; deploy → Environment → Environment variables**

```
SUPABASE_URL              = https://xxxxxxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY = eyJh… (Supabase service_role)
TELEGRAM_BOT_TOKEN        = 1234567890:ABC… (@BotFather)
```

Keyin **Deploys → Trigger deploy** bilan qayta deploy qiling.

### 4) Telegram bot yaratish

1. Telegramda [@BotFather](https://t.me/BotFather) → `/newbot` → bot nomi va username kiriting
2. Berilgan **tokenni** Netlify env'ga qo‘shing (yuqoridagi qadam)
3. **Hech qanday kodga tegmasdan** quyidagini qiling:
   - Saytingiz `/admin` sahifasini oching
   - **Sozlamalar** bo‘limiga o‘ting
   - Supabase URL va anon kalitni kiriting → **Saqlash**
   - Bot username va tokenni kiriting → **Webhook'ni o'rnatish**
   - Bo'ldi — bot ishlaydi.

### 5) Tekshirish

- `/admin → Sozlamalar → Ulanishni tekshirish` — Supabase ishlayotganini ko‘rasiz
- `/admin → Sozlamalar → Holatni tekshirish` — webhook holatini ko‘rasiz
- Botga `/start B2B-001` yuboring — mijoz hisobi bog‘lanadi
- Botga `/menejer` yuboring — menejer Telegram orqali xabar oladi

---

## 💻 Lokal ishga tushirish

```bash
# Statik server (Supabase'siz, mock ma'lumotlar bilan)
python3 -m http.server 8000

# Netlify Functions bilan to'liq simulyatsiya
npm install
npm install -g netlify-cli
netlify dev
```

Browser: `http://localhost:8000` yoki `http://localhost:8888` (netlify dev)

---

## 📁 Loyiha strukturasi

```
.
├── index.html                  # Mijoz kabineti
├── operator.html               # Operator/menejer CRM (LogiFlow)
├── admin.html                  # Admin paneli
├── netlify.toml                # Netlify konfiguratsiyasi (redirects, functions)
├── package.json                # Bog'liqliklar (@supabase/supabase-js)
├── db/
│   └── schema.sql              # Supabase baza sxemasi
├── netlify/functions/
│   ├── _supabase.mjs           # Server-side Supabase mijozi
│   ├── _telegram.mjs           # Telegram yordamchi funksiyalari
│   ├── telegram.mjs            # POST /api/telegram (bot webhook)
│   ├── call-request.mjs        # POST /api/call-request (mijozdan)
│   └── shipments.mjs           # GET  /api/shipments
└── assets/
    ├── css/
    │   ├── style.css           # Asosiy CRM uslublar
    │   ├── client.css          # Mijoz sahifasi
    │   └── admin.css           # Admin paneli
    └── js/
        ├── config.js           # Konfiguratsiya (localStorage'dan)
        ├── data.js             # Mock ma'lumotlar (Supabase'siz fallback)
        ├── client.js           # Mijoz logikasi
        ├── admin.js            # Admin logikasi (sozlamalar formalari)
        ├── pages.js            # Operator sahifalari (dashboard, B2B, ...)
        └── app.js              # Operator app shell
```

---

## 🎯 Asosiy modullar

### Operator paneli (`/operator`)
- **Boshqaruv paneli** — real-vaqt KPI, dinamika, faollik
- **Murojaatlar markazi** (Kanban) — bo‘limlararo tiketlar
- **Logistika** — yo‘nalishlar xaritasi, yuklar, haydovchilar
- **Call markaz** — operatorlar, jurnal, baholar
- **IT bo‘limi** — tizim monitoringi
- **Moliya** — daromad/xarajat, hisob-fakturalar
- **B2B Key Accounts** — VIP mijozlar portfeli, qo‘ng‘iroq so‘rovlari navbati, avtomatik KPI bonus hisoblash

### Mijoz kabineti (`/`)
- Login: faqat o‘z `B2B-XXX` ID raqami
- Yuklarining real-vaqt holati
- "Menejerga qo‘ng‘iroq qiling" tugmasi → Telegram orqali bildirishnoma
- Tezkor amallar (bot, yangi buyurtma, hisob-faktura)

### Admin paneli (`/admin`)
- Umumiy ko‘rinish — portfel, aylanma, menejerlar reytingi
- Menejerlar boshqaruvi
- Barcha mijozlar ro‘yxati
- **Bot** — webhook'ni bir tugma bilan o‘rnatish, holatini tekshirish
- **Sozlamalar** — kod tahrirlamasdan Supabase, Telegram va sayt parametrlarini sozlash

### Telegram bot
Mijoz buyruqlari:
- `/start B2B-001` — hisobni ulash
- `/yuklar` — joriy yuklar
- `/menejer` — menejerdan qo‘ng‘iroq so‘rash
- `/yordam` — buyruqlar ro‘yxati

Menejer xabarlari: "Yangi qo‘ng‘iroq so‘rovi" + [☎ Bajardim] / [🔁 Keyinroq] tugmalari.

---

## 🔒 Xavfsizlik

- `service_role` kalit faqat Netlify Functions ichida (`process.env`)
- `anon` kalit brauzerda — Supabase RLS bilan himoyalangan
- `TELEGRAM_BOT_TOKEN` faqat Netlify env'da
- Admin panelga kirish hozircha himoyalanmagan (demo) — ishlab chiqarishda Supabase Auth qo‘shing

## ⌨ Klaviatura

- `Ctrl + K` — qidiruv (operator panel)
- `Esc` — modal yopish

## 📜 Texnologiyalar

Toza HTML + CSS + Vanilla JS · Supabase (Postgres + REST) · Netlify Functions (Node 18 ESM) · Telegram Bot API
