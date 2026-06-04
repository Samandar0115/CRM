-- =====================================================
-- LogiFlow CRM — Supabase baza sxemasi
-- =====================================================
-- Bu faylni Supabase Dashboard → SQL Editor da bir marta ishga tushiring.
-- Bog'lanish: client.html / operator.html / admin.html + Netlify Functions

-- =====================================================
-- 1) Menejerlar / xodimlar
-- =====================================================
create table if not exists managers (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  role             text not null default 'manager', -- manager | admin | operator
  telegram_chat_id bigint,                          -- bot xabarlarini yuborish uchun
  email            text,
  phone            text,
  created_at       timestamptz default now()
);

create index if not exists idx_managers_role on managers(role);

-- =====================================================
-- 2) B2B mijozlar (VIP portfel)
-- =====================================================
create table if not exists b2b_clients (
  id              uuid primary key default gen_random_uuid(),
  external_id     text unique,                  -- masalan "B2B-001"
  name            text not null,
  company         text,
  segment         text default 'Silver',        -- Platinum | Gold | Silver
  phone           text,
  email           text,
  needs           text,
  ideal_price     text,
  manager_id      uuid references managers(id) on delete set null,
  telegram_chat_id bigint,                      -- mijozning Telegram ID si (bot bilan boshlagan bo'lsa)
  created_at      timestamptz default now()
);

create index if not exists idx_b2b_clients_manager on b2b_clients(manager_id);
create index if not exists idx_b2b_clients_external on b2b_clients(external_id);

-- =====================================================
-- 3) Yuk jo'natmalari
-- =====================================================
create table if not exists shipments (
  id           uuid primary key default gen_random_uuid(),
  external_id  text unique,                     -- masalan "L-44219"
  client_id    uuid references b2b_clients(id) on delete cascade,
  route        text,
  driver       text,
  truck        text,
  weight_kg    numeric,
  status       text default 'pending',          -- pending | loading | in_transit | delivered
  eta          text,
  progress     int default 0,                   -- 0..100
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

create index if not exists idx_shipments_client on shipments(client_id);
create index if not exists idx_shipments_status on shipments(status);

-- =====================================================
-- 4) Qo'ng'iroq so'rovlari (mijozdan menejerga)
-- =====================================================
create table if not exists call_requests (
  id           uuid primary key default gen_random_uuid(),
  client_id    uuid references b2b_clients(id) on delete cascade,
  manager_id   uuid references managers(id) on delete set null,
  reason       text,
  priority     text default 'medium',           -- low | medium | high | urgent
  status       text default 'pending',          -- pending | in_progress | resolved
  channel      text default 'web',              -- web | telegram | phone
  resolved_at  timestamptz,
  created_at   timestamptz default now()
);

create index if not exists idx_call_requests_status on call_requests(status);
create index if not exists idx_call_requests_manager on call_requests(manager_id, status);
create index if not exists idx_call_requests_client on call_requests(client_id);

-- =====================================================
-- 5) Oylik hajm (KPI hisoblash uchun)
-- =====================================================
create table if not exists monthly_volume (
  id           uuid primary key default gen_random_uuid(),
  client_id    uuid references b2b_clients(id) on delete cascade,
  year         int  not null,
  month        int  not null check (month between 1 and 12),
  volume_tons  numeric default 0,
  revenue_uzs  bigint  default 0,
  created_at   timestamptz default now(),
  unique (client_id, year, month)
);

create index if not exists idx_monthly_volume_client on monthly_volume(client_id, year, month);

-- =====================================================
-- 6) Murojaatlar (bo'limlararo tickets) — ixtiyoriy
-- =====================================================
create table if not exists tickets (
  id           uuid primary key default gen_random_uuid(),
  external_id  text unique,
  title        text not null,
  description  text,
  from_dept    text,
  to_dept      text,
  priority     text default 'medium',
  status       text default 'new',              -- new | work | review | done
  client_id    uuid references b2b_clients(id) on delete set null,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

create index if not exists idx_tickets_status on tickets(status);
create index if not exists idx_tickets_dept on tickets(to_dept, status);

-- =====================================================
-- 7) Bot xabarlar tarixi (audit / debug)
-- =====================================================
create table if not exists bot_messages (
  id           bigserial primary key,
  direction    text not null,                   -- in | out
  chat_id      bigint,
  payload      jsonb,
  created_at   timestamptz default now()
);

create index if not exists idx_bot_messages_chat on bot_messages(chat_id, created_at desc);

-- =====================================================
-- KPI: portfel o'sishi (view)
-- =====================================================
create or replace view v_portfolio_growth as
select
  m.id          as manager_id,
  m.name        as manager_name,
  date_trunc('month', now())::date                              as current_month,
  coalesce(sum(case when mv.month = extract(month from now())::int
                     and mv.year = extract(year from now())::int
                    then mv.volume_tons end), 0)               as curr_volume,
  coalesce(sum(case when mv.month = extract(month from now() - interval '1 month')::int
                     and mv.year = extract(year from now() - interval '1 month')::int
                    then mv.volume_tons end), 0)               as prev_volume
from managers m
left join b2b_clients c on c.manager_id = m.id
left join monthly_volume mv on mv.client_id = c.id
group by m.id, m.name;

-- =====================================================
-- Row Level Security (RLS)
-- =====================================================
-- Eslatma: ishlab chiqarish uchun RLS yoqib, mos siyosatlar yozing.
-- Demo uchun service_role kalit Netlify Functions tomonidan ishlatiladi.

alter table managers       enable row level security;
alter table b2b_clients    enable row level security;
alter table shipments      enable row level security;
alter table call_requests  enable row level security;
alter table monthly_volume enable row level security;
alter table tickets        enable row level security;
alter table bot_messages   enable row level security;

-- Anonim kalit bilan: mijoz faqat o'z yuklarini va o'z so'rovlarini ko'rsin.
-- Bu yerda demo siyosatlar — ishlab chiqarishda auth.uid() bilan moslang.
drop policy if exists "read_shipments_anon" on shipments;
create policy "read_shipments_anon" on shipments for select using (true);

drop policy if exists "read_clients_anon" on b2b_clients;
create policy "read_clients_anon" on b2b_clients for select using (true);

drop policy if exists "insert_call_anon" on call_requests;
create policy "insert_call_anon" on call_requests for insert with check (true);

drop policy if exists "read_call_anon" on call_requests;
create policy "read_call_anon" on call_requests for select using (true);
