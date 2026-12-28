-- PAAN PASAL – Supabase schema
-- Run this once in Supabase SQL Editor (Dashboard → SQL → New query)

-- Customers
create table if not exists public.customers (
  id text primary key,
  name text not null,
  phone text,
  notes text,
  balance bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Transactions (sale / credit / payment)
create table if not exists public.transactions (
  id text primary key,
  type text not null check (type in ('sale', 'credit', 'payment')),
  amount bigint not null check (amount > 0),
  amount_npr numeric(12,2) not null,
  payment_method text,
  customer_id text references public.customers(id) on delete set null,
  customer_name text,
  description text,
  date date not null,
  created_at timestamptz not null default now(),
  related_transaction_id text
);

-- App settings (single row for the shop)
create table if not exists public.settings (
  id text primary key default 'shop',
  language text not null default 'en',
  shop_name text not null default 'PAAN PASAL',
  currency text not null default 'NPR',
  updated_at timestamptz not null default now()
);

insert into public.settings (id, language, shop_name, currency)
values ('shop', 'en', 'PAAN PASAL', 'NPR')
on conflict (id) do nothing;

-- Indexes
create index if not exists idx_transactions_date on public.transactions (date);
create index if not exists idx_transactions_customer on public.transactions (customer_id);
create index if not exists idx_transactions_type on public.transactions (type);
create index if not exists idx_customers_name on public.customers (name);

-- Enable Row Level Security
alter table public.customers enable row level security;
alter table public.transactions enable row level security;
alter table public.settings enable row level security;

-- Shared shop: any logged-in user (you + brother) can read/write everything
-- Safe for a private 2-person shop app

drop policy if exists "auth_all_customers" on public.customers;
create policy "auth_all_customers" on public.customers
  for all to authenticated
  using (true) with check (true);

drop policy if exists "auth_all_transactions" on public.transactions;
create policy "auth_all_transactions" on public.transactions
  for all to authenticated
  using (true) with check (true);

drop policy if exists "auth_all_settings" on public.settings;
create policy "auth_all_settings" on public.settings
  for all to authenticated
  using (true) with check (true);
