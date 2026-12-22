-- ELETRICISTA PRO AI — Initial Schema (PostgreSQL / Supabase)
-- Follows Supabase RLS security best practices:
-- - RLS enabled on every public table
-- - Explicit TO authenticated policies with (select auth.uid()) ownership predicates
-- - WITH CHECK on INSERT and UPDATE

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  company_name text not null default '',
  phone text not null default '',
  experience_level text not null default 'iniciante',
  preferred_voltage text not null default '127/220V',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null,
  lesson_id text not null,
  completed boolean not null default false,
  quiz_score integer not null default 0,
  xp_earned integer not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  phone text not null default '',
  address text not null default '',
  property_type text not null default 'Residencial',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  title text not null,
  client_name text not null,
  client_phone text not null default '',
  client_address text not null default '',
  property_type text not null default 'Residencial',
  service_description text not null default '',
  materials jsonb not null default '[]'::jsonb,
  labor_cost numeric(12,2) not null default 0,
  travel_cost numeric(12,2) not null default 0,
  other_costs numeric(12,2) not null default 0,
  profit_margin_pct numeric(5,2) not null default 15,
  deposit_pct numeric(5,2) not null default 40,
  total_value numeric(12,2) not null default 0,
  estimated_days text not null default '1 dia',
  payment_terms text not null default '40% sinal + 60% na entrega',
  status text not null default 'rascunho' check (status in ('rascunho', 'enviado', 'aprovado', 'recusado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quote_id uuid references public.quotes(id) on delete set null,
  client_name text not null,
  address text not null default '',
  title text not null,
  status text not null default 'pendente' check (status in ('pendente', 'em_andamento', 'concluido', 'cancelado')),
  checklist jsonb not null default '[]'::jsonb,
  received_value numeric(12,2) not null default 0,
  expenses numeric(12,2) not null default 0,
  scheduled_date date,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.panel_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  property_type text not null default 'Residencial Médio',
  supply_system text not null default 'bifasico',
  voltage text not null default '127/220V',
  circuits jsonb not null default '[]'::jsonb,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.floor_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  rooms jsonb not null default '[]'::jsonb,
  points jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.diagnostic_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  symptom text not null,
  answers jsonb not null default '{}'::jsonb,
  measurements jsonb not null default '{}'::jsonb,
  probable_causes jsonb not null default '[]'::jsonb,
  safety_alerts jsonb not null default '[]'::jsonb,
  status text not null default 'em_analise',
  created_at timestamptz not null default now()
);

create table if not exists public.custom_materials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  material_key text not null,
  name text not null,
  category text not null,
  unit text not null default 'un',
  unit_price numeric(12,2) not null default 0,
  specs text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, material_key)
);

-- Indexes on user_id and foreign keys
create index if not exists idx_learning_progress_user on public.learning_progress(user_id);
create index if not exists idx_clients_user on public.clients(user_id);
create index if not exists idx_quotes_user on public.quotes(user_id);
create index if not exists idx_quotes_client on public.quotes(client_id);
create index if not exists idx_service_orders_user on public.service_orders(user_id);
create index if not exists idx_service_orders_quote on public.service_orders(quote_id);
create index if not exists idx_panel_projects_user on public.panel_projects(user_id);
create index if not exists idx_floor_plans_user on public.floor_plans(user_id);
create index if not exists idx_diagnostic_sessions_user on public.diagnostic_sessions(user_id);
create index if not exists idx_custom_materials_user on public.custom_materials(user_id);

-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.learning_progress enable row level security;
alter table public.clients enable row level security;
alter table public.quotes enable row level security;
alter table public.service_orders enable row level security;
alter table public.panel_projects enable row level security;
alter table public.floor_plans enable row level security;
alter table public.diagnostic_sessions enable row level security;
alter table public.custom_materials enable row level security;

-- Policies for profiles
create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Policies for user-owned tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'learning_progress',
    'clients',
    'quotes',
    'service_orders',
    'panel_projects',
    'floor_plans',
    'diagnostic_sessions',
    'custom_materials'
  ] loop
    execute format('create policy "%s_select_own" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', tbl, tbl);
    execute format('create policy "%s_insert_own" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', tbl, tbl);
    execute format('create policy "%s_update_own" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', tbl, tbl);
    execute format('create policy "%s_delete_own" on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', tbl, tbl);
  end loop;
end $$;
