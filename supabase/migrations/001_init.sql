-- Migration inicial do KWK FINACE
-- Define tabelas principais, índices, triggers e políticas RLS

create extension if not exists "pgcrypto";

-- 1. Perfis de usuário (espelho de auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Usuário visualiza próprio perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Usuário atualiza próprio perfil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Usuário insere próprio perfil"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Cria automaticamente um registro em profiles ao cadastrar usuário no Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Conexões Pluggy (Open Finance Items)
create table if not exists public.pluggy_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pluggy_item_id text not null unique,
  institution_name text,
  status text not null default 'CREATED',
  last_sync_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_pluggy_items_user_id on public.pluggy_items(user_id);

alter table public.pluggy_items enable row level security;

create policy "Usuário gerencia próprios itens Pluggy"
  on public.pluggy_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Contas bancárias e cartões de crédito
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.pluggy_items(id) on delete cascade,
  pluggy_account_id text not null unique,
  name text not null,
  type text not null,
  balance numeric(14, 2) not null default 0,
  currency_code text not null default 'BRL',
  updated_at timestamptz not null default now()
);

create index if not exists idx_accounts_user_id on public.accounts(user_id);
create index if not exists idx_accounts_item_id on public.accounts(item_id);

alter table public.accounts enable row level security;

create policy "Usuário gerencia próprias contas"
  on public.accounts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Transações financeiras
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.accounts(id) on delete cascade,
  pluggy_transaction_id text not null unique,
  description text not null,
  amount numeric(14, 2) not null,
  type text not null,
  category text,
  transaction_date date not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_user_date
  on public.transactions(user_id, transaction_date desc);
create index if not exists idx_transactions_account_id
  on public.transactions(account_id);

alter table public.transactions enable row level security;

create policy "Usuário gerencia próprias transações"
  on public.transactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
