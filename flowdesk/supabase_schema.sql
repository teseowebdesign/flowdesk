-- ============================================================
-- FLOWDESK — Schema Database Completo
-- Incolla questo intero file in Supabase > SQL Editor > Run
-- ============================================================

-- Profiles (estende auth.users di Supabase)
create table if not exists profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text,
  email text,
  plan text default 'free',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Trigger: crea profilo automaticamente ad ogni registrazione
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
    new.email
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Projects
create table if not exists projects (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  client_name text not null,
  client_email text not null,
  type text default 'web_design',
  status text default 'active',
  client_token text unique default encode(gen_random_bytes(16), 'hex'),
  delivery_original date,
  delivery_current date,
  client_delay_days int default 0,
  settings jsonb default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Phases
create table if not exists phases (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references projects(id) on delete cascade not null,
  title text not null,
  ptype text not null,
  owner text default 'freelancer',
  status text default 'locked',
  position int not null,
  is_gate boolean default false,
  rev_used int default 0,
  rev_total int,
  due_date date,
  icon text default '📋',
  sla_hours int,
  sla_started_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Activity Log
create table if not exists activity_logs (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references projects(id) on delete cascade not null,
  phase_id uuid references phases(id) on delete set null,
  actor text not null,
  text text not null,
  created_at timestamptz default now()
);

-- Phase Files
create table if not exists phase_files (
  id uuid default gen_random_uuid() primary key,
  phase_id uuid references phases(id) on delete cascade not null,
  project_id uuid references projects(id) on delete cascade not null,
  name text not null,
  url text not null,
  size int,
  uploaded_by text default 'client',
  created_at timestamptz default now()
);

-- Templates
create table if not exists templates (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  title text not null,
  type text not null,
  icon text default '📋',
  is_system boolean default false,
  phases jsonb not null default '[]',
  created_at timestamptz default now()
);

-- Auto updated_at trigger
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger trg_projects_updated_at before update on projects
  for each row execute procedure update_updated_at();
create trigger trg_phases_updated_at before update on phases
  for each row execute procedure update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table profiles enable row level security;
alter table projects enable row level security;
alter table phases enable row level security;
alter table activity_logs enable row level security;
alter table phase_files enable row level security;
alter table templates enable row level security;

-- Profiles: solo il proprio profilo
create policy "profiles_own" on profiles
  for all using (auth.uid() = id);

-- Projects: solo i propri
create policy "projects_own" on projects
  for all using (auth.uid() = user_id);

-- Phases: tramite progetto proprio
create policy "phases_own" on phases
  for all using (
    project_id in (select id from projects where user_id = auth.uid())
  );

-- Activity logs: tramite progetto proprio
create policy "logs_own" on activity_logs
  for all using (
    project_id in (select id from projects where user_id = auth.uid())
  );

-- Phase files: tramite progetto proprio
create policy "files_own" on phase_files
  for all using (
    project_id in (select id from projects where user_id = auth.uid())
  );

-- Templates: propri + sistema
create policy "templates_own" on templates
  for all using (auth.uid() = user_id or is_system = true);

-- Accesso cliente via token (senza auth)
create policy "projects_client_token" on projects
  for select using (client_token is not null);

create policy "phases_client_read" on phases
  for select using (
    project_id in (select id from projects where client_token is not null)
  );

create policy "logs_client_read" on activity_logs
  for select using (
    project_id in (select id from projects where client_token is not null)
  );

-- ============================================================
-- TEMPLATE DI SISTEMA
-- ============================================================

insert into templates (title, type, icon, is_system, phases) values
(
  'Web Design Standard',
  'web_design',
  '🖥️',
  true,
  '[
    {"title":"Contratto","ptype":"contract","owner":"freelancer","is_gate":true,"rev_total":null,"icon":"📄","sla_hours":null},
    {"title":"Acconto 30%","ptype":"payment","owner":"client","is_gate":true,"rev_total":null,"icon":"💳","sla_hours":48},
    {"title":"Materiali","ptype":"materials","owner":"client","is_gate":false,"rev_total":null,"icon":"📦","sla_hours":72},
    {"title":"Wireframe","ptype":"production","owner":"freelancer","is_gate":false,"rev_total":2,"icon":"✏️","sla_hours":null},
    {"title":"Approv. UI","ptype":"approval","owner":"client","is_gate":true,"rev_total":2,"icon":"✅","sla_hours":48},
    {"title":"Sviluppo","ptype":"production","owner":"freelancer","is_gate":false,"rev_total":null,"icon":"💻","sla_hours":null},
    {"title":"Review","ptype":"approval","owner":"client","is_gate":true,"rev_total":2,"icon":"🎯","sla_hours":48},
    {"title":"Saldo","ptype":"payment","owner":"client","is_gate":true,"rev_total":null,"icon":"💰","sla_hours":72},
    {"title":"Consegna","ptype":"delivery","owner":"freelancer","is_gate":false,"rev_total":null,"icon":"🚀","sla_hours":null}
  ]'
),
(
  'Branding / Identity',
  'branding',
  '🎨',
  true,
  '[
    {"title":"Contratto","ptype":"contract","owner":"freelancer","is_gate":true,"icon":"📄"},
    {"title":"Acconto","ptype":"payment","owner":"client","is_gate":true,"icon":"💳","sla_hours":48},
    {"title":"Brief","ptype":"materials","owner":"client","is_gate":false,"icon":"📦","sla_hours":72},
    {"title":"Concept x3","ptype":"production","owner":"freelancer","is_gate":false,"rev_total":1,"icon":"🎨"},
    {"title":"Scelta Dir.","ptype":"approval","owner":"client","is_gate":true,"rev_total":1,"icon":"✅","sla_hours":48},
    {"title":"Brand Dev","ptype":"production","owner":"freelancer","is_gate":false,"icon":"✏️"},
    {"title":"Approvazione","ptype":"approval","owner":"client","is_gate":true,"rev_total":2,"icon":"🎯","sla_hours":48},
    {"title":"Saldo","ptype":"payment","owner":"client","is_gate":true,"icon":"💰","sla_hours":72},
    {"title":"Consegna","ptype":"delivery","owner":"freelancer","is_gate":false,"icon":"🚀"}
  ]'
);

-- Fine schema FlowDesk
select 'Schema FlowDesk installato correttamente ✓' as status;
