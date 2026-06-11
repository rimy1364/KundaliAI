-- Kundali AI initial schema

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Profiles -------------------------------------------------------------

create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  name text,
  avatar_url text,
  created_at timestamptz default now()
);

-- Kundalis -------------------------------------------------------------

create table if not exists kundalis (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  dob date not null,
  tob time not null,
  pob text not null,
  latitude double precision not null,
  longitude double precision not null,
  timezone text not null,
  chart_json jsonb not null,
  is_primary boolean default false,
  created_at timestamptz default now()
);

create index if not exists kundalis_user_id_idx on kundalis(user_id);

-- Messages ---------------------------------------------------------------

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  kundali_id uuid references kundalis(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz default now()
);

create index if not exists messages_kundali_id_idx on messages(kundali_id);
create index if not exists messages_kundali_id_created_at_idx on messages(kundali_id, created_at);

-- Row Level Security -------------------------------------------------------

alter table profiles enable row level security;
alter table kundalis enable row level security;
alter table messages enable row level security;

create policy "Users can view their own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on profiles for insert
  with check (auth.uid() = id);

create policy "Users can manage their own kundalis"
  on kundalis for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can manage their own messages"
  on messages for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Auto-create profile on signup --------------------------------------------

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Ensure only one primary kundali per user ----------------------------------

create or replace function enforce_single_primary_kundali()
returns trigger
language plpgsql
as $$
begin
  if new.is_primary then
    update kundalis
    set is_primary = false
    where user_id = new.user_id
      and id <> new.id
      and is_primary = true;
  end if;
  return new;
end;
$$;

drop trigger if exists on_kundali_primary_change on kundalis;

create trigger on_kundali_primary_change
  before insert or update of is_primary on kundalis
  for each row
  when (new.is_primary = true)
  execute function enforce_single_primary_kundali();
