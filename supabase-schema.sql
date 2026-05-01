-- ════════════════════════════════════════════════════════════
-- ISTA Hub — Supabase Database Schema + RLS
-- Run this in your Supabase SQL Editor
-- ════════════════════════════════════════════════════════════

create policy "authenticated upload only"
on storage.objects
for insert
to authenticated
with check (auth.role() = 'authenticated');

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  avatar_url text,
  role text default 'student',
  plan text default 'free',
  credits int default 0,
  stripe_customer_id text,
  subscription_status text,
  referral_code text unique,
  created_at timestamptz default now()
);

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

-- 1B. REFERRALS (Growth Loop)
create table if not exists public.referrals (
  id uuid default gen_random_uuid() primary key,
  referrer_id uuid references auth.users on delete cascade,
  referred_id uuid references auth.users on delete cascade,
  reward_granted boolean default false,
  created_at timestamptz default now(),
  unique(referred_id)
);

alter table public.referrals enable row level security;
create policy "Users can view own referrals"
  on public.referrals for select using (auth.uid() = referrer_id or auth.uid() = referred_id);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);


-- 2. RESOURCES
create table if not exists public.resources (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  file_url text,
  type text default 'Cours',
  size text,
  user_id uuid references auth.users on delete cascade,
  created_at timestamptz default now()
);

alter table public.resources enable row level security;

