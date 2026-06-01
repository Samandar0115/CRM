# Verifix — Workforce Management Platform

Production-ready, multi-tenant attendance & workforce management system
inspired by Verifix. Built with Next.js 14 App Router, TypeScript, Prisma,
PostgreSQL, Tailwind, Shadcn-style UI and TanStack Query.

> The original LogiFlow static demo (`index.html`, `assets/`) is retained
> at the repository root for reference. The Verifix clone lives in
> `src/`, `prisma/` and surrounding config files.

## Architecture

* **Multi-tenant** — `Company → Region → Branch → Department → Position` with
  hard tenant isolation enforced at every query.
* **RBAC** — three roles (`SUPER_ADMIN`, `MANAGER`, `EMPLOYEE`) enforced in
  middleware *and* in every API route via `requireRole`.
* **Zero-trust attendance** — clock-in is validated against branch geofence
  (Haversine), optional IP allowlist (CIDR-aware), face score, and the
  scheduled shift before any database mutation.
* **Logic-driven payroll** — late minutes map to penalty rules; overtime is
  paid at 1.5×; calculations are entirely derived from verified
  `AttendanceLog` rows.
* **Scalable** — schema indexes on `(companyId, role)`, `(branchId)`,
  `(userId, clockIn)` and `(branchId, clockIn)` to handle 1,000 branches
  and 100k+ users.

## Stack

* Next.js 14 (App Router) + TypeScript
* PostgreSQL + Prisma ORM
* Tailwind CSS + Shadcn-style primitives + Lucide icons
* TanStack Query for real-time data fetching
* Zod for end-to-end request validation
* JWT sessions via `jose` (HS256), bcrypt for password hashing

## Getting started

```bash
cp .env.example .env             # set DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev                      # http://localhost:3000
```

### Demo accounts

| Role         | Email                  | Password       |
|--------------|------------------------|----------------|
| Super Admin  | admin@verifix.dev      | `admin1234`    |
| Manager      | manager@verifix.dev    | `verifix1234`  |
| Employee     | alice@verifix.dev      | `verifix1234`  |
| Employee     | bob@verifix.dev        | `verifix1234`  |

## File map

```
prisma/
  schema.prisma             # Full domain model (10 entities + enums)
  seed.ts                   # Demo tenant, shifts, schedules, users
src/
  middleware.ts             # Auth + per-route RBAC
  lib/
    prisma.ts               # Prisma singleton
    auth.ts                 # JWT sign/verify, bcrypt, cookies
    rbac.ts                 # requireSession / requireRole helpers
    geo.ts                  # Haversine + IP/CIDR allowlist math
    attendance.ts           # Shift status evaluation (late/early/OT)
    payroll.ts              # Wage computation engine
    scoring.ts              # Attendance score 0–100
    validation.ts           # Zod schemas for every endpoint
    utils.ts                # cn(), formatters
  types/index.ts            # Re-exports + DTOs
  app/
    layout.tsx              # Theme + Query providers
    login/                  # Login page + form
    api/
      auth/{login,logout,me}
      attendance/{clock-in,clock-out,status,logs}
      branches/{[id]}
      shifts
      schedules
      users
      payroll/{generate}
      analytics/overview
      curators
    (app)/
      layout.tsx            # Sidebar + topbar shell (gated by session)
      page.tsx              # Overview (stats + latest attendance)
      clock/                # Geo-aware clock in/out
      attendance/           # Filterable logs with DataTable
      manager/{branches,employees,schedules}
      payroll/              # Generate & view reports
      admin/{companies,curators,audit}
      settings/
  components/
    ui/                     # Button, Card, Input, Label, Table, Badge
    sidebar.tsx, topbar.tsx
    clock-card.tsx          # Live GPS + clock-in/out widget
    data-table.tsx          # Sort/filter/paginate
    stat-card.tsx, attendance-badge.tsx
    theme-{provider,toggle}.tsx
    query-provider.tsx
```

## Security model

1. Every API handler calls `requireSession()` or `requireRole(...)` before
   touching the database.
2. All input bodies are parsed by Zod (`src/lib/validation.ts`).
3. Tenant scoping is added to every `where` clause — a manager from
   company A cannot read company B's data even with a forged ID.
4. Geofence and IP allowlist are validated **server-side** at clock-in
   time using the branch's own coordinates (clients cannot bypass).
5. Sessions are signed JWTs in `HttpOnly`, `SameSite=Lax` cookies.

## API reference (selected)

| Method | Route                          | Roles                    | Purpose                        |
|--------|--------------------------------|--------------------------|--------------------------------|
| POST   | `/api/auth/login`              | public                   | Issue session cookie           |
| POST   | `/api/attendance/clock-in`     | any authed               | Geo + IP-validated check-in    |
| POST   | `/api/attendance/clock-out`    | any authed               | Closes the open log            |
| GET    | `/api/attendance/status`       | any authed               | Today's shift + open session   |
| GET    | `/api/attendance/logs`         | scoped by role           | Paginated, filterable logs     |
| GET    | `/api/branches`                | any authed               | List tenant branches           |
| POST   | `/api/branches`                | SUPER_ADMIN              | Create branch                  |
| POST   | `/api/shifts`                  | MANAGER, SUPER_ADMIN     | Define shift template          |
| POST   | `/api/schedules`               | MANAGER, SUPER_ADMIN     | Assign shift on a date         |
| POST   | `/api/payroll/generate`        | MANAGER, SUPER_ADMIN     | Compute & upsert report        |
| POST   | `/api/curators`                | SUPER_ADMIN              | Map manager to branch          |

## License

MIT.
