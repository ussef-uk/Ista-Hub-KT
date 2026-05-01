-- ISTA Hub - Supabase normalization fix
-- Safe to run multiple times in the Supabase SQL editor.

create extension if not exists pgcrypto;

-- Profiles used by auth, dashboard, Stripe subscription state, and referrals.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  avatar_url text,
  role text not null default 'student',
  plan text not null default 'free',
  credits integer not null default 0,
  stripe_customer_id text,
  subscription_status text,
  referral_code text unique,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists full_name text,
  add column if not exists avatar_url text,
  add column if not exists role text not null default 'student',
  add column if not exists plan text not null default 'free',
  add column if not exists credits integer not null default 0,
  add column if not exists stripe_customer_id text,
  add column if not exists subscription_status text,
  add column if not exists referral_code text,
  add column if not exists created_at timestamptz not null default now();

update public.profiles
set
  role = coalesce(role, 'student'),
  plan = coalesce(plan, 'free'),
  credits = coalesce(credits, 0);

alter table public.profiles
  alter column role set default 'student',
  alter column role set not null,
  alter column plan set default 'free',
  alter column plan set not null,
  alter column credits set default 0,
  alter column credits set not null;

-- Create profiles automatically on Supabase Auth signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role, plan, credits)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    'student',
    'free',
    0
  )
  on conflict (id) do update
    set full_name = coalesce(excluded.full_name, public.profiles.full_name);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Marketplace listings. The application reads/writes price and file_path.
create table if not exists public.marketplace (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  price numeric(10, 2) not null default 0,
  credits numeric not null default 0,
  file_path text,
  user_id uuid references auth.users on delete cascade,
  status text not null default 'open',
  category text not null default 'Autre',
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.marketplace
  add column if not exists title text,
  add column if not exists description text,
  add column if not exists price numeric(10, 2),
  add column if not exists credits numeric not null default 0,
  add column if not exists file_path text,
  add column if not exists user_id uuid references auth.users on delete cascade,
  add column if not exists status text not null default 'open',
  add column if not exists category text not null default 'Autre',
  add column if not exists tags text[] not null default '{}',
  add column if not exists created_at timestamptz not null default now();

update public.marketplace
set price = coalesce(price, credits, 0)
where price is null;

update public.marketplace
set
  title = coalesce(title, 'Untitled item'),
  credits = coalesce(credits, 0),
  status = coalesce(status, 'open'),
  category = coalesce(category, 'Autre'),
  tags = coalesce(tags, '{}');

alter table public.marketplace
  alter column title set not null,
  alter column price set default 0,
  alter column price set not null,
  alter column credits set default 0,
  alter column credits set not null,
  alter column status set default 'open',
  alter column status set not null,
  alter column category set default 'Autre',
  alter column category set not null,
  alter column tags set default '{}',
  alter column tags set not null;

-- Purchases are created by the Stripe webhook using the service role key.
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users on delete cascade,
  item_id uuid not null references public.marketplace(id) on delete cascade,
  stripe_checkout_session_id text,
  created_at timestamptz not null default now()
);

with ranked as (
  select
    id,
    row_number() over (
      partition by buyer_id, item_id
      order by created_at asc, id asc
    ) as row_number
  from public.purchases
)
delete from public.purchases
using ranked
where public.purchases.id = ranked.id
  and ranked.row_number > 1;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'purchases_buyer_item_unique'
      and conrelid = 'public.purchases'::regclass
  ) then
    alter table public.purchases
      add constraint purchases_buyer_item_unique unique (buyer_id, item_id);
  end if;
end $$;

create index if not exists idx_marketplace_created on public.marketplace(created_at desc);
create index if not exists idx_marketplace_user_id on public.marketplace(user_id);
create index if not exists idx_purchases_buyer_id on public.purchases(buyer_id);
create index if not exists idx_purchases_item_id on public.purchases(item_id);
create index if not exists idx_purchases_session_id on public.purchases(stripe_checkout_session_id);

alter table public.profiles enable row level security;
alter table public.marketplace enable row level security;
alter table public.purchases enable row level security;

drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Service role can update profiles" on public.profiles;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Service role can update profiles"
  on public.profiles for update
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

drop policy if exists "Marketplace is viewable by everyone" on public.marketplace;
drop policy if exists "Users can insert own offers" on public.marketplace;
drop policy if exists "Users can update own offers" on public.marketplace;
drop policy if exists "Users can delete own offers" on public.marketplace;

create policy "Marketplace is viewable by everyone"
  on public.marketplace for select
  using (true);

create policy "Users can insert own offers"
  on public.marketplace for insert
  with check (auth.uid() = user_id);

create policy "Users can update own offers"
  on public.marketplace for update
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  )
  with check (
    auth.uid() = user_id
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Users can delete own offers"
  on public.marketplace for delete
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

drop policy if exists "Users can view own purchases" on public.purchases;
drop policy if exists "Service role can insert purchases" on public.purchases;
drop policy if exists "Service role can manage purchases" on public.purchases;

create policy "Users can view own purchases"
  on public.purchases for select
  using (auth.uid() = buyer_id);

create policy "Service role can manage purchases"
  on public.purchases for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