create policy "Resources are viewable by everyone"
  on public.resources for select using (
    auth.uid() = user_id
    OR exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Users can insert own resources"
  on public.resources for insert with check (auth.uid() = user_id);

create policy "Users can update own resources"
  on public.resources for update using (
    auth.uid() = user_id
    OR exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Users can delete own resources"
  on public.resources for delete using (
    auth.uid() = user_id
    OR exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );


-- 3. EVENTS
create table if not exists public.events (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  date timestamptz,
  time_range text,
  location text,
  max_participants int default 100,
  user_id uuid references auth.users on delete cascade,
  created_at timestamptz default now()
);

alter table public.events enable row level security;

create policy "Events are viewable by everyone"
  on public.events for select using (
    auth.uid() = user_id
    OR exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Authenticated users can insert events"
  on public.events for insert with check (auth.uid() is not null);

create policy "Admins can update events"
  on public.events for update using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Admins can delete events"
  on public.events for delete using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );


-- 4. EVENT PARTICIPANTS (join table)
create table if not exists public.event_participants (
  event_id uuid references public.events on delete cascade,
  user_id uuid references auth.users on delete cascade,
  joined_at timestamptz default now(),
  primary key (event_id, user_id)
);

alter table public.event_participants enable row level security;

create policy "Participants viewable by everyone"
  on public.event_participants for select using (true);

create policy "Users can join events"
  on public.event_participants for insert with check (auth.uid() = user_id);

create policy "Users can leave events"
  on public.event_participants for delete using (auth.uid() = user_id);


-- 5. MARKETPLACE
create table if not exists public.marketplace (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  price numeric(10, 2) not null default 0,
  credits int default 0,
  file_path text,
  status text default 'open',
  category text default 'Autre',
  tags text[] default '{}',
  user_id uuid references auth.users on delete cascade,
  created_at timestamptz default now()
);

alter table public.marketplace enable row level security;

create policy "Marketplace is viewable by everyone"
  on public.marketplace for select using (true);

create policy "Users can insert own offers"
  on public.marketplace for insert with check (auth.uid() = user_id);

create policy "Users can update own offers"
  on public.marketplace for update using (
    auth.uid() = user_id
    OR exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "Users can delete own offers"
  on public.marketplace for delete using (
    auth.uid() = user_id
    OR exists (
      select 1 from profiles
      where id = auth.uid() and role = 'admin'
    )
  );


-- 5B. PURCHASES (Marketplace downloads)
create table if not exists public.purchases (
  id uuid default gen_random_uuid() primary key,
  item_id uuid references public.marketplace(id) on delete cascade not null,
  buyer_id uuid references auth.users on delete cascade not null,
  stripe_checkout_session_id text,
  created_at timestamptz default now(),
  unique (buyer_id, item_id)
);

alter table public.purchases enable row level security;

create policy "Users can view own purchases"
  on public.purchases for select using (auth.uid() = buyer_id);

create policy "Service role can insert purchases"
  on public.purchases for insert with check (auth.role() = 'service_role');


-- 6. MESSAGES
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references auth.users on delete cascade,
  receiver_id uuid references auth.users on delete cascade,
  content text,
  file_url text,
  file_type text,
  file_name text,
  created_at timestamptz default now()
);

alter table public.messages enable row level security;

create policy "Users can read own messages"
  on public.messages for select using (
    auth.uid() = sender_id or auth.uid() = receiver_id
  );

create policy "Users can send messages"
  on public.messages for insert with check (auth.uid() = sender_id);


-- ════════════════════════════════════════════════════════════
-- SAMPLE DATA (optional — for testing)
-- ════════════════════════════════════════════════════════════

insert into public.resources (title, description, type, size) values
  ('Support de cours: React.js', 'Hooks, Context API, routage avec Next.js — DEV 2A', 'Cours', '1.2 MB'),
  ('TP Réseaux Cisco – Packet Tracer', 'Configuration des VLAN et routage inter-VLAN', 'TP', '3.4 MB'),
  ('Examen Blanc – Algo & Structures', 'Annales 2024 avec corrigés détaillés', 'Examen', '2.1 MB'),
  ('Architecture Web – Cours Complet', 'HTTP, REST, MVC, déploiement – Module TSDI', 'Cours', '5.7 MB'),
  ('TP PHP Avancé – Sessions & Auth', 'Gestion des sessions, rôles et middleware', 'TP', '1.8 MB'),
  ('Base de Données Relationnelles', 'SQL avancé, jointures, indexation et transactions', 'Cours', '2.9 MB');

insert into public.events (title, description, time_range, location, date, max_participants) values
  ('Hackathon Web App 2026', 'Concours de développement web sur 24h', '09:00 – 18:00', 'Salle Polyvalente, ISTA KT', now() + interval '14 days', 100),
  ('Workshop Design UI/UX', 'Atelier pratique de design Figma', '14:00 – 17:00', 'Labo Informatique 2', now() + interval '30 days', 40),
  ('Conférence DevOps & Cloud', 'Introduction au CI/CD et au cloud computing', '10:00 – 12:30', 'Amphi B, Bâtiment Principal', now() + interval '45 days', 150);

insert into public.marketplace (title, description, credits, status, category, tags) values
  ('Création Landing Page React', 'Intégration maquette Figma en React/Tailwind. Durée estimée : 2 jours.', 150, 'open', 'Développement', '{"React","Tailwind"}'),
  ('Maquette Figma – Application Mobile', 'Conception UI complète pour une app de covoiturage étudiante.', 200, 'in_progress', 'Design', '{"Figma","UI/UX"}'),
  ('Rapport de Projet Technique', 'Rédaction et mise en forme d''un rapport TSDI de 30 pages en LaTeX.', 80, 'done', 'Rédaction', '{"LaTeX","Word"}'),
  ('API REST Node.js + MongoDB', 'Backend complet avec auth JWT, CRUD et documentation Swagger.', 250, 'open', 'Développement', '{"Node.js","MongoDB"}'),
  ('Identité Visuelle – Logo + Charte', 'Création d''un logo vectoriel + guide de style pour un projet étudiant.', 120, 'open', 'Design', '{"Illustrator","Branding"}');

update public.marketplace
set price = credits
where price = 0 and credits > 0;

create index if not exists idx_resources_user on resources(user_id);
create index if not exists idx_resources_type on resources(type);
create index if not exists idx_resources_created on resources(created_at);

-- ════════════════════════════════════════════════════════════
-- 7. NOTIFICATIONS
-- ════════════════════════════════════════════════════════════

create table if not exists public.notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  message text not null,
  type text not null check (type in ('resource', 'event', 'announcement', 'system')),
  read boolean default false,
  link text,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Indexes
create index if not exists idx_notifications_user_read on notifications(user_id, read);
create index if not exists idx_notifications_created_at on notifications(created_at desc);
create index if not exists idx_notifications_user_created on notifications(user_id, created_at desc);

-- RLS
alter table public.notifications enable row level security;

create policy "Users can read own notifications"
  on public.notifications for select using (auth.uid() = user_id);

create policy "Users can update own notifications"
  on public.notifications for update using (auth.uid() = user_id);

create policy "Service role can insert notifications"
  on public.notifications for insert with check (auth.role() = 'service_role');

-- Trigger: notify all users except uploader on resource upload
create or replace function public.notify_all_users_on_resource()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (user_id, title, message, type, link, metadata)
  select 
    p.id,
    'Nouvelle ressource disponible',
    coalesce(new.title, 'Une ressource') || ' a été ajoutée',
    'resource',
    '/dashboard/resources',
    jsonb_build_object('resource_id', new.id)
  from public.profiles p
  where p.id != new.user_id;
  
  return new;
end;
$$;

drop trigger if exists on_resource_created on public.resources;
create trigger on_resource_created
  after insert on public.resources
  for each row execute function public.notify_all_users_on_resource();

-- Trigger: notify user when they join an event
create or replace function public.notify_event_join()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  event_title text;
begin
  select title into event_title from public.events where id = new.event_id;
  
  insert into public.notifications (user_id, title, message, type, link, metadata)
  values (
    new.user_id,
    'Inscription confirmée',
    'Vous êtes inscrit à "' || coalesce(event_title, 'l''événement') || '"',
    'event',
    '/dashboard/events',
    jsonb_build_object('event_id', new.event_id)
  );
  
  return new;
end;
$$;

drop trigger if exists on_event_participant_joined on public.event_participants;
create trigger on_event_participant_joined
  after insert on public.event_participants
  for each row execute function public.notify_event_join();


-- ════════════════════════════════════════════════════════════
-- 8. RESOURCE RATINGS
-- ════════════════════════════════════════════════════════════

create table if not exists public.resource_ratings (
  id uuid default gen_random_uuid() primary key,
  resource_id uuid references public.resources on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  rating int not null check (rating >= 1 and rating <= 5),
  created_at timestamptz default now(),
  unique(resource_id, user_id)
);

-- Indexes
create index if not exists idx_resource_ratings_resource on resource_ratings(resource_id);
create index if not exists idx_resource_ratings_user on resource_ratings(user_id);
create index if not exists idx_resource_ratings_created on resource_ratings(created_at);

-- RLS
alter table public.resource_ratings enable row level security;

create policy "Ratings are viewable by authenticated users"
  on public.resource_ratings for select using (auth.uid() is not null);

create policy "Users can insert own ratings"
  on public.resource_ratings for insert with check (auth.uid() = user_id);

create policy "Users can update own ratings"
  on public.resource_ratings for update using (auth.uid() = user_id);

create policy "Users can delete own ratings"
  on public.resource_ratings for delete using (auth.uid() = user_id);


-- ════════════════════════════════════════════════════════════
-- 9. RESOURCE COMMENTS
-- ════════════════════════════════════════════════════════════

create table if not exists public.resource_comments (
  id uuid default gen_random_uuid() primary key,
  resource_id uuid references public.resources on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now()
);

-- Indexes
create index if not exists idx_resource_comments_resource on resource_comments(resource_id);
create index if not exists idx_resource_comments_user on resource_comments(user_id);
create index if not exists idx_resource_comments_created on resource_comments(created_at);

-- RLS
alter table public.resource_comments enable row level security;

create policy "Comments are viewable by authenticated users"
  on public.resource_comments for select using (auth.uid() is not null);

create policy "Users can insert own comments"
  on public.resource_comments for insert with check (auth.uid() = user_id);

create policy "Users can delete own comments"
  on public.resource_comments for delete using (auth.uid() = user_id);


-- ════════════════════════════════════════════════════════════
-- 10. CHAT ENHANCEMENTS (Feature 3: Real-time Chat)
-- ════════════════════════════════════════════════════════════

-- Indexes for efficient conversation queries
create index if not exists idx_messages_conversation on messages(least(sender_id, receiver_id), greatest(sender_id, receiver_id), created_at desc);
create index if not exists idx_messages_sender_created on messages(sender_id, created_at desc);
create index if not exists idx_messages_receiver_created on messages(receiver_id, created_at desc);

-- Storage bucket for chat file attachments
insert into storage.buckets (id, name, public) values ('chat-files', 'chat-files', true)
on conflict (id) do nothing;

-- Allow authenticated users to upload chat files
create policy "Authenticated users can upload chat files"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'chat-files' and auth.role() = 'authenticated');

-- Allow authenticated users to view chat files
create policy "Users can view chat files"
  on storage.objects for select to authenticated
  using (bucket_id = 'chat-files');
