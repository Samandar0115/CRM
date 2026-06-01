# Vercel deployment — Verifix

This Next.js app is configured for one-click Vercel deployment.

## 1. Database (kerakli)

Vercelda Postgres yaratish (eng oson):

1. Vercel dashboard → Project → **Storage** → **Create Database** → **Postgres** (yoki **Neon**).
2. Yaratilgach `DATABASE_URL` avtomatik project env'ga qo'shiladi.

Yoki tashqi provider (Neon, Supabase, Railway):

* `DATABASE_URL=postgresql://USER:PASS@HOST:5432/DB?sslmode=require`

## 2. Environment variables

Vercel project settings → **Environment Variables**:

| Key            | Value                                          | Env       |
|----------------|------------------------------------------------|-----------|
| `DATABASE_URL` | (Postgres connection string)                   | all       |
| `JWT_SECRET`   | 32+ ta tasodifiy belgi (`openssl rand -hex 32`) | all       |

## 3. Deploy

### A) Vercel dashboard orqali (tavsiya)

1. https://vercel.com/new
2. **Import Git Repository** → `Samandar0115/CRM`
3. **Branch:** `claude/clever-brahmagupta-cOsSW` (yoki main'ga merge qiling)
4. Yuqoridagi env-larni qo'shing → **Deploy**.

### B) Vercel CLI orqali

```bash
npm i -g vercel
vercel login
vercel link        # repo'ni Vercel project'ga ulang
vercel env add DATABASE_URL
vercel env add JWT_SECRET
vercel --prod      # production'ga deploy
```

## 4. Birinchi deploy'dan keyin DB migratsiyasi

Vercel Postgres connection string'ini olib lokal terminaldan:

```bash
DATABASE_URL="<vercel-postgres-url>" npx prisma migrate deploy
DATABASE_URL="<vercel-postgres-url>" npm run db:seed
```

Yoki Vercel CLI orqali:

```bash
vercel env pull .env.production.local
npx prisma migrate deploy
npm run db:seed
```

## 5. Demo login

* `admin@verifix.dev` / `admin1234` (SUPER_ADMIN)
* `manager@verifix.dev` / `verifix1234` (MANAGER)
* `alice@verifix.dev` / `verifix1234` (EMPLOYEE)

## Notes

* `package.json`'da `postinstall: "prisma generate"` qo'shilgan — Vercel build'da Prisma client avtomatik generatsiya bo'ladi.
* `vercel.json` regionni `fra1`'ga sozlagan (Tashkent uchun eng yaqin). Yangi region kerak bo'lsa o'zgartiring.
* Geolocation API faqat **HTTPS** domain'da ishlaydi — Vercel default HTTPS bergani uchun clock-in muammosiz ishlaydi.
